# Research & Technical Decisions: Feature 4

**Feature**: `004-ishikawa-process-diagrams` | **Date**: 2026-12-01

## 1. Extending `StudyNode` & React Flow Layering for Swimlanes

- **Decision**: Keep a single `StudyNode` component (`type: "studyNode"`) in `@xyflow/react` and assign `zIndex: -10` to `process-swimlane` nodes (vs `zIndex: 1` on standard nodes).
- **Rationale**: React Flow respects per-node `zIndex` on `.react-flow__node` wrappers, ensuring *Contenedores de Fase / Carril* always stay behind activities, documents, and connectors during drag, selection, and `html-to-image` export (`SC-003`).
- **Alternatives considered**:
  - React Flow `parentId` sub-flows: Rejected because strict parent-child clipping prevents freely dragging nodes across lanes or outside stages without re-parenting logic.

## 2. Crisp SVG Geometry for Process & Ishikawa Symbols

- **Decision**: Render specialized process symbols (`process-subprocess` double vertical bars, `process-document` wavy bottom, `process-database` cylinder, `process-delay` D-shape, `process-manual` trapezoid, `process-start`/`process-end` rings, `process-decision` diamond) using inline `<svg>` with `vectorEffect="non-scaling-stroke"` inside `StudyNode`.
- **Rationale**: Scales cleanly with `<NodeResizer>` and exports accurately via `html-to-image` (`SC-004`).

## 3. Ishikawa Backbone & Auto-Initialization Flag

- **Decision**: Model the horizontal Ishikawa backbone with editable `ishikawa-spine-anchor` nodes + straight `StudyEdge` segments leading to `ishikawa-head`, and persist `initialized: true` in `NodeDiagramData`.
- **Rationale**: Making the backbone part of the same React Flow graph allows full customization (color, thickness, position, deletion), Undo/Redo support, and automatic `getNodesBounds` framing during export. Checking `!raw.initialized && nodes.length === 0` ensures 6M loads automatically on first open without overwriting an intentionally emptied diagram (`FR-002`).

## 4. Non-Destructive Template Replacement Confirmation

- **Decision**: Trigger a Spanish `AlertDialog` confirmation whenever a user clicks a full-canvas template (*6M*, *4P*, *Flujo de proceso base 3 etapas*) while `nodes.length > 0`, and record the replacement in `useDiagramHistory`.
- **Rationale**: Prevents accidental loss of work while still supporting single-step `Ctrl+Z` undo.
