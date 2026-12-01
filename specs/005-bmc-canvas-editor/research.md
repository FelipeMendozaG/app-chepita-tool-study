# Research & Technical Decisions: Feature 5

**Feature**: `005-bmc-canvas-editor` | **Date**: 2026-12-01

## 1. Accessible Drag & Drop (`@dnd-kit/core`, `@dnd-kit/sortable`)

- **Decision**: Use `@dnd-kit/core`, `@dnd-kit/sortable`, and `@dnd-kit/utilities` with `PointerSensor` (activation distance `6px`) and `KeyboardSensor`.
- **Rationale**: Supports both desktop pointer dragging and mobile/tablet touch gestures, plus cross-container movement between the 9 BMC zones and intra-zone reordering.
- **Alternatives considered**:
  - HTML5 native `draggable`: Poor touch support on mobile/tablet and lacks smooth sortable animations.

## 2. Local Binary Assets in IndexedDB (Dexie v2 `assets` Table)

- **Decision**: Upgrade `StudyChepitaDB` (`src/lib/db/dexie-db.ts`) to `version(2)` adding `assets: "&id, projectId, createdAt"` storing `Blob` records. Provide `getAssetObjectUrl` (revoked in React `useEffect` cleanup) for live UI rendering and `getAssetDataUrl` (base64 Data URL) for export & `.json` backup serialization.
- **Rationale**: Avoids `blob:` URL security/CORS/revocation failures inside `html-to-image` and guarantees self-contained HTML/PDF/PNG exports (`SC-002`, `FR-009`).

## 3. State & Temporal Undo/Redo (`zustand` + `zundo`)

- **Decision**: Use `zustand` with `temporal` middleware from `zundo` (`limit: 50`, `partialize: (s) => ({ data: s.data })`) in `src/store/use-bmc-store.ts`.
- **Rationale**: Isolates selection (`selectedZoneKey`, `selectedItemId`) from Undo/Redo history while tracking every BMC data mutation (`updateHeader`, `updateZone`, `addItem`, `updateItem`, `deleteItem`, `moveItem`, `applyTemplate`) cleanly.

## 4. Classic 10-Column Export Renderer from Any Viewport

- **Decision**: Register an `image-generator` `ExportTarget` that mounts/renders an off-screen `1400px` fixed-width classic 10-column BMC grid with pre-resolved base64 Data URLs for all images and no edit buttons or selection borders, capturing it via `toPng` from `html-to-image`.
- **Rationale**: Guarantees that exports triggered on a `375px` mobile screen still produce the canonical horizontal 9-block Business Model Canvas layout (`FR-009`, `SC-003`).
