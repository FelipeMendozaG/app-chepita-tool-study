# Implementation Plan: Motor de Nodos Interactivo para Mapas Conceptuales y Diagramas de Flujo

**Branch**: `003-node-diagram-engine` | **Date**: 2026-12-01 | **Spec**: [spec.md](file:///e:/chepita-dev/app-study-chepita/specs/003-node-diagram-engine/spec.md)

**Input**: Feature specification from `/specs/003-node-diagram-engine/spec.md`

## Summary

Implementar el Motor de Nodos interactivo con `@xyflow/react` (React Flow v12) para proyectos de tipo **Mapa Conceptual (`concept-map`)** y **Diagrama de Flujo (`flowchart`)** dentro del `EditorShell` existente. Incluye paleta de elementos arrastrables y por clic/toque (con plantilla rápida de tema en Mapa Conceptual), lienzo con movimiento, redimensionado, selección múltiple, conexión en 4 lados, edición rápida con doble clic en nodos y conectores, zoom/cuadrícula/snap-to-grid/minimapa, historial Undo/Redo conectado a la barra superior (`Ctrl+Z`/`Ctrl+Y`/`Cmd+Shift+Z`) y atajos (`Ctrl+D`, `Supr`/`Backspace`), inspector contextual (lienzo, nodo, arista), autoguardado con debounce (`500ms`) en IndexedDB y exportación limpia encuadrada automáticamente en los 5 formatos de la Feature 2.

## Technical Context

**Language/Version**: TypeScript `^5` (`strict: true`), React `19.3.0`, Next.js `16.4.6` (App Router)  
**Primary Dependencies**: `@xyflow/react`, `html-to-image`, `dexie`, `lucide-react`, primitivas `shadcn/ui` existentes  
**Storage**: Browser IndexedDB via Dexie.js (`ProjectRecord.data` en `projects`)  
**Testing**: Verificación estática (`npm run lint`, `npx tsc --noEmit`, `npm run build`) + escenarios E2E de `quickstart.md`  
**Target Platform**: Navegadores modernos en escritorio (`>= 1024px`) y móvil (`375px+`)  
**Project Type**: Aplicación web 100% frontend (sin backend)  
**Performance Goals**: Edición fluida a 60 fps, snapshots de historial solo al finalizar gestos (drag/resize), autoguardado con debounce de `500ms`  
**Constraints**: `'use client'` + `next/dynamic({ ssr: false })`, interfaz 100% en español, atajos protegidos cuando el foco está en inputs  
**Scale/Scope**: 2 tipos de diagrama (`concept-map`, `flowchart`), 10 formas de nodo, historial de hasta 50 estados

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- **I. 100% Frontend Architecture (No Backend)**: PASS
- **II. Local-Only Browser Persistence (IndexedDB / Dexie.js)**: PASS — Persiste `NodeDiagramData` en `ProjectRecord.data`.
- **III. Mobile-First Responsive Workspace Layout**: PASS — Paleta en panel izquierdo / drawer móvil; Inspector en panel derecho / drawer móvil; minimapa oculto en `< lg`.
- **IV. Client-Only Browser API Boundaries**: PASS — Todo el motor `@xyflow/react` vive en `'use client'` dentro de `EditorClientLoader` (`ssr: false`).
- **V. Consistent Spanish UI (`shadcn/ui` & `lucide-react`)**: PASS — 100% en español.
- **VI. Debounced Auto-Save & Local Multi-Format Export**: PASS — Autoguardado `500ms` y exportación limpia en PNG, JPG, JPEG, PDF y HTML.

## Project Structure

### Documentation (this feature)

```text
specs/003-node-diagram-engine/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
└── contracts/
    └── node-engine.md
```

### Source Code (repository root)

```text
src/
├── lib/
│   ├── db/
│   │   └── projects-repository.ts                # Agrega updateProjectData()
│   └── node-engine/
│       ├── node-types.ts                         # StudyNodeShape, StudyNodeData, StudyEdgeData, NodeDiagramData, presets
│       └── diagram-templates.ts                  # Normalización inicial y plantilla "estructura inicial de tema"
├── hooks/
│   └── use-diagram-history.ts                    # Historial Undo/Redo (past/present/future)
└── components/editor/
    ├── editor-shell.tsx                          # Conecta NodeDiagramWorkspace para concept-map y flowchart + data auto-save
    └── node-engine/
        ├── study-node.tsx                        # Nodo personalizado (10 formas, SVG, NodeResizer, 4 handles, doble clic)
        ├── study-edge.tsx                        # Arista personalizada (bezier/step/straight, sólida/punteada, flechas, doble clic)
        ├── node-palette-panel.tsx                # Panel izquierdo arrastrable y por clic/toque
        ├── node-inspector-panel.tsx              # Inspector contextual (lienzo, nodo, arista)
        └── node-diagram-workspace.tsx            # ReactFlowProvider + lienzo + atajos + registro de exportación limpia
```

**Structure Decision**: Encapsular el motor de nodos bajo `src/lib/node-engine/` y `src/components/editor/node-engine/`, manteniendo `EditorShell` limpio para las futuras Features 4–6.

## Complexity Tracking

> Sin violaciones a la Constitución; no se requieren justificaciones adicionales.
