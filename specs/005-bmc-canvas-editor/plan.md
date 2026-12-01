# Implementation Plan: Editor de Business Model Canvas (BMC) Personalizable con Imágenes Locales

**Branch**: `005-bmc-canvas-editor` | **Date**: 2026-12-01 | **Spec**: [spec.md](file:///e:/chepita-dev/app-study-chepita/specs/005-bmc-canvas-editor/spec.md)

**Input**: Feature specification from `/specs/005-bmc-canvas-editor/spec.md` + Technical Decisions

## Summary

Implementar el editor completo de **Business Model Canvas (`bmc`)** 100% cliente sobre `EditorShell`. Incluye esquema Dexie v2 con tabla `assets` (`Blob`) y servicio `asset-service.ts`, store `zustand` + `zundo` (`temporal`, límite 50) para historial Undo/Redo, drag & drop accesible con `@dnd-kit/core` y `@dnd-kit/sortable` para mover/reordenar notas adhesivas, tarjetas e imágenes entre las 9 zonas estándar, grilla clásica de 10 columnas en escritorio (`lg:grid-cols-10`) y tarjetas colapsables en móvil (`< lg`), Inspector contextual, plantillas rápidas con confirmación, respaldo `.json` con imágenes y exportación fiel en grilla horizontal clásica de 9 bloques (PNG, JPG, JPEG, PDF, HTML).

## Technical Context

**Language/Version**: TypeScript `^5` (`strict: true`), React `19.3.0`, Next.js `16.4.6` (App Router)  
**Primary Dependencies**: `@dnd-kit/core`, `@dnd-kit/sortable`, `@dnd-kit/utilities`, `zustand`, `zundo`, `dexie`, `html-to-image`, `lucide-react`, `shadcn/ui`  
**Storage**: IndexedDB via Dexie.js v2 (`projects` + `assets` con `Blob`)  
**Testing**: Verificación estática (`npm run lint`, `npx tsc --noEmit`, `npm run build`) + escenarios E2E de `quickstart.md`  
**Target Platform**: Escritorio (`>= 1024px`, 10-col grid) y móvil/tablet (`375px+`, tarjetas apiladas/colapsables)  
**Project Type**: Aplicación web 100% frontend (sin backend)  
**Performance Goals**: Renderizado rápido con `ObjectURL` (con revocación en cleanup) y exportación `1400px` limpia con DataURLs base64  
**Constraints**: `'use client'` + `next/dynamic({ ssr: false })`, 100% español  
**Scale/Scope**: 9 zonas BMC, 3 tipos de elemento (`note`, `card`, `image`), imágenes locales `<= 10 MB`

## Constitution Check

- **I. 100% Frontend Architecture (No Backend)**: PASS
- **II. Local-Only Browser Persistence (IndexedDB / Dexie.js)**: PASS — Imágenes `Blob` en tabla `assets` de Dexie.js v2.
- **III. Mobile-First Responsive Workspace Layout**: PASS — 10-col grid en `lg+`, tarjetas colapsables en `< lg`, paneles en drawers.
- **IV. Client-Only Browser API Boundaries**: PASS — Cargado dentro de `EditorClientLoader` (`next/dynamic({ ssr: false })`).
- **V. Consistent Spanish UI (`shadcn/ui` & `lucide-react`)**: PASS — 100% en español.
- **VI. Debounced Auto-Save & Local Multi-Format Export**: PASS — Autoguardado `500ms` y exportación fiel en grilla clásica.

## Project Structure

### Source Code (repository root)

```text
src/
├── lib/
│   ├── db/
│   │   ├── dexie-db.ts                       # Dexie v2 con tabla assets (&id, projectId, createdAt)
│   │   ├── asset-service.ts                  # saveAsset, getAssetObjectUrl, getAssetDataUrl, listProjectAssets, deleteAsset
│   │   ├── backup-schema.ts                  # Soporte opcional de assets base64 en ProjectBackupV1
│   │   └── projects-repository.ts            # Export/import/duplicate/delete con limpieza de assets
│   └── bmc/
│       ├── bmc-types.ts                      # BmcZoneKey, BmcItem, BmcZone, BmcDiagramData
│       └── bmc-templates.ts                  # createEmptyBmcData, createStudentStartupBmcData, normalizeBmcData
├── store/
│   └── use-bmc-store.ts                      # Zustand + zundo temporal (limit: 50)
└── components/editor/
    ├── editor-shell.tsx                      # Habilita BmcEngineWorkspace cuando project.type === "bmc"
    └── bmc-engine/
        ├── bmc-engine-workspace.tsx          # DndContext, autoguardado, atajos, off-screen 1400px ExportTarget
        ├── bmc-grid.tsx                      # Grilla clásica 10 columnas (lg+) y acordeones (< lg)
        ├── bmc-zone-card.tsx                 # Zona droppable + SortableContext + "+" rápido
        ├── bmc-item-card.tsx                 # Nota / Tarjeta / Imagen con edición inline y cleanup ObjectURL
        ├── bmc-palette-panel.tsx             # Agregar elementos, Biblioteca de imágenes, plantillas rápidas
        └── bmc-inspector-panel.tsx           # Inspector contextual (global, zona, nota/tarjeta, imagen)
```

**Structure Decision**: Mantener el dominio BMC aislado en `src/lib/bmc/`, `src/store/` y `src/components/editor/bmc-engine/`, reutilizando `EditorShell` y `ExportRegistryProvider`.

## Complexity Tracking

> Sin violaciones a la Constitución.
