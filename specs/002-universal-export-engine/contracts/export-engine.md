# Interface Contracts: Universal Export Engine & Registry

**Feature**: `002-universal-export-engine` | **Date**: 2026-12-01

## 1. Export Registry Context (`src/components/editor/export-context.tsx`)

Provided inside `EditorShell` so any child canvas (including future Features 3–6) can register its exportable target without modifying `EditorTopBar` or `ExportModal`:

- `registerExportTarget(target: ExportTarget | null): void`
- `getExportTarget(): ExportTarget | null`
- `useRegisterExportTarget(target: ExportTarget | null): void` (registers on mount/update and cleans up on unmount)

## 2. Export Engine Service (`src/lib/export/export-engine.ts`)

Client-only service:
- `sanitizeFileName(raw: string): string` — Removes `/\:*?"<>|`, collapses whitespace/hyphens; returns `"diagrama"` if input sanitizes to empty for prefill.
- `generatePreviewDataUrl(target: ExportTarget, options: Pick<ExportOptions, "backgroundMode" | "customBackgroundColor" | "format">): Promise<string>` — Generates a lightweight `1x` preview data URL for the modal.
- `exportDiagram(target: ExportTarget, projectTitle: string, options: ExportOptions): Promise<{ downloadedFileName: string }>` — Executes format-specific export (`png`, `jpg`, `jpeg`, `pdf`, `html`) and triggers browser download via `Blob` + `URL.createObjectURL`.
