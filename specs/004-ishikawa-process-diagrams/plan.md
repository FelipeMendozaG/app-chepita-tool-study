# Implementation Plan: Diagramas de Ishikawa Personalizados y Diagramas de Proceso sobre el Motor de Nodos

**Branch**: `004-ishikawa-process-diagrams` | **Date**: 2026-12-01 | **Spec**: [spec.md](file:///e:/chepita-dev/app-study-chepita/specs/004-ishikawa-process-diagrams/spec.md)

**Input**: Feature specification from `/specs/004-ishikawa-process-diagrams/spec.md` + Technical Decisions

## Summary

Extender el Motor de Nodos existente (`@xyflow/react`, sin instalar librerías externas nuevas) para soportar **Ishikawa (`ishikawa`)** y **Diagrama de Proceso (`process`)** dentro de `EditorShell` (`EditorClientLoader` con `next/dynamic({ ssr: false })`). Incluye las nuevas formas SVG en `StudyNode`, el componente dedicado `SwimlaneNode` (`type: "swimlaneNode"`, `zIndex: -1`), paletas especializadas, plantillas `createIshikawa6MTemplate()`, `createIshikawa4PTemplate()`, `createNextIshikawaCategory()` y `createBasicProcessTemplate()` (con confirmación cuando ya hay contenido), autoinicialización 6M en proyectos nuevos de Ishikawa, soporte de `headerColor` en el Inspector para `swimlane` e `ishikawa-head`, y captura limpia en `ExportModal`.

## Technical Context

**Language/Version**: TypeScript `^5` (`strict: true`), React `19.3.0`, Next.js `16.4.6` (App Router)  
**Primary Dependencies**: `@xyflow/react`, `html-to-image`, `dexie`, `lucide-react`, primitivas `shadcn/ui` existentes (cero dependencias nuevas)  
**Storage**: Browser IndexedDB via Dexie.js (`ProjectRecord.data`)  
**Testing**: Verificación estática (`npm run lint`, `npx tsc --noEmit`, `npm run build`) + escenarios E2E de `quickstart.md`  
**Target Platform**: Escritorio (`>= 1024px`) y móvil/tablet (`375px+`)  
**Project Type**: Aplicación web 100% frontend (sin backend)  
**Performance Goals**: Renderizado fluido de hasta 30+ nodos en 6M/Swimlanes y exportación limpia sin solapamientos  
**Constraints**: `'use client'` + `next/dynamic({ ssr: false })`, 100% español  
**Scale/Scope**: 14 nuevas variantes de forma (`ishikawa-*`, `subprocess`, `document`, `database`, `delay`, `manual-op`, `swimlane`), 3 plantillas rápidas

## Constitution Check

- **I. 100% Frontend Architecture (No Backend)**: PASS
- **II. Local-Only Browser Persistence (IndexedDB / Dexie.js)**: PASS
- **III. Mobile-First Responsive Workspace Layout**: PASS
- **IV. Client-Only Browser API Boundaries**: PASS
- **V. Consistent Spanish UI (`shadcn/ui` & `lucide-react`)**: PASS
- **VI. Debounced Auto-Save & Local Multi-Format Export**: PASS

## Project Structure

### Source Code (repository root)

```text
src/
├── lib/node-engine/
│   ├── node-types.ts                         # Extiende StudyNodeShape, StudyNodeData.headerColor, paletas ishikawa/process
│   ├── diagram-templates.ts                  # Preserva type/zIndex/initialized, normalización
│   ├── ishikawa-templates.ts                 # createIshikawa6MTemplate, createIshikawa4PTemplate, createNextIshikawaCategory
│   └── process-templates.ts                  # createBasicProcessTemplate
└── components/editor/
    ├── editor-shell.tsx                      # Habilita NodeDiagramWorkspace para ishikawa y process
    └── node-engine/
        ├── study-node.tsx                    # Formas SVG: ishikawa-*, subprocess, document, database, delay, manual-op
        ├── swimlane-node.tsx                 # SwimlaneNode (zIndex: -1, NodeResizer, cabecera editable con doble clic)
        ├── node-palette-panel.tsx            # Paletas ishikawa/process, plantillas rápidas y "+ Agregar categoría"
        ├── node-inspector-panel.tsx          # Soporte nuevas formas y selector headerColor en swimlane / ishikawa-head
        └── node-diagram-workspace.tsx        # Registra swimlaneNode, auto-init 6M + fitView, confirmación AlertDialog
```

**Structure Decision**: Extender `src/lib/node-engine/` y `src/components/editor/node-engine/` manteniendo la compatibilidad con los proyectos `concept-map` y `flowchart` de la Feature 3.

## Complexity Tracking

> Sin violaciones a la Constitución.
