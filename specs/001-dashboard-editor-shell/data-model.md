# Data Model: Feature 1

**Feature**: `001-dashboard-editor-shell` | **Date**: 2026-12-01

## 1. Domain Types & Catalog

### `DiagramTypeId`
Closed union of the 6 supported diagram tool slugs used in URLs (`/editor/[type]/[id]`) and IndexedDB records:

- `"concept-map"` — **Mapa Conceptual**
- `"ishikawa"` — **Ishikawa**
- `"flowchart"` — **Diagrama de Flujo**
- `"process"` — **Diagrama de Proceso**
- `"canva"` — **Canva**
- `"bmc"` — **Modelo de Negocio (BMC)**

### `DiagramTypeMeta`
Static metadata dictionary keyed by `DiagramTypeId`:
- `id: DiagramTypeId`
- `label: string` (Spanish display name)
- `shortDescription: string` (Spanish description for New Project modal / empty state)
- `badgeClassName: string` (Tailwind color tokens for badge)
- `iconName: string` (maps to `lucide-react` icon)

## 2. IndexedDB Schema (`StudyChepitaDB` via Dexie.js)

Database name: `app-study-chepita-db`
Version: `1`

### Table: `projects`
Primary key & indexes: `&id, type, title, updatedAt, createdAt`

| Field | Type | Required | Constraints / Rules |
| :--- | :--- | :--- | :--- |
| `id` | `string` | Yes | UUID v4 (`crypto.randomUUID()`), unique primary key |
| `title` | `string` | Yes | Trimmed non-empty string (`1..120` chars) |
| `type` | `DiagramTypeId` | Yes | Must be one of the 6 `DiagramTypeId` values |
| `schemaVersion` | `number` | Yes | Integer (`1` for initial record format) |
| `data` | `Record<string, unknown>` | Yes | Serializable diagram payload (defaults to `{}` in Feature 1; populated by Features 3–6) |
| `createdAt` | `number` | Yes | Epoch milliseconds (`Date.now()`) |
| `updatedAt` | `number` | Yes | Epoch milliseconds (`Date.now()`), updated on every mutation |

*Note*: Future features (e.g., Prompts and Blob Images) will add `prompts` and `images` tables via `db.version(2)` without breaking existing `projects` records.

## 3. JSON Backup Envelope (`ProjectBackupV1`)

Used for "Exportar respaldo (.json)" and "Importar proyecto (.json)":

| Field | Type | Required | Validation Rule |
| :--- | :--- | :--- | :--- |
| `format` | `"app-study-chepita-backup"` | Yes | Exact magic string |
| `schemaVersion` | `1` | Yes | Must equal `1` |
| `exportedAt` | `string` | Yes | ISO-8601 timestamp |
| `project.title` | `string` | Yes | Non-empty after trim |
| `project.type` | `DiagramTypeId` | Yes | Valid member of `DIAGRAM_TYPE_IDS` |
| `project.data` | `Record<string, unknown>` | Yes | Plain JSON object (non-null, non-array) |
| `project.createdAt` | `number` | Optional | Finite number (defaults to `Date.now()` if omitted) |
| `project.updatedAt` | `number` | Optional | Finite number (defaults to `Date.now()` if omitted) |

## 4. State Transitions

### Auto-Save State (`SaveStatus`)
- `"saved"` (`"Guardado"`): Initial state after project load, or after debounced/flushed IndexedDB write succeeds.
- `"saving"` (`"Guardando..."`): Immediately when user edits inline title before debounce timer fires and while IndexedDB `update` is in flight.
- `"error"` (`"Error al guardar"`): If IndexedDB write throws (e.g., quota exceeded or storage unavailable).
