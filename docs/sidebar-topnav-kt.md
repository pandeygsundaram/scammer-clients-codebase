# KT: Reusing the Sidebar & Topnav + Dynamic Topbar Slots

This explains how the **single reusable Sidebar** and **single reusable Topbar** work, and how any page injects its own content into the Topbar via **slots** - without re-mounting the chrome.

---

## 1. Mental model

There is **one** Sidebar shell and **one** Topbar shell. They are mounted **once, at the layout level**, and stay mounted across navigation. What changes per page is only their *content*:

- **Sidebar content** is chosen by **category + capabilities** (route-driven), from a central registry.
- **Topbar content** is injected by the **current page** through a **slot store** (left slot / right slot), while a persistent "project header" (V2 + movie name) is rendered by the Topbar itself.

```
app/(producer)/layout.tsx          <- mounts the chrome ONCE
├── <Sidebar />                     <- orchestrator
│     └── getNav(capabilities,ctx)  <- picks items from navRegistry.ts
│           └── <SidebarShell menu pages />   <- the ONE visual sidebar
└── <TopbarWithSlots />             <- renders <Topbar> on "migrated" routes
      └── reads useTopbarSlots store (leftSlot / rightSlot)
            ^
            │ a page publishes content via useTopbarSlot({ left, right })
        the page (its slot wrapper)
```

Because the shells live in the layout (not the page), **navigating between pages does NOT re-mount them** - only the items/slots swap. That's what makes it feel like an SPA (no flicker).

---

## 2. The Sidebar

### 2.1 Three layers (separation of concerns)

| Layer | File | Responsibility |
|---|---|---|
| **Content** | `src/components/layout/nav/navRegistry.ts` | *What items exist* per category, gated by capability. Single source of truth. |
| **Orchestrator** | `src/components/layout/nav/Sidebar.tsx` | Resolves the user's capabilities + current route, asks the registry for items, renders the shell. |
| **Visual** | `src/components/layout/nav/SidebarShell.tsx` | The actual UI (logo, collapse toggle, items, collapsible groups, tooltips, logout). Pure presentation of `{ menu, pages }`. |

The shell never knows about categories or capabilities - it just renders whatever `menu`/`pages` it's given. **Don't put business logic in `SidebarShell`.**

### 2.2 The registry types

```ts
type NavIcon = string | LucideIcon;   // string = /public svg path; else a lucide icon

type NavItem = {
  icon: NavIcon;
  label: string;
  href: string;
  capability?: Capability;             // omit = visible to everyone in scope
  match?: (pathname: string) => boolean; // custom active-state matcher
};

type NavGroup = {                      // collapsible parent (e.g. "Media")
  icon: NavIcon;
  label: string;
  capability?: Capability;
  children: NavItem[];
};

type NavEntry = NavItem | NavGroup;
type CategoryNav = { menu: NavEntry[]; pages: NavItem[] };  // "menu" = top group, "pages" = lower group
```

### 2.3 How content is selected (route -> category -> items)

```ts
// navRegistry.ts
categoryForPath(pathname)  // "/cast-crew"->cast-crew, "/marketing"->marketing,
                           // "/rental"->rental, else -> producer
CATEGORY_BUILDERS = { producer, "cast-crew", rental, marketing }  // category -> builder fn
getNav(capabilities, ctx) // builds the category's nav, then filters by capability
```

```ts
// Sidebar.tsx (orchestrator)
const capabilities = useCapabilities();          // TODO: real per-user grants; today = ALL
const { selectedMovie } = useAuditionStore();    // for project-scoped hrefs
const movieId = selectedMovie?.movie?.id ?? selectedMovie?.id;
const { menu, pages } = getNav(capabilities, { pathname, movieId });
return <SidebarShell menu={menu} pages={pages} />;
```

> **Important:** capability filtering only controls **visibility**. It is **not** a security boundary - every route/data API must enforce access server-side. Hiding a nav item ≠ protecting it.

### 2.4 Recipe: add a nav item to an existing category

Edit the builder in `navRegistry.ts` (e.g. `producerNav`). Add a `NavItem`:

```ts
{ icon: Receipt, label: "Payment & Invoice", href: "/payments", capability: "budget" }
```
- `icon`: a lucide icon (import it at the top) **or** a `/public/...svg` string.
- `capability`: omit it to always show; otherwise add the string to the `Capability` union (and to the capability sets) so it can pass the filter.
- Use `match` only when the active URL's id differs from the href (see "Script Writing").

### 2.5 Recipe: add a collapsible group

```ts
menu.push({
  icon: Megaphone,
  label: "Media",
  capability: "media",
  children: mediaChildren(movieId),   // NavItem[]
});
```
The shell auto-expands a group when one of its children is the active route.

### 2.6 Recipe: add a whole new category

1. Add the name to `NavCategory`.
2. Write a `xyzNav(ctx): CategoryNav` builder.
3. Register it in `CATEGORY_BUILDERS` and add a prefix rule in `categoryForPath`.
   Nothing else changes - `Sidebar` + `SidebarShell` are reused as-is.

---

## 3. The Topbar + dynamic slots

### 3.1 The pieces

| File | Role |
|---|---|
| `src/components/home/topbar.tsx` | The ONE Topbar. Renders the persistent project header (V2 + movie name), `leftSlot`, `rightSlot`, trial badge, and `TopbarRightControls`. |
| `src/components/home/TopbarWithSlots.tsx` | Mounted by the layout. Decides *whether* to show the Topbar (migrated routes) and feeds it the slots from the store. |
| `src/store/useTopbarSlots.ts` | Zustand store holding `leftSlot` / `rightSlot` ReactNodes. |
| `src/hooks/useTopbarSlot.ts` | Hook a page uses to publish its slot content (auto-clears on unmount). |
| `src/components/home/DefaultTopbarRegistrar.tsx` | Opt a page into the shared Topbar with **no** custom slots. |

### 3.2 What's persistent vs per-page

- **Persistent (rendered by `topbar.tsx`):** the `V2` badge + movie name, shown on movie-context routes (`/script`, `/breakdown`, `/budget`, `/schedule`, `/audition`, `/censor`). It reads the name from `useAuditionStore` (`selectedMovie.movie?.title || selectedMovie.title`). **Don't** re-render this inside page slots - that's why it no longer flickers when switching menus.
- **Per-page (slots):** the page-specific tabs/actions (e.g., Schedule tabs, Budget label, a Cart button).

### 3.3 How a page publishes a slot

Page -> its **slot wrapper** (a `"use client"` component) -> `useTopbarSlot`:

```tsx
// useTopbarSlot signature
useTopbarSlot({ left?: ReactNode, right?: ReactNode });
// publishes into the store on mount/update, clears to null on unmount
```

**Gotcha (must read):** the JSX you pass must be **referentially stable**, or the effect re-publishes every render and can loop. Always wrap it in `useMemo`.

### 3.4 Recipe: add a Topbar slot to a page (end-to-end)

A page is usually a server component, so put the slot call in a small `"use client"` wrapper.

```tsx
// app/(producer)/foo/FooTopbarSlot.tsx
"use client";
import { useMemo } from "react";
import { useTopbarSlot } from "@/hooks/useTopbarSlot";
import { FooTabs } from "@/components/foo/FooTabs";

export function FooTopbarSlot() {
  const left = useMemo(() => <FooTabs />, []);   // stable!
  useTopbarSlot({ left });
  return null;                                    // renders nothing itself
}
```

```tsx
// app/(producer)/foo/page.tsx  (server component)
import { FooTopbarSlot } from "./FooTopbarSlot";
export default function FooPage() {
  return (
    <>
      <FooTopbarSlot />
      {/* page content only - NO sidebar/topbar here */}
    </>
  );
}
```

Then make the route eligible for the shared Topbar: add its prefix to
`MIGRATED_PREFIXES` in `TopbarWithSlots.tsx` (script sub-routes go in
`MIGRATED_SCRIPT_SUBROUTES`). If a page needs the Topbar but no custom slot,
render `<DefaultTopbarRegistrar />` instead of a custom wrapper.

### 3.5 Right-slot / actions example

```tsx
const right = useMemo(
  () => (onOpenCart ? <CartButton count={cartCount} onClick={onOpenCart} /> : null),
  [cartCount, onOpenCart]   // pass STABLE callbacks (useCallback) from the page
);
useTopbarSlot({ left, right });
```

See `src/components/layout/nav/ScriptMediaTopbarSlot.tsx` for a real left+right example.

---

## 4. Wiring it in a layout

Every category layout mounts the same two pieces:

```tsx
// e.g. app/(producer)/layout.tsx, app/(agency)/marketing/layout.tsx, app/cast-crew/layout.tsx
<SidebarLayoutWrapper>
  <Sidebar />
  <div className="flex-1 flex flex-col min-w-0 overflow-x-hidden">
    <TopbarWithSlots />
    {children}
  </div>
</SidebarLayoutWrapper>
```

Pages render **content only**. They must not render their own sidebar/topbar - the layout owns the chrome. (This is exactly why we removed the old `AgencyTopBar` / `RentalSidebar` etc.)

---

## 5. Rules of thumb (the "don'ts")

1. **Don't** render chrome (sidebar/topbar) inside a page - only via the layout.
2. **Don't** pass un-memoized JSX to `useTopbarSlot` - wrap in `useMemo`; pass `useCallback` handlers.
3. **Don't** put the V2/movie-name header in a page slot - it's persistent in `topbar.tsx`.
4. **Don't** treat capability filtering as security - enforce access server-side too.
5. **Don't** add logic to `SidebarShell` - add items to `navRegistry.ts` instead.

---

## 6. File map (quick reference)

```
Sidebar
  src/components/layout/nav/navRegistry.ts     # content (items per category + capabilities)
  src/components/layout/nav/Sidebar.tsx        # orchestrator (capabilities + route -> items)
  src/components/layout/nav/SidebarShell.tsx   # the one visual sidebar
  src/store/useLayoutStore.ts                  # collapse/expand (persisted)

Topbar
  src/components/home/topbar.tsx               # the one Topbar + persistent project header
  src/components/home/TopbarWithSlots.tsx      # layout-mounted; gates by migrated route
  src/components/home/TopbarRightControls.tsx  # FAQ/Msg/Notif/Profile/Logout
  src/components/home/DefaultTopbarRegistrar.tsx # opt-in, no custom slot
  src/store/useTopbarSlots.ts                  # slot store (left/right)
  src/hooks/useTopbarSlot.ts                   # publish slot from a page
  src/components/layout/nav/ScriptMediaTopbarSlot.tsx  # example slot (left + right)
```
```
