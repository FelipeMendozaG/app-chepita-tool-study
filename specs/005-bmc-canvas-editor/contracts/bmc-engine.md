# Interface Contracts: BMC Engine, Asset Service & Backups

**Feature**: `005-bmc-canvas-editor` | **Date**: 2026-12-01

## 1. Asset Service (`src/lib/db/asset-service.ts`)
- `saveAsset(projectId: string, file: File): Promise<AssetRecord>` — Validates MIME (`png/jpg/jpeg/webp/gif`) and size (`<= 10MB`), persists `Blob` in `db.assets`.
- `getAssetObjectUrl(assetId: string): Promise<string | null>`
- `getAssetDataUrl(assetId: string): Promise<string | null>`
- `listProjectAssets(projectId: string): Promise<AssetRecord[]>`
- `deleteAsset(assetId: string): Promise<void>`
- `cloneProjectAssets(sourceProjectId: string, targetProjectId: string): Promise<Record<string, string>>`

## 2. BMC Zustand + Zundo Store (`src/store/use-bmc-store.ts`)
- `data: BmcDiagramData` (tracked by `temporal` middleware, limit 50)
- `selectedZoneKey: BmcZoneKey`, `selectedItemId: string | null`
- Actions: `loadBmc`, `updateHeader`, `updateSettings`, `updateZone`, `addItem`, `updateItem`, `deleteItem`, `moveItem`, `removeAssetReferences`, `applyTemplate`, `resetStore`

## 3. EditorShell Integration (`src/components/editor/editor-shell.tsx`)
When `project.type === "bmc"`, mounts `BmcEngineWorkspace` inside `ExportRegistryProvider` and connects `canUndo`, `canRedo`, `onUndo`, `onRedo`, and `500ms` debounced `updateProjectData`.
