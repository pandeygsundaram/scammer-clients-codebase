# Screenplay Assistant — Technical Documentation

> This document covers two core production systems: **Scriptwriting** and **Breakdown / Elements**. It describes how each system is architected, what features it provides, and every API endpoint it relies on.

---

## Table of Contents

1. [Overview](#overview)
2. [Authentication](#authentication)
3. [Scriptwriting System](#scriptwriting-system)
   - [Architecture](#scriptwriting-architecture)
   - [Data Model](#scriptwriting-data-model)
   - [Editor Components](#editor-components)
   - [Block Types](#block-types)
   - [Smart Typing Features](#smart-typing-features)
   - [Revisions](#revisions)
   - [Autosave](#autosave)
   - [Import / Export](#import--export)
   - [Screenplay APIs](#screenplay-apis)
4. [Breakdown & Elements System](#breakdown--elements-system)
   - [Architecture](#breakdown-architecture)
   - [Data Model](#breakdown-data-model)
   - [Breakdown Flow](#breakdown-flow)
   - [Scene Tagging (Tag Page)](#scene-tagging-tag-page)
   - [Elements System](#elements-system)
   - [Reports](#reports)
   - [Breakdown APIs](#breakdown-apis)
5. [API Base Configuration](#api-base-configuration)

---

## Overview

The application is a **Next.js 15.5.7 (App Router)** project that communicates with a **Django REST backend** for all data persistence. The frontend uses **Server Actions** (Next.js `'use server'` functions) as a thin client-to-backend bridge; they attach the user's bearer token from the session and forward requests to Django.

Route structure for the producer:

```
app/(producer)/
  breakdown/[id]/     ← movie-scoped breakdown pages
    page.tsx          ← scene list (BreakdownTable)
    edit/             ← per-scene editing
    tag/[id]/         ← per-scene tagger
    elements/         ← elements table
    reports/          ← cross-scene element reports

app/script/[id]/      ← screenplay editor
```

---

## Authentication

Every server action calls `auth()` from `lib/auth/authConfig` (NextAuth) to retrieve the session. The JWT `accessToken` stored in the session is forwarded as `Authorization: Bearer <token>` on every Django request. Unauthenticated calls are redirected to `/auth/login`.

---

## Scriptwriting System

### Scriptwriting Architecture

```
app/script/[id]/
  page.tsx                         ← Server component: loads screenplay metadata
components/scriptwriting/
  ScreenplayEditor.tsx             ← Main editor (all logic, Slate.js)
  EditorShell.tsx                  ← Top bar, revision sidebar, modals
  ScriptIntro.tsx                  ← Onboarding / intro flow
lib/screenplay/
  screenplay.ts                    ← All server actions (create, save, revisions …)
  censor_script.ts                 ← Censor-script server actions
lib/apiRoutes.ts → DJANGO_SCREENPLAY  ← URL constants
```

### Scriptwriting Data Model

A **Screenplay** is a top-level record linked to a movie. It carries a `content_json` field that is the canonical synced version of the script — a flat JSON array of **block nodes**.

A **Revision** is a snapshot of the script at a point in time, also stored as `content_json`. Multiple revisions can exist per screenplay. Only one revision is "open" in the editor at a time (`currentRevisionId`).

```
Screenplay
  id, title, movie_id, content_json, logline

Revision
  id, screenplay_id, version, note, color, content_json, created_at, updated_at
```

### Editor Components

| Component | Responsibility |
|-----------|---------------|
| `ScreenplayEditor` | Mounts a Slate.js editor, manages all block-level state, dropdowns, autosave, revision loading, sync, import/export, PDF |
| `EditorShell` | Renders the top bar (title, save button, last-saved timestamp, block-type toolbar, sync button, dots menu) and the optional revision sidebar |
| `BlockRenderer` | Maps each Slate element `type` to a styled `<div>` with correct screenplay formatting |
| `SceneJumper` | Fixed right-side panel listing scene numbers for quick scroll-and-focus navigation |
| `AutoSaveEffect` | Headless component that watches `lastEditAt` / `lastSavedAt` and fires `onAutoSave` after a configurable inactivity window (default 10 s) |

**State libraries used:**

- **Slate.js** (`slate`, `slate-react`, `slate-history`) — rich text data model and rendering
- Standard React `useState` / `useCallback` / `useMemo` / `useEffect`

### Block Types

Every line in the editor is a typed block node:

| Type | Screenplay element | Formatting |
|------|-------------------|-----------|
| `scene` | Scene heading | Uppercase, left-aligned. Has `sceneLabel` (e.g. `"2A"`) and `sceneIndex` metadata. |
| `action` | Action / description | Normal text |
| `character` | Character name | Uppercase, centered |
| `dialogue` | Dialogue | Indented left/right |
| `parenthetical` | Parenthetical | Centered, italic |
| `transition` | Transition | Uppercase, right-aligned |
| `general` | Free-form text | Plain |

Each node carries a stable **UUID** (`id`) that persists across saves and is used for scene navigation and revision diff.

### Smart Typing Features

#### Scene Heading Suggestions

- When a `scene` block is **empty**, the `SceneHeadingDropdown` pops up with `INT.` / `EXT.` / `INT/EXT.` / `EXT.INT`.
- Selecting a heading inserts `<HEADING> | ` and immediately shows the **TimeOfDayDropdown**.
- Selecting a time (e.g. `DAWN`) rewrites the full block to `<HEADING> | <TIME>  -  ` and places the cursor after the dash, ready for the location name.

**Time-of-day values:** `DAY · NIGHT · DAY/NIGHT · DAWN · DUSK · CONTINUOUS · LATER · MOMENTS LATER`

While typing after the `|` separator, `filterTimeOfDay()` scores partial matches (prefix = 2 pts, contains = 1 pt) and re-filters the dropdown in real time.

#### Character Name Autocomplete

- When the user types inside a `character` block, previously-used character names are matched against what is typed using **locale-safe Unicode normalisation** (`normalizeForSearch` — `NFKC` + `toLocaleLowerCase`). This makes suggestions work correctly for non-Latin scripts (e.g. Kannada, Devanagari).
- Names from the **current** block being edited are excluded to avoid self-matching.
- Arrow keys, Tab, and Enter navigate and confirm the suggestion; Escape dismisses.
- After a name is typed and a space is added, a **Character Extension Dropdown** appears offering `(V.O.) · (O.S.) · (O.C.) · (CONT'D) · (PRE-LAP) · (FILTER)`.

#### Transition Autocomplete

- In a `transition` block, every keystroke filters the transitions list: `CUT TO: · FADE IN: · FADE OUT. · DISSOLVE TO:` etc.
- Selecting a transition inserts it, then creates (or focuses) a `scene` block immediately after.

#### Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Enter` on empty block | Opens block-type selector dropdown |
| `Alt + S/A/C/P/D/T/G` | Change current block type |
| `Ctrl + Alt + 1–7` | Change current block type by index |
| Arrow keys + Enter/Tab | Navigate suggestion dropdowns |
| `Escape` | Close any open dropdown |

#### Scene Labels

Each scene node has an editable `sceneLabel` displayed in the left/right margin gutter. Click a label to edit it inline. **Renumber** (available from the dots menu) resets all labels to sequential integers (`1, 2, 3 …`). Inserted scenes between existing ones receive letter suffixes (`2A, 2B …`).

### Revisions

The **Revisions sidebar** (toggle button top-left) lists all revisions for the screenplay with:
- Version number badge (coloured if a color is assigned)
- Revision name / note
- Relative timestamp (`updated_at` formatted as "X minutes ago")
- Options menu per revision: **Rename**, **Duplicate**, **Remove**

**Loading a revision** replaces the Slate editor content and records `currentRevisionId`. All subsequent saves update that revision via `updateRevision`.

**Sync to Project** promotes a revision's content into the screenplay's `content_json` (the canonical project copy). Before syncing, the system:
1. Checks for duplicate scene labels and warns the user.
2. Creates a named revision snapshot (name + optional color).
3. Runs the diff overlay so the user can review changes.
4. Calls `saveScreenplay` to write `content_json` to the screenplay record.

An **"Unsynced Changes"** banner appears in the editor when the open revision's content diverges from the saved project content.

### Autosave

`AutoSaveEffect` monitors `lastEditAt` (set on every Slate `onChange` that produces a content change) and `lastSavedAt` (set after every successful save). If `lastEditAt > lastSavedAt`, a timer fires after `delayMs` (default **10 seconds**) and calls `handleSave`. The delay is configurable via **Autosave Settings** (10 s / 20 s / 30 s / Manual).

### Import / Export

**Import** (dots menu → "Import Screenplay"):
1. A hidden `<input type="file">` accepts `.fountain`, `.txt`, `.fdx`, `.html`, `.json`.
2. The file text is sent to `parseFountain` (server action → Django `/api/screenplay/parse-fountain/`) which returns a scene array.
3. The client heuristically converts the text into `content_json` block nodes using regex rules (scene headings, all-caps character names, transitions, parentheticals, dialogue).
4. Sequential `sceneLabel` values are assigned (`1, 2, 3 …`).
5. A name/color modal appears; confirmation creates a new revision with the imported content.

**Export / PDF** (dots menu → "Download PDF"):
- `buildExportHtml` converts the Slate node tree into a self-contained HTML string with inline styles and optionally a title page, header, footer, and watermark.
- `openAndPrintHtml` opens a new browser window and triggers the browser's native `print()` dialog.

### Screenplay APIs

All functions live in `lib/screenplay/screenplay.ts` and call `DJANGO_SCREENPLAY` routes from `lib/apiRoutes.ts`.

#### Screenplay CRUD

| Function | Method | Endpoint | Body |
|----------|--------|----------|------|
| `createScreenplay` | `POST` | `/api/screenplay/create/` | `{ title, movie_id }` |
| `getScreenplayById` | `GET` | `/api/screenplay/{id}/` | — |
| `getAllScreenplays` | `GET` | `/api/screenplay/list/?movie_id=…` | — |
| `saveScreenplay` | `PUT` | `/api/screenplay/{id}/save/` | `{ content_json?, title?, logline? }` |

#### Revisions

| Function | Method | Endpoint | Body |
|----------|--------|----------|------|
| `getScreenplayRevisions` | `GET` | `/api/screenplay/{id}/revisions/` | — |
| `createRevision` | `POST` | `/api/screenplay/{id}/revisions/create/` | `{ content_json?, note? }` |
| `updateRevision` | `PUT` | `/api/screenplay/revisions/{revId}/` | `{ content_json? }` |
| `renameRevision` | `PUT` | `/api/screenplay/revisions/{revId}/rename/` | `{ note, color? }` |
| `duplicateRevision` | `POST` | `/api/screenplay/revisions/{revId}/duplicate/` | — |
| `removeRevision` | `DELETE` | `/api/screenplay/revisions/{revId}/delete/` | — |

#### Parsing

| Function | Method | Endpoint | Body |
|----------|--------|----------|------|
| `parseFountain` | `POST` | `/api/screenplay/parse-fountain/` | `{ content }` (Fountain / plain text string) |
| `createScreenplayFromParsed` | `POST` | `/api/screenplay/create-from-parsed/` | `{ title, movie_id, content, content_json? }` |

---

## Breakdown & Elements System

### Breakdown Architecture

```
app/(producer)/breakdown/[id]/
  page.tsx           ← BreakdownTable: scene list for a movie
  edit/              ← per-scene quick edit (description, notes)
  tag/[id]/          ← full-page scene tagger (location, cast, elements)
  elements/          ← cross-scene elements view
  reports/           ← element-centric cross-scene reports

components/breakdown/
  BreakdownTable.tsx       ← Table of breakdowns with inline controls
  TaggerPageClient.tsx     ← Interactive element tagger per scene
  ElementsTable.tsx        ← Filterable elements grid
  Reports.tsx              ← Reporting view

lib/breakdown/
  breakdown.ts             ← All server actions for breakdown, element, tag ops
lib/apiRoutes.ts → DJANGO_BREAKDOWN  ← URL constants
```

### Breakdown Data Model

```
Screenplay ──< Breakdown (one row per scene)
Breakdown ──< BreakdownTag (one element occurrence per scene)
                └─ → Element
                      └─ → ElementCategory

Breakdown ──> Location (optional, one per scene)
Breakdown ──< BreakdownCast (many cast-character pairs per scene)
              └─ → Cast

ElementCategory ──< Element ──< Tag (coloured sub-labels)
```

A **Breakdown** row corresponds to one scene from the screenplay, carrying:
- `scene_number` (integer)
- `scene_label` (e.g. `"2A"`, matches the label in the editor)
- `description` (scene heading text)
- `notes` (director / production note for the scene)

### Breakdown Flow

1. **Creation** — `createBreakdownFromScreenplay(screenplayId)` sends the screenplay id to Django, which parses the `content_json` and auto-generates one breakdown row per scene node.
2. **Existence check** — `breakdownExists(screenplayId)` and `getBreakdownExistsForMovie(movieId)` prevent creating duplicate breakdowns.
3. **Listing** — `getBreakdownByScreenplay(screenplayId)` returns the ordered array of breakdown rows; this is rendered by `BreakdownTable`.
4. **Deletion** — `deleteBreakdown(breakdownId)` or `deleteBreakdownsMultiple(ids[])` removes one or many rows.

### Scene Tagging (Tag Page)

Route: `/breakdown/[id]/tag` where `[id]` is a **breakdown row id**.

Each tag page loads:
- The breakdown row + screenplay metadata
- Previous / next breakdown ids for scene-to-scene navigation
- Location assignment for the scene
- Cast assignments (cast member → character name mapping)
- Scene preview (heading + lines from the screenplay content)

#### Location Management

| Function | Description |
|----------|-------------|
| `getLocations()` | List all locations in the system |
| `createLocation(name, googleMapUrl?)` | Create a new location record |
| `assignLocations(breakdownIds[], locationId)` | Assign one location to one or many breakdown rows |
| `getBreakdownLocations(breakdownIds[])` | Bulk fetch location name per breakdown id (returns `{ breakdownId → locationName }`) |

#### Cast Management

| Function | Description |
|----------|-------------|
| `getCast()` | List all cast members |
| `createCast(name, age?, gender?, contactInfo?)` | Create a new cast record |
| `assignCasts(breakdownId, assignments[])` | Set `{ castId, characterName }` pairs for a scene (replaces existing) |
| `getBreakdownCasts(breakdownIds[])` | Bulk fetch cast assignments per breakdown id |
| `tagAllMentions(screenplayId, characterName, castId)` | Auto-assign a cast member to every breakdown row where a character name appears |

#### Scene Notes

| Function | Description |
|----------|-------------|
| `saveSceneNote(breakdownId, note)` | `PUT` a free-text note to a scene |
| `getSceneNote(breakdownId)` | Retrieve the note string |

#### Scene Content & Preview

| Function | Description |
|----------|-------------|
| `getSceneContent(breakdownId)` | Returns the raw screenplay block nodes for the scene |
| `getScenePreview(breakdownId)` | Returns a lightweight `{ heading, characters[], lines[] }` preview used to auto-sort cast by appearance order |

### Elements System

Elements are production entities (props, costumes, vehicles, special effects, etc.) that are tagged to individual scenes.

**Hierarchy:** `ElementCategory → Element → Tag → BreakdownTag`

- An **ElementCategory** groups related elements (e.g. "Props", "Wardrobe", "VFX").
- An **Element** is a named item (e.g. "Red Dress", "Police Car") inside a category.
- A **Tag** is a coloured sub-label or variant of an element (optional layer).
- A **BreakdownTag** is the join record linking a specific element occurrence to a specific breakdown row, optionally with `anchor_start`/`anchor_end` text offsets and `context_text`.

#### Element Category Operations

| Function | Method | Description |
|----------|--------|-------------|
| `getElementCategories(screenplayId?)` | `GET` | List all categories, optionally filtered by screenplay |
| `createElementCategory(name, screenplayId?, description?, defaultColor?)` | `POST` | Create a new category |
| `updateElementCategory(id, name, description?, defaultColor?)` | `PUT` | Rename / update a category |
| `deleteElementCategory(id)` | `DELETE` | Remove a category |

#### Element Operations

| Function | Method | Description |
|----------|--------|-------------|
| `getElementsByCategory(categoryId, breakdownId?)` | `GET` | List elements in a category, optionally scoped to a scene |
| `createElement(categoryId, name, …)` | `POST` | Create a new element |
| `getOrCreateElement(categoryId, name, screenplayId?, …)` | `POST` | Idempotent create — returns existing element if name already exists |
| `updateElement(id, name, …)` | `PUT` | Edit element metadata |
| `deleteElement(id)` | `DELETE` | Delete a single element |
| `deleteElements(ids[])` | `POST` | Bulk delete elements |
| `updateElementNotes(id, notes)` | `PUT` | Attach free-text notes to an element |
| `getElementsWithScenes(screenplayId, breakdownId?)` | `GET` | Cross-scene element report — each element with the list of scenes it appears in |

#### Tag Operations

| Function | Description |
|----------|-------------|
| `getTagsByElement(elementId)` | List all tags (sub-labels) for an element |
| `createTag(elementId, name, screenplayId?, color?, shortCode?)` | Create a tag |
| `updateTag(id, name, color?, shortCode?)` | Edit a tag |
| `deleteTag(id)` | Delete a tag |

#### Breakdown Tag (Scene–Element Linking)

| Function | Description |
|----------|-------------|
| `getBreakdownTags(breakdownId, screenplayId?)` | Get all element tag instances used in a specific scene |
| `createBreakdownTag(breakdownId, elementId, screenplayId?, tagId?, anchorStart?, anchorEnd?, contextText?, occurrenceIndex?)` | Tag an element occurrence in a scene, optionally with a text anchor position |
| `deleteBreakdownTag(breakdownTagId)` | Remove a specific occurrence tag |
| `deleteElementTags(elementIds[])` | Remove all breakdown tags for a set of elements |

### Reports

Route: `/breakdown/[id]/reports`

Calls `getElementsWithScenes(screenplayId)` to produce a cross-scene matrix of which elements appear in which scenes. Categories and their elements are fetched via `getElementCategories()`. The `ReportsTable` component renders this as a printable/exportable grid.

Additional metadata endpoints used in reporting:

| Function | Endpoint | Description |
|----------|----------|-------------|
| (internal) `screenplayMetadata` | `GET /api/breakdown/screenplay-metadata/{sp}/` | Scene count, element totals |
| (internal) `breakdownSummary` | `GET /api/breakdown/{id}/summary/` | Per-scene element list |
| (internal) `elementList` | `GET /api/breakdown/element-list/{sp}/` | Flat element list for a screenplay |
| (internal) `elementListByScene` | `GET /api/breakdown/{id}/element-list/` | Elements for one scene |

### Breakdown APIs

All functions live in `lib/breakdown/breakdown.ts` and call `DJANGO_BREAKDOWN` routes.

#### Full API Reference

| Category | Function | HTTP | Endpoint |
|----------|----------|------|----------|
| **Breakdown** | `createBreakdownFromScreenplay` | `POST` | `/api/breakdown/create-from-screenplay/` |
| | `breakdownExists` | `GET` | `/api/breakdown/exists/{screenplayId}/` |
| | `getBreakdownByScreenplay` | `GET` | `/api/breakdown/by-screenplay/{screenplayId}/` |
| | `getBreakdownExistsForMovie` | `GET` | `/api/breakdown/exists-for-movie/{movieId}/` |
| | `getScreenplayIdWithBreakdown` | `GET` | `/api/breakdown/screenplay-with-breakdown/{movieId}/` |
| | `getBreakdownById` | `GET` | `/api/breakdown/{id}/` |
| | `getScenePreview` | `GET` | `/api/breakdown/{id}/preview/` |
| | `getSceneContent` | `GET` | `/api/breakdown/{id}/content/` |
| | `saveSceneNote` | `PUT` | `/api/breakdown/{id}/note/` |
| | `getSceneNote` | `GET` | `/api/breakdown/{id}/note/` |
| | `deleteBreakdown` | `DELETE` | `/api/breakdown/{id}/` |
| | `deleteBreakdownsMultiple` | `POST` | `/api/breakdown/delete-multiple/` |
| **Location** | `getLocations` | `GET` | `/api/breakdown/locations/` |
| | `createLocation` | `POST` | `/api/breakdown/locations/create/` |
| | `assignLocations` | `POST` | `/api/breakdown/locations/assign/` |
| | `getBreakdownLocations` | `POST` | `/api/breakdown/locations/by-breakdowns/` |
| **Cast** | `getCast` | `GET` | `/api/breakdown/cast/` |
| | `createCast` | `POST` | `/api/breakdown/cast/create/` |
| | `assignCasts` | `POST` | `/api/breakdown/{id}/cast/assign/` |
| | `getBreakdownCasts` | `POST` | `/api/breakdown/cast/by-breakdowns/` |
| | `tagAllMentions` | `POST` | `/api/breakdown/tag-all-mentions/` |
| **Element Category** | `getElementCategories` | `GET` | `/api/breakdown/element-categories/` |
| | `createElementCategory` | `POST` | `/api/breakdown/element-categories/create/` |
| | `updateElementCategory` | `PUT` | `/api/breakdown/element-categories/{id}/` |
| | `deleteElementCategory` | `DELETE` | `/api/breakdown/element-categories/{id}/delete/` |
| **Element** | `getElementsByCategory` | `GET` | `/api/breakdown/elements/by-category/{categoryId}/` |
| | `createElement` | `POST` | `/api/breakdown/elements/create/` |
| | `getOrCreateElement` | `POST` | `/api/breakdown/elements/get-or-create/` |
| | `updateElement` | `PUT` | `/api/breakdown/elements/{id}/` |
| | `deleteElement` | `DELETE` | `/api/breakdown/elements/{id}/delete/` |
| | `deleteElements` | `POST` | `/api/breakdown/elements/delete-multiple/` |
| | `updateElementNotes` | `PUT` | `/api/breakdown/elements/{id}/notes/` |
| | `getElementsWithScenes` | `GET` | `/api/breakdown/elements-with-scenes/{screenplayId}/` |
| **Tag** | `getTagsByElement` | `GET` | `/api/breakdown/tags/by-element/{elementId}/` |
| | `createTag` | `POST` | `/api/breakdown/tags/create/` |
| | `updateTag` | `PUT` | `/api/breakdown/tags/{id}/` |
| | `deleteTag` | `DELETE` | `/api/breakdown/tags/{id}/delete/` |
| **Breakdown Tag** | `getBreakdownTags` | `GET` | `/api/breakdown/{id}/tags/` |
| | `createBreakdownTag` | `POST` | `/api/breakdown/{id}/tags/create/` |
| | `deleteBreakdownTag` | `DELETE` | `/api/breakdown/breakdown-tags/{id}/delete/` |
| | `deleteElementTags` | `POST` | `/api/breakdown/elements/delete-tags/` |

---

## API Base Configuration

The Django backend base URL is set by the environment variable `DJANGO_BASE_URL` (defaults to `http://localhost:8080`). All API path helpers are defined in [`lib/apiRoutes.ts`](lib/apiRoutes.ts) and grouped as:

| Constant | Covers |
|----------|--------|
| `DJANGO_SCREENPLAY` | Screenplay CRUD, revisions, parsing, censor script |
| `DJANGO_BREAKDOWN` | Breakdown rows, locations, cast, elements, tags, reports |
| `DJANGO_MOVIES` | Movie CRUD |
| `DJANGO` | General movie listing |
| `NEXT` | Internal Next.js API routes |

Every server action imports only the relevant constant and constructs the full URL inline, keeping URL management centralised and easy to update if the backend changes.
