# Data Model: Feature 3

**Feature**: `003-node-diagram-engine` | **Date**: 2026-12-01

## 1. Node Shapes (`StudyNodeShape`)

- **Mapa Conceptual (`concept-map`)**:
  - `"main-concept"` — Concepto Principal
  - `"secondary-concept"` — Concepto Secundario
  - `"subconcept"` — Subconcepto
  - `"note"` — Nota / Ejemplo
- **Diagrama de Flujo (`flowchart`)**:
  - `"flow-start-end"` — Inicio / Fin
  - `"flow-process"` — Proceso
  - `"flow-decision"` — Decisión
  - `"flow-io"` — Entrada / Salida
  - `"flow-connector"` — Conector / Referencia
  - `"note"` — Nota

## 2. Node Data (`StudyNodeData`)

| Field | Type | Default | Constraints / Rules |
| :--- | :--- | :--- | :--- |
| `label` | `string` | Shape default label | Editable text (`0..500` chars) |
| `shape` | `StudyNodeShape` | Tool-specific | Must be valid `StudyNodeShape` |
| `backgroundColor` | `string` | Shape preset hex | Valid hex color (`#RRGGBB`) |
| `borderColor` | `string` | Shape preset hex | Valid hex color (`#RRGGBB`) |
| `borderWidth` | `number` | `2` | Integer `1..6` px |
| `textColor` | `string` | Shape preset hex | Valid hex color (`#RRGGBB`) |
| `fontSize` | `number` | `14` | Integer `11..28` px |
| `textAlign` | `"left" \| "center" \| "right"` | `"center"` | Horizontal text alignment |

## 3. Edge Data (`StudyEdgeData`)

| Field | Type | Default | Constraints / Rules |
| :--- | :--- | :--- | :--- |
| `label` | `string` | `""` | Optional link word / decision label (`0..120` chars) |
| `edgeType` | `"bezier" \| "step" \| "straight"` | Canvas default | Line path geometry |
| `lineStyle` | `"solid" \| "dashed"` | `"solid"` | Solid or dashed stroke |
| `arrowDirection` | `"none" \| "end" \| "both"` | `"end"` | Arrowhead configuration |
| `color` | `string` | `"#64748b"` | Valid hex color (`#RRGGBB`) |
| `strokeWidth` | `number` | `2` | Integer `1..6` px |

## 4. Canvas Settings (`CanvasSettings`) & Serialized Payload (`NodeDiagramData`)

Stored in `ProjectRecord.data` (Dexie `projects` table):

| Field | Type | Default | Constraints / Rules |
| :--- | :--- | :--- | :--- |
| `version` | `1` | `1` | Schema version of node diagram payload |
| `nodes` | `SerializedStudyNode[]` | `[]` | Array of `{ id, position: { x, y }, width, height, data: StudyNodeData }` |
| `edges` | `SerializedStudyEdge[]` | `[]` | Array of `{ id, source, target, sourceHandle?, targetHandle?, data: StudyEdgeData }` |
| `canvasSettings.showGrid` | `boolean` | `true` | Controls background grid visibility |
| `canvasSettings.snapToGrid` | `boolean` | `false` | Enables `16x16` grid snapping |
| `canvasSettings.defaultEdgeType` | `"bezier" \| "step" \| "straight"` | `"bezier"` (`concept-map`) / `"step"` (`flowchart`) | Applied to newly created edges |
