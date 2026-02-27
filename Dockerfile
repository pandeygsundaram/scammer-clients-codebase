FROM node:24-alpine AS base

# Install dependencies only when needed
FROM base AS deps
# Check https://github.com/nodejs/docker-node/tree/b4117f9333da4138b03a546ec926ef50a31506c3#nodealpine to understand why libc6-compat might be needed.
RUN apk add --no-cache libc6-compat
WORKDIR /app

# Install dependencies based on the preferred package manager
COPY package.json yarn.lock* package-lock.json* pnpm-lock.yaml* ./
RUN \
  if [ -f yarn.lock ]; then yarn --frozen-lockfile; \
  elif [ -f package-lock.json ]; then npm ci; \
  elif [ -f pnpm-lock.yaml ]; then corepack enable pnpm && pnpm i --frozen-lockfile; \
  else echo "Lockfile not found." && exit 1; \
  fi


# Rebuild the source code only when needed
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Next.js collects completely anonymous telemetry data about general usage.
# Learn more here: https://nextjs.org/telemetry
# Uncomment the following line in case you want to disable telemetry during the build.
# ENV NEXT_TELEMETRY_DISABLED=1

# Build with secrets mounted (passed from CI via BuildKit --secret).
# Export secret values for Next.js build, then run the build in the same layer.
RUN --mount=type=secret,id=AUTH_SECRET \
    --mount=type=secret,id=AUTH_GOOGLE_ID \
    --mount=type=secret,id=AUTH_GOOGLE_SECRET \
    --mount=type=secret,id=DJANGO_BASE_URL \
    --mount=type=secret,id=NODE_ENV \
    --mount=type=secret,id=NEXT_PUBLIC_RAZORPAY_KEY \
    --mount=type=secret,id=NEXT_PUBLIC_DJANGO_BASE_URL \
  export AUTH_SECRET="$(cat /run/secrets/AUTH_SECRET)" && \
  export AUTH_GOOGLE_ID="$(cat /run/secrets/AUTH_GOOGLE_ID)" && \
  export AUTH_GOOGLE_SECRET="$(cat /run/secrets/AUTH_GOOGLE_SECRET)" && \
  export DJANGO_BASE_URL="$(cat /run/secrets/DJANGO_BASE_URL)" && \
  export NODE_ENV="$(cat /run/secrets/NODE_ENV)" && \
  export NEXT_PUBLIC_RAZORPAY_KEY="$(cat /run/secrets/NEXT_PUBLIC_RAZORPAY_KEY)" && \
  export NEXT_PUBLIC_DJANGO_BASE_URL="$(cat /run/secrets/NEXT_PUBLIC_DJANGO_BASE_URL)"

RUN echo "AUTH_SECRET: $AUTH_SECRET"
RUN echo "AUTH_GOOGLE_ID: $AUTH_GOOGLE_ID"
RUN echo "AUTH_GOOGLE_SECRET: $AUTH_GOOGLE_SECRET"
RUN echo "DJANGO_BASE_URL: $DJANGO_BASE_URL"
RUN echo "NODE_ENV: $NODE_ENV"
RUN echo "NEXT_PUBLIC_RAZORPAY_KEY: $NEXT_PUBLIC_RAZORPAY_KEY"
RUN echo "NEXT_PUBLIC_DJANGO_BASE_URL: $NEXT_PUBLIC_DJANGO_BASE_URL"
  
RUN if [ -f yarn.lock ]; then yarn run build; \
  elif [ -f package-lock.json ]; then npm run build; \
  elif [ -f pnpm-lock.yaml ]; then corepack enable pnpm && pnpm run build; \
  else echo "Lockfile not found." && exit 1; \
  fi

# Production image, copy all the files and run next
FROM base AS runner
WORKDIR /app

ENV NODE_ENV=production
# Uncomment the following line in case you want to disable telemetry during runtime.
# ENV NEXT_TELEMETRY_DISABLED 1

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public

# Set the correct permission for prerender cache
RUN mkdir .next
RUN chown nextjs:nodejs .next

# Automatically leverage output traces to reduce image size
# https://nextjs.org/docs/advanced-features/output-file-tracing
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

EXPOSE 3000

ENV PORT=3000
# set hostname to localhost
ENV HOSTNAME=0.0.0.0

CMD ["node", "server.js"]
