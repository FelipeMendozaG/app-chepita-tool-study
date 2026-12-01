# Data Model: Feature 5

**Feature**: `005-bmc-canvas-editor` | **Date**: 2026-12-01

## 1. IndexedDB Schema v2 (`StudyChepitaDB` in `src/lib/db/dexie-db.ts`)

### Table: `assets`
Primary key & indexes: `&id, projectId, createdAt`

| Field | Type | Required | Constraints / Rules |
| :--- | :--- | :--- | :--- |
| `id` | `string` | Yes | UUID v4 (`crypto.randomUUID()`) |
| `projectId` | `string` | Yes | Foreign key to `projects.id` |
| `name` | `string` | Yes | Original filename (`1..160` chars) |
| `mimeType` | `string` | Yes | Allowed: `image/png`, `image/jpeg`, `image/webp`, `image/gif` |
| `blob` | `Blob` | Yes | Binary image data (`<= 10 MB`) |
| `createdAt` | `number` | Yes | Epoch ms |

## 2. BMC Domain Types (`src/lib/bmc/bmc-types.ts`)

### `BmcZoneKey`
`"key_partners" | "key_activities" | "key_resources" | "value_propositions" | "customer_relationships" | "channels" | "customer_segments" | "cost_structure" | "revenue_streams"`

### `BmcItem`
| Field | Type | Default | Constraints / Rules |
| :--- | :--- | :--- | :--- |
| `id` | `string` | UUID v4 | Unique within zone |
| `type` | `"note" \| "card" \| "image"` | `"note"` | Element kind |
| `title` | `string` (optional) | `""` | Short heading (used in `card`) |
| `content` | `string` | `""` | Body text or image caption |
| `assetId` | `string` (optional) | `undefined` | References `assets.id` when `type === "image"` |
| `imageFit` | `"cover" \| "contain"` (optional) | `"contain"` | Image object-fit mode |
| `imageRounded` | `boolean` (optional) | `true` | Rounded corners on image |
| `bgColor` | `string` | `"#fef9c3"` | Hex color |
| `textColor` | `string` | `"#0f172a"` | Hex color |
| `fontSize` | `"sm" \| "base" \| "lg"` | `"sm"` | Text size token |

### `BmcZone` & `BmcDiagramData`
- `BmcZone`: `{ key: BmcZoneKey, title: string, subtitle: string, headerColor: string, bgColor: string, borderColor: string, iconName?: string, items: BmcItem[] }`
- `BmcDiagramData`: `{ version: 1, header: { show: boolean, title: string, author: string, date: string }, showSubtitles: boolean, borderStyle: "solid" | "dashed", themePreset: string, zones: Record<BmcZoneKey, BmcZone> }`

## 3. JSON Backup Extension (`ProjectBackupV1` in `src/lib/db/backup-schema.ts`)
Optional `assets?: Array<{ id: string; name: string; mimeType: string; dataUrl: string }>` field so `.json` project backups preserve BMC images across export/import.
