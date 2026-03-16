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

## Project Structure

This repository does **not** use a `src/` folder; app code lives directly at the root.

```text
screenplay-assistant/
├── app/                      # Next.js App Router routes and layouts
│   ├── (auth)/               # Authentication & onboarding flows
│   ├── (agency)/             # Agency-facing marketing & media tools
│   ├── cast-crew/            # Cast & crew app entry points
│   ├── magazines/            # Magazine-specific flows
│   └── api/                  # Route handlers (Next.js API routes)
│
├── components/               # Reusable UI and feature components
│   ├── ui/                   # Design‑system primitives (buttons, inputs, etc.)
│   ├── layout/               # Global layout & navigation components
│   ├── workspace/            # Workspace modules (posters, hoardings, etc.)
│   ├── auditions/            # Audition & talent database UI
│   ├── cast-crew/            # Cast & crew specific components
│   └── ...                   # Other feature‑oriented component folders
│
├── shared/                   # Shared components and utilities across surfaces
│   ├── components/           # Generic shared UI pieces
│   └── lib/                  # Shared client helpers (API client, store, etc.)
│
├── lib/                      # Domain logic, API wrappers, and utilities
│   ├── api/                  # Client‑side API helpers (pricing, media, etc.)
│   ├── db/                   # Database connection and Drizzle integration
│   ├── movies/               # Movie‑related helpers
│   └── screenplay/           # Screenplay utilities and types
│
├── contexts/                 # React context providers (cart, comparison, etc.)
├── hooks/                    # Custom React hooks
├── types/                    # Global TypeScript types (ads, billboards, transit)
├── drizzle/                  # Drizzle ORM migrations and metadata
├── public/                   # Static assets (icons, images, logos)
├── Admin/                    # Admin-only UI entry points
├── .github/workflows/        # CI configuration
├── auth.ts                   # NextAuth / auth configuration
├── middleware.ts             # Next.js middleware (auth, routing, etc.)
├── package.json
├── tsconfig.json
└── README.md
```

---

## Key Feature Areas

- **Onboarding & Accounts**: flows under `app/(auth)/onboarding/*` and services in `lib/api/accountServices.ts`.
- **Media & Campaign Tools**: hoardings, posters, transit, and paid‑ads tooling under `components/workspace/*` and `app/(agency)/marketing/*`.
- **Auditions & Talent DB**: audition creation and talent management under `components/auditions/*`.
- **Cast & Crew Portal**: UI and settings for cast/crew under `app/cast-crew` and `components/cast-crew/*`.

Explore the `app/` and `components/workspace/` directories to understand how routes compose with feature modules.

---

## Development Notes

- Use **TypeScript** strictly; prefer typed utilities in `types/` and `lib/`.
- Keep shared building blocks in `components/ui/` and `shared/components/` instead of duplicating styles.
- Prefer colocating feature‑specific components and APIs under the relevant feature folder (e.g. `components/workspace/posters` with `lib/api/posters`).

