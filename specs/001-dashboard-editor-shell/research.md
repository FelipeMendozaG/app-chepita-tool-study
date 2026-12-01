# Research & Technical Decisions: Feature 1

**Feature**: `001-dashboard-editor-shell` | **Date**: 2026-12-01

## 1. Local Persistence with IndexedDB (Dexie.js)

- **Decision**: Use `dexie` and `dexie-react-hooks` (`useLiveQuery`) wrapped in a client-only module under `src/lib/db/`.
- **Rationale**: Mandated by Constitution Principle II. `dexie` provides typed tables, schema versioning (`db.version(1).stores(...)`), and clean async CRUD. `useLiveQuery` keeps the Dashboard list automatically synchronized across create, rename, duplicate, delete, and import operations without manual state refetching.
- **Alternatives considered**:
  - Raw `indexedDB` API: Rejected due to verbose transaction boilerplate and lack of reactive hooks.
  - `localStorage`: Rejected because Constitution Principle II requires IndexedDB (Dexie.js) to support structured records and future `Blob` storage.

## 2. Client-Only Boundaries with Next.js 16 App Router (`ssr: false`)

- **Decision**: Keep route entrypoints (`src/app/page.tsx`, `src/app/prompts/page.tsx`, `src/app/editor/[type]/[id]/page.tsx`) minimal and render browser-dependent views (Dashboard using IndexedDB, Editor Shell using canvas/window/IndexedDB) through `'use client'` loader wrappers that call `next/dynamic(..., { ssr: false })`.
- **Rationale**: In Next.js App Router, `next/dynamic` with `{ ssr: false }` is only permitted inside `'use client'` components (not directly in Server Components). Using a thin `'use client'` boundary wrapper (e.g., `DashboardClientLoader`, `EditorClientLoader`) satisfies both Next.js 16 App Router rules and Constitution Principle IV, guaranteeing zero SSR access to `window`, `indexedDB`, or `crypto.randomUUID`.
- **Alternatives considered**:
  - Calling `next/dynamic(..., { ssr: false })` directly inside `app/page.tsx` Server Component: Rejected because Next.js App Router disallows `ssr: false` in Server Components at build time.
  - Guarding every component manually with `useEffect` mounted flags: Rejected because `next/dynamic({ ssr: false })` is explicitly required by Constitution Principle IV.

## 3. UI Primitives, Icons & Responsive Drawers

- **Decision**: Use Tailwind CSS v4 (`@import "tailwindcss";` in `src/app/globals.css`), `lucide-react` for icons, and `shadcn/ui`-compatible accessible primitives (built with Radix UI / Base UI primitives or clean `shadcn/ui` components in `src/components/ui/`: `Button`, `Badge`, `Card`, `Dialog`, `AlertDialog`, `DropdownMenu`, `Input`, `Sheet`).
- **Rationale**: Mandated by Constitution Principles III and V. On desktop (`lg+`, `>= 1024px`), the editor uses a CSS Grid / Flex 3-column layout (`w-72` left Elements panel, `flex-1` Canvas, `w-80` right Inspector panel). On mobile/tablet (`< lg`), the side panels are hidden and replaced by a bottom floating action bar triggering `Sheet` drawers (`side="left"` for Elements, `side="right"` or `side="bottom"` for Inspector).
- **Alternatives considered**:
  - Custom CSS-only modals/drawers without focus trapping: Rejected due to accessibility gaps (keyboard Escape, focus management, ARIA roles).

## 4. Debounced Auto-Save & Editor Shell Contract

- **Decision**: Implement a reusable `useDebouncedSave` / title auto-save controller (`450ms` debounce + immediate flush on `blur` or `Enter`) updating `projects.title` and `projects.updatedAt` in IndexedDB, exposing `saveStatus: "idle" | "saving" | "saved" | "error"` mapped to Spanish UI labels (`"Guardando..."` / `"Guardado"`).
- **Rationale**: Satisfies Constitution Principle VI and `FR-010` while preventing excessive IndexedDB writes per keystroke. Flushing on `blur`/`Enter` prevents data loss if the user navigates back to the Dashboard immediately after editing.
- **Alternatives considered**:
  - Saving on every `onChange` without debounce: Rejected due to unnecessary IndexedDB write churn and Constitution Principle VI requirement.

## 5. JSON Backup Export & Validated Import

- **Decision**: Export projects as a versioned JSON envelope (`schemaVersion: 1`, `exportedAt`, `project: { title, type, data, createdAt, updatedAt }`) downloaded via `Blob` + `URL.createObjectURL`. On import, parse JSON safely, validate all required fields and that `type` belongs to the 6-item `DIAGRAM_TYPES` catalog, and always assign a fresh `crypto.randomUUID()` on insert.
- **Rationale**: Satisfies `FR-007`, `FR-008`, `SC-005`, and the ID-collision edge case—preventing accidental overwrite of existing local projects and rejecting malformed files with clear Spanish error messages.
- **Alternatives considered**:
  - Preserving original `id` on import with overwrite prompt: Rejected to keep imports non-destructive and predictable.
