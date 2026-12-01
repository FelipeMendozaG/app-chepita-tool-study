# Interface Contracts: Node Diagram Engine & Persistence

**Feature**: `003-node-diagram-engine` | **Date**: 2026-12-01

## 1. Repository Extension (`src/lib/db/projects-repository.ts`)

- `updateProjectData(id: string, data: Record<string, unknown>): Promise<ProjectRecord>` — Persists `ProjectRecord.data` and updates `updatedAt`.

## 2. Node Engine Entry (`src/components/editor/node-engine/node-diagram-workspace.tsx`)

Rendered inside `EditorShell` when `project.type === "concept-map" || project.type === "flowchart"` (wrapped in `<ReactFlowProvider>`):
- Supplies `elementsPanel` (`NodePalettePanel`), `canvasArea` (`NodeDiagramCanvas`), and `inspectorPanel` (`NodeInspectorPanel`).
- Connects `canUndo`, `canRedo`, `onUndo`, `onRedo`, and debounced (`500ms`) `onDataChange` to `EditorShell` / `EditorTopBar`.
- Registers clean viewport `ExportTarget` in `ExportRegistryContext`.
