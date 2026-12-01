# Data Model: Feature 2

**Feature**: `002-universal-export-engine` | **Date**: 2026-12-01

## 1. Export Format Catalog (`ExportFormatId`)

Closed union of the 5 supported export formats:
- `"png"` — extension `.png`, supports transparency (`true`), supports compression quality (`false`)
- `"jpg"` — extension `.jpg`, supports transparency (`false`), supports compression quality (`true`)
- `"jpeg"` — extension `.jpeg`, supports transparency (`false`), supports compression quality (`true`)
- `"pdf"` — extension `.pdf`, supports transparency (`false`), supports compression quality (`false`), supports PDF page options (`true`)
- `"html"` — extension `.html`, supports transparency (`true`), supports compression quality (`false`)

## 2. Export Options (`ExportOptions`)

| Field | Type | Default | Constraints / Rules |
| :--- | :--- | :--- | :--- |
| `format` | `ExportFormatId` | `"png"` | One of `"png" \| "jpg" \| "jpeg" \| "pdf" \| "html"` |
| `fileName` | `string` | Sanitized project title | Required non-empty after trim; invalid FS chars (`/\:*?"<>\|`) stripped/replaced |
| `scale` | `ExportScale` (`1 \| 2 \| 3`) | `2` | `1` (Estándar), `2` (Alta), `3` (Ultra) |
| `backgroundMode` | `"white" \| "transparent" \| "custom"` | `"white"` | `"transparent"` only allowed when `format` is `"png"` or `"html"`; auto-resets to `"white"` when switching to `jpg`, `jpeg`, or `pdf` |
| `customBackgroundColor` | `string` | `"#ffffff"` | Valid 6-digit hex color (`#RRGGBB`) |
| `jpegQuality` | `number` | `90` | Integer `60..100` (applies when `format` is `"jpg"` or `"jpeg"`) |
| `pdfPageSize` | `"fit" \| "a4" \| "letter"` | `"fit"` | `"Ajustar al diagrama"`, `"A4"`, `"Carta"` |
| `pdfOrientation` | `"auto" \| "landscape" \| "portrait"` | `"auto"` | `"Automática"`, `"Horizontal"`, `"Vertical"` |

## 3. Extensible Export Target (`ExportTarget`)

| Variant | Fields | Purpose |
| :--- | :--- | :--- |
| `"dom"` | `kind: "dom"`, `element: HTMLElement` | Captures any DOM/SVG/React Flow container |
| `"image-generator"` | `kind: "image-generator"`, `generateImage(opts): Promise<GeneratedImageResult>` | Allows canvas engines (e.g. Konva `stage.toDataURL`) to supply a high-res image directly |
