# Research & Technical Decisions: Feature 3

**Feature**: `003-node-diagram-engine` | **Date**: 2026-12-01

## 1. Node Diagramming Library (`@xyflow/react`)

- **Decision**: Use `@xyflow/react` (React Flow v12) inside `'use client'` components loaded through `EditorClientLoader` (`next/dynamic(..., { ssr: false })`).
- **Rationale**: `@xyflow/react` supports React 19, provides built-in pan/zoom, `<Background>` (grid), `<Controls>`, `<MiniMap>`, `<NodeResizer>`, 4-side `<Handle>`s with `ConnectionMode.Loose`, `<EdgeLabelRenderer>`, and viewport bounds utilities (`getNodesBounds`).
- **Alternatives considered**:
  - Custom SVG/HTML pan-zoom engine: Rejected due to high complexity for resize handles, bezier/orthogonal edge routing, minimap, and multi-select.

## 2. Official React Flow Clean Export Pattern

- **Decision**: Register an `image-generator` `ExportTarget` in `ExportRegistryContext` that computes `getNodesBounds(nodes)` (+ `40px` padding) and calls `toPng` from `html-to-image` directly on `.react-flow__viewport` with an explicit `transform: translate(...) scale(1)` override and a DOM `filter` excluding `.react-flow__handle`, `.react-flow__resize-control`, and selection outlines.
- **Rationale**: Targeting `.react-flow__viewport` automatically omits `<Controls />`, `<MiniMap />`, and `<Background />`, frames all nodes regardless of current user pan/zoom, and guarantees crisp `1x`/`2x`/`3x` output across PNG, JPG, JPEG, PDF, and HTML (Feature 2). If `nodes.length === 0`, the generator throws `"Agrega al menos un nodo al lienzo antes de exportar."` per the clarified `FR-012`.

## 3. Undo/Redo History & Debounced IndexedDB Persistence

- **Decision**: Maintain an immutable snapshot stack (`past`, `present`, `future`, max 50 steps) for `{ nodes, edges }` mutations. Continuous drag/resize operations record a single history entry on completion (`onNodeDragStop` / `onResizeEnd`). All mutations trigger a `500ms` debounced `projectsRepository.updateProjectData(id, data)` call reflected in `EditorTopBar` (`"Guardando..."` / `"Guardado"`).
- **Rationale**: Prevents flooding the undo stack with intermediate mouse-move frames while ensuring `Ctrl+Z`/`Ctrl+Y`/`Cmd+Shift+Z` and reload persistence (`SC-002`, `SC-003`) work predictably.

## 4. SVG-Backed Flow Shapes & Inline Double-Click Editing

- **Decision**: Render a single `StudyNode` component switching on `data.shape`, using crisp inline `<svg>` geometry for non-rectangular shapes (diamond for *Decisión*, parallelogram for *Entrada/Salida*, circle for *Conector*, stadium for *Inicio/Fin*, pill for *Subconcepto*) so text stays centered and readable without CSS rotation hacks.
- **Rationale**: CSS `rotate(45deg)` distorts text and resize handles; SVG shapes resize cleanly with `<NodeResizer>` and export identically via `html-to-image`.

## 5. Safe Keyboard Shortcuts

- **Decision**: Guard `Delete`/`Backspace`, `Ctrl+D`, `Ctrl+Z`, `Ctrl+Y`, and `Cmd+Shift+Z` with an `isEditableTarget()` check (`INPUT`, `TEXTAREA`, `SELECT`, or `isContentEditable`).
- **Rationale**: Prevents canvas shortcuts from deleting nodes or intercepting keystrokes while editing the project title, Inspector fields, or inline node/edge labels.
