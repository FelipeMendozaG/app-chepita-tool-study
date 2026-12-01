# Interface Contracts: Local Storage, Routes & Editor Shell

**Feature**: `001-dashboard-editor-shell` | **Date**: 2026-12-01

## 1. Application Routes (App Router)

| Route | Purpose | Shell / Chrome |
| :--- | :--- | :--- |
| `/` | Dashboard de Proyectos ("Mis Proyectos") | Top Navigation Bar + Dashboard Grid/List |
| `/prompts` | Guía de Prompts (Placeholder para Feature 7) | Top Navigation Bar + Placeholder Card |
| `/editor/[type]/[id]` | Cascarón Compartido del Editor | Dedicated Editor Top Bar + 3-Panel (lg+) / Fullscreen + Drawers (<lg) |

### Route Validation Rules (`/editor/[type]/[id]`)
- `type` MUST be a valid `DiagramTypeId`.
- `id` MUST exist in IndexedDB `projects` table AND `project.type === type`.
- If `type` is invalid, `id` is not found, or `project.type !== type`: render the error state ("Proyecto no encontrado o tipo inválido") with a primary action button back to `/`.

## 2. Project Repository Contract (`src/lib/db/projects-repository.ts`)

Client-only async repository backed by Dexie `db.projects`:

- `listProjects(): Promise<ProjectRecord[]>` — Ordered by `updatedAt` descending.
- `getProjectById(id: string): Promise<ProjectRecord | undefined>`
- `createProject(input: { title: string; type: DiagramTypeId }): Promise<ProjectRecord>`
- `renameProject(id: string, title: string): Promise<ProjectRecord>`
- `duplicateProject(id: string): Promise<ProjectRecord>` — Appends `" (copia)"` to title, generates new UUID, copies `type` and `data`.
- `deleteProject(id: string): Promise<void>`
- `exportProjectBackup(id: string): Promise<ProjectBackupV1>`
- `importProjectBackup(rawJson: unknown): Promise<ProjectRecord>` — Validates `ProjectBackupV1`, generates a new UUID, and inserts into IndexedDB.

## 3. Editor Shell Extension Contract (for Features 2–6)

`EditorShell` accepts a `ProjectRecord` and exposes clean slots/props so future diagram engines plug in without rewriting layout chrome:
- `elementsPanel?: React.ReactNode` (defaults to Feature 1 placeholder listing tool-specific elements coming soon)
- `canvasArea?: React.ReactNode` (defaults to Feature 1 placeholder showing loaded diagram type badge and project title)
- `inspectorPanel?: React.ReactNode` (defaults to Feature 1 placeholder showing base project metadata)
- `onExportClick?: () => void` (defaults to opening the Feature 2 Export placeholder modal)
- `canUndo?: boolean`, `canRedo?: boolean`, `onUndo?: () => void`, `onRedo?: () => void` (default disabled in Feature 1)
