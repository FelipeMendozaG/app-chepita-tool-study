# Data Model: Feature 4

**Feature**: `004-ishikawa-process-diagrams` | **Date**: 2026-12-01

## 1. Extended `StudyNodeShape` Union

### Ishikawa Shapes (`ishikawa`)
- `"ishikawa-head"` — Cabeza de Problema (Efecto) (supports `headerColor`)
- `"ishikawa-tail"` — Cola / Ancla de Espina Central
- `"ishikawa-category"` — Categoría / Espina Principal
- `"ishikawa-cause"` — Causa Primaria
- `"ishikawa-subcause"` — Subcausa
- `"note"` — Nota

### Process Shapes (`process`)
- `"flow-start-end"` — Evento Inicio / Fin
- `"flow-process"` — Actividad / Tarea
- `"subprocess"` — Subproceso (doble línea vertical interna)
- `"flow-decision"` — Decisión / Compuerta
- `"document"` — Documento / Entregable (base ondulada SVG)
- `"database"` — Base de Datos / Almacenamiento (cilindro SVG)
- `"delay"` — Espera / Demora (forma D SVG)
- `"manual-op"` — Operación Manual (trapecio invertido SVG)
- `"swimlane"` — Contenedor de Fase / Carril (`type: "swimlaneNode"`, `zIndex: -1`)

## 2. Extended `StudyNodeData`

| Field | Type | Default | Constraints / Rules |
| :--- | :--- | :--- | :--- |
| `headerColor` | `string` (optional) | `"#dbeafe"` / `"#e2e8f0"` | Valid hex color (`#RRGGBB`) for `swimlane` and `ishikawa-head` header |

All existing `StudyNodeData` fields (`label`, `shape`, `backgroundColor`, `borderColor`, `borderWidth`, `textColor`, `fontSize`, `textAlign`) and `StudyEdgeData` fields remain canonical.

## 3. Extended `NodeDiagramData` & `SerializedStudyNode`

| Field | Type | Default | Constraints / Rules |
| :--- | :--- | :--- | :--- |
| `NodeDiagramData.initialized` | `boolean` (optional) | `true` after first load/save | When `false`/absent and `nodes.length === 0` on `ishikawa`, auto-loads 6M template once |
| `SerializedStudyNode.type` | `"studyNode" \| "swimlaneNode"` | `"swimlaneNode"` for `swimlane`, `"studyNode"` otherwise | Selects React Flow node component |
| `SerializedStudyNode.zIndex` | `number` (optional) | `-1` for `swimlane`, `1` otherwise | Keeps Swimlanes behind process elements |
