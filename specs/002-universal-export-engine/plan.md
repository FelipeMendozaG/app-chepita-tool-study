# Implementation Plan: Motor de Exportación Universal (PDF, PNG, JPG, JPEG y HTML Autocontenido)

**Branch**: `002-universal-export-engine` | **Date**: 2026-12-01 | **Spec**: [spec.md](file:///e:/chepita-dev/app-study-chepita/specs/002-universal-export-engine/spec.md)

**Input**: Feature specification from `/specs/002-universal-export-engine/spec.md`

## Summary

Implementar el Motor de Exportación Universal 100% cliente para `app-study-chepita`, reemplazando el modal placeholder de `EditorShell` por un Modal de Exportación completo y responsivo en español. Soporta **PNG**, **JPG**, **JPEG**, **PDF** (tamaños *Ajustar al diagrama*, *A4*, *Carta* y orientación) y **HTML5 autocontenido** (sin dependencias externas, con título, fecha, zoom e impresión). Incluye un contrato extensible (`ExportRegistryContext` + `ExportTarget`) para futuros motores (React Flow, BMC, Konva) y actualiza el lienzo placeholder con contenido de muestra enriquecido (nodos con colores + SVG) marcado como objetivo exportable.

## Technical Context

**Language/Version**: TypeScript `^5` (`strict: true`), React `19.3.0`, Next.js `16.4.6` (App Router)  
**Primary Dependencies**: `html-to-image`, `jspdf`, `lucide-react`, primitivas `shadcn/ui` existentes (`Dialog`, `Button`, `Input`, `Badge`)  
**Storage**: N/A (generación y descarga efímera en navegador vía `Blob` / `URL.createObjectURL`)  
**Testing**: Verificación estática (`npm run lint`, `npx tsc --noEmit`, `npm run build`) + escenarios E2E de `quickstart.md`  
**Target Platform**: Navegadores modernos en escritorio (`>= 1024px`) y móvil (`375px+`)  
**Project Type**: Aplicación web 100% frontend (sin backend)  
**Performance Goals**: Vista previa ligera (`1x`) rápida y exportación `1x`/`2x`/`3x` sin bloqueo permanente de UI  
**Constraints**: 100% client-only (`'use client'` dentro del límite `next/dynamic({ ssr: false })` de `EditorShell`), sin llamadas de red externas en archivos HTML exportados  
**Scale/Scope**: 5 formatos de exportación, contrato extensible para 6 tipos de diagrama

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- **I. 100% Frontend Architecture (No Backend)**: PASS — Cero rutas API, generación 100% en el navegador.
- **II. Local-Only Browser Persistence (IndexedDB / Dexie.js)**: PASS — No introduce almacenamiento remoto; consume `ProjectRecord` local.
- **III. Mobile-First Responsive Workspace Layout**: PASS — Modal de exportación responsivo en escritorio y móvil (`375px+`).
- **IV. Client-Only Browser API Boundaries**: PASS — Todo el motor (`html-to-image`, `jspdf`, `Blob`, `DOM`) vive en módulos `'use client'` dentro de `EditorClientLoader` (`next/dynamic({ ssr: false })`).
- **V. Consistent Spanish UI (`shadcn/ui` & `lucide-react`)**: PASS — Etiquetas, validaciones, tooltips y notificaciones toast en español con `shadcn/ui` + `lucide-react`.
- **VI. Debounced Auto-Save & Local Multi-Format Export**: PASS — Implementa directamente los 5 formatos locales obligatorios (PDF, PNG, JPG, JPEG y HTML autocontenido).

*Post-Design Re-check*: PASS — Sin violaciones ni complejidad innecesaria.

## Project Structure

### Documentation (this feature)

```text
specs/002-universal-export-engine/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
└── contracts/
    └── export-engine.md
```

### Source Code (repository root)

```text
src/
├── components/
│   ├── ui/
│   │   └── toast.tsx                         # Notificaciones toast ligeras en español
│   └── editor/
│       ├── export-context.tsx                # ExportRegistryContext + useRegisterExportTarget
│       ├── export-modal.tsx                  # Modal completo de exportación (reemplaza placeholder)
│       ├── sample-export-canvas.tsx          # Lienzo de muestra rico (título, nodos, SVG) exportable
│       └── editor-shell.tsx                  # Integración de ExportRegistryProvider, SampleExportCanvas y ExportModal
└── lib/
    └── export/
        ├── export-types.ts                   # ExportFormatId, ExportOptions, ExportTarget, catálogo
        ├── html-template.ts                  # Generador HTML5 autocontenido (zoom + impresión)
        └── export-engine.ts                  # Motor universal (PNG, JPG, JPEG, PDF, HTML + preview)
```

**Structure Decision**: Se extienden `src/components/editor/` y `src/lib/export/` manteniendo intacta la separación de responsabilidades establecida en la Feature 1.

## Complexity Tracking

> Sin violaciones a la Constitución; no se requieren justificaciones adicionales.
