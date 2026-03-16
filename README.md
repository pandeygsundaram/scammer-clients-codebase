# CineArtery Screenplay Assistant

Screenplay Assistant is a Next.js 15 application that powers parts of the CineArtery workspace: onboarding flows, campaign planning, media pricing tools, auditions, hoardings, social media, and more. It uses the App Router, React 19, Drizzle ORM, and a modern UI stack built on Radix UI and Tailwind.

---

## Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **UI**: React 19, Radix UI, Tailwind CSS, Shadcn-style components
- **State & Data**: React Context, Redux Toolkit, React Query
- **Auth**: `next-auth` with `@auth/core` and Drizzle adapter
- **Database**: Postgres with Drizzle ORM and `drizzle-kit` migrations
- **Testing**: Vitest, Testing Library (JSDOM)

---

## Getting Started

### Prerequisites

- **Node.js** 20+ (recommended)
- **Package manager**: `pnpm`, `npm`, or `yarn`
- A running **Postgres** instance and the required environment variables (see below).

### Install dependencies

```bash
# with pnpm (recommended)
pnpm install

# or with npm
npm install

# or with yarn
yarn install
```

### Run the development server

```bash
pnpm dev
# or
npm run dev
# or
yarn dev
```

By default the app runs at `https://localhost:3000` (Turbopack with experimental HTTPS is enabled in `dev`).

### Linting

```bash
pnpm lint
# or
npm run lint
```

### Production build

```bash
pnpm build
pnpm start
```

---

## Environment Variables

Create a `.env.local` file in the project root and define the required variables for:

- **NextAuth / Auth**: provider keys, `NEXTAUTH_SECRET`, callbacks, etc.
- **Database**: Postgres connection string used by Drizzle (e.g. `DATABASE_URL`).
- **External APIs**: any third‑party integrations used for payments, storage, or analytics.

Refer to `auth.ts`, `lib/db/db.ts`, and any files under `lib/api/` for the exact variable names and usage.

> **Note**: `.env.local` is not committed to git. Do not check secrets into version control.

---

## Complete Folder Structure

This repository does **not** use a `src/` directory. All app code is organized from the root.

```text
screenplay-assistant/
├── Admin/                             # Admin dashboard entry surface
├── app/                               # Next.js App Router (routes, layouts, API handlers)
│   ├── (agency)/
│   │   └── marketing/                 # Agency-facing marketing route group
│   ├── (auth)/
│   │   ├── auth/                      # Auth pages in route group
│   │   └── onboarding/                # Onboarding flows in route group
│   ├── (producer)/
│   │   ├── audition/                  # Producer audition routes
│   │   ├── breakdown/                 # Producer breakdown routes
│   │   └── layout.tsx                 # Producer-specific layout
│   ├── api/                           # Server route handlers
│   │   ├── auth/                      # NextAuth and auth utility endpoints
│   │   ├── image-proxy/               # Image proxy endpoint
│   │   ├── otp/                       # OTP send/verify endpoints
│   │   ├── razorpay/                  # Payment endpoints
│   │   └── settings/                  # Settings persistence endpoints
│   ├── __tests__/                     # App-level tests
│   │   ├── components/
│   │   └── lib/
│   ├── cast-crew/                     # Cast & crew app routes
│   ├── censor/                        # Censor flow routes
│   ├── magazines/                     # Magazine route surface
│   ├── movies/                        # Movies dashboard and creation
│   ├── newspaper/                     # Newspaper route surface
│   ├── onboarding-old/                # Legacy onboarding flow
│   ├── order-summary/                 # Checkout/order summary flow
│   ├── pricing/                       # Pricing pages
│   ├── radio-ad/                      # Radio ad pages
│   ├── script/                        # Script routes and nested workflows
│   ├── settings/                      # User/workspace settings pages
│   ├── subscription-success/          # Payment success route
│   ├── tv/                            # TV route surface
│   ├── globals.css                    # Global styles
│   ├── layout.tsx                     # Root app layout
│   └── page.tsx                       # Main landing page
├── certificates/                      # Certificate-related files/assets
├── components/                        # Feature and shared React components
│   ├── ui/                            # UI primitives (buttons, dialogs, inputs, etc.)
│   ├── layout/                        # App shell, nav, and layout components
│   ├── workspace/                     # Workspace feature components
│   ├── auditions/                     # Audition UI blocks
│   ├── cast-crew/                     # Cast & crew components
│   ├── hoarding/                      # Hoarding feature components
│   ├── magazines/                     # Magazine feature components
│   ├── movies/                        # Movie feature components
│   ├── newspaper/                     # Newspaper feature components
│   ├── paid-ads/                      # Paid ad feature components
│   ├── posters/                       # Poster tools and builders
│   ├── radio/                         # Radio feature components
│   ├── scriptwriting/                 # Scriptwriting UI components
│   ├── social-media/                  # Social media feature components
│   ├── transit-media/                 # Transit media feature components
│   ├── tv/                            # TV feature components
│   ├── webportal/                     # Web portal feature components
│   ├── RouteTracker.tsx               # Last-route tracking helper component
│   ├── SessionProvider.tsx            # Session provider wrapper
│   └── SvgIcon.tsx                    # SVG icon abstraction
├── contexts/                          # React context state containers
│   ├── AuthContext.tsx
│   ├── CartContext.tsx
│   ├── CompareContext.tsx
│   ├── LayoutContext.tsx
│   ├── NewspaperContext.tsx
│   ├── RadioCompareContext.tsx
│   ├── SavedContext.tsx
│   ├── ThemeContext.tsx
│   ├── TVCompareContext.tsx
│   └── UserProfileContext.tsx
├── drizzle/                           # Database migrations (SQL) and metadata
│   ├── meta/
│   └── 000*.sql
├── hooks/                             # Custom React hooks used across features
├── lib/                               # Domain utilities, API clients, db and server helpers
│   ├── api/                           # Client/server API wrappers by domain
│   ├── auth/                          # Auth helper logic
│   ├── breakdown/                     # Breakdown domain logic
│   ├── db/                            # Drizzle db setup and queries
│   ├── middleware/                    # Middleware utility helpers
│   ├── movies/                        # Movie domain utilities
│   ├── screenplay/                    # Screenplay domain utilities
│   ├── scripts/                       # Script-related helper logic
│   ├── transformers/                  # Data transform mappers
│   ├── utils/                         # Additional utility modules
│   ├── apiRoutes.ts                   # API route constants/helpers
│   ├── products.ts                    # Product definitions/configs
│   ├── sidebarIcons.ts                # Sidebar icon maps
│   └── utils.ts                       # Generic utility exports
├── public/                            # Static assets served by Next.js
│   ├── after-login/
│   ├── assets/
│   ├── hoarding/
│   ├── icons/
│   ├── script/
│   └── sidebar-producer/
├── scripts/                           # Local automation/util scripts
├── shared/                            # Shared cross-surface code (components/store/types)
│   ├── components/
│   ├── lib/
│   ├── store/
│   └── types/
├── types/                             # Global TypeScript model/type definitions
├── .github/                           # CI/CD and repository automation
├── auth.ts                            # NextAuth main configuration
├── middleware.ts                      # Route protection and request middleware
├── drizzle.config.ts                  # Drizzle migration config
├── next.config.mjs                    # Next.js runtime/build config
├── postcss.config.mjs                 # PostCSS config
├── eslint.config.mjs                  # ESLint config
├── vitest.config.ts                   # Vitest config
├── vitest.setup.ts                    # Test setup hooks
├── package.json                       # Scripts and dependency manifest
├── tsconfig.json                      # TypeScript config
└── README.md
```

---

## What Lives Where (Developer Guide)

- **Routes and pages**: all URL paths are defined in `app/` (App Router).
- **Route groups**: `app/(auth)`, `app/(agency)`, and `app/(producer)` organize role-based sections without affecting URL paths.
- **API endpoints**: server handlers are in `app/api/*/route.ts`.
- **Feature UI**: place reusable feature components in `components/<feature>/`.
- **Cross-feature UI primitives**: keep low-level, reusable UI in `components/ui/`.
- **Business/domain logic**: use `lib/` modules (`lib/api`, `lib/db`, `lib/screenplay`, etc.) for non-UI logic.
- **Global/client state**: React context providers live in `contexts/`.
- **Reusable logic hooks**: custom hooks live in `hooks/`.
- **Type contracts**: shared TypeScript interfaces/types live in `types/` and `shared/types/`.
- **DB schema history**: SQL migrations are in `drizzle/`.
- **Static files**: images/icons/public assets go in `public/`.

---

## New Developer Onboarding Path

Use this order to understand the codebase quickly:

1. Start at `app/layout.tsx` and `app/page.tsx` to understand app-wide providers and initial flow.
2. Open `middleware.ts` and `auth.ts` to understand route protection and authentication.
3. Inspect route groups in `app/(auth)`, `app/(agency)`, and `app/(producer)` based on the area you are working on.
4. Trace feature UI in `components/<feature>/` and the matching logic in `lib/<domain>/`.
5. Check shared state dependencies in `contexts/` and helper hooks in `hooks/`.
6. For API-backed features, map calls from `lib/api/*` to handlers in `app/api/*`.
7. For data-model changes, review `types/` and Drizzle migrations in `drizzle/`.
8. Run tests and inspect existing cases in `app/__tests__/` before adding or refactoring features.

---

## Development Notes

- Use **TypeScript** strictly and reuse types from `types/` and `shared/types/`.
- Prefer adding shared primitives to `components/ui/` instead of duplicating styles.
- Keep feature-specific code close together: route in `app/`, UI in `components/`, and logic in `lib/`.
- Add or update tests in `app/__tests__/` whenever you introduce business-critical behavior.

