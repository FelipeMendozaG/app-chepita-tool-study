# Implementation Plan: Editor Libre tipo Canva para Láminas e Infografías

**Branch**: `006-canva-freeform-editor` | **Date**: 2026-12-01 | **Spec**: [spec.md](file:///e:/chepita-dev/app-study-chepita/specs/006-canva-freeform-editor/spec.md)
**Input**: Feature specification from `/specs/006-canva-freeform-editor/spec.md`

## Summary

Implementar el **Editor Libre tipo Canva (`canva`)** integrado en `EditorShell` mediante el patrón `NodeEngineBridge`, utilizando `konva` (`10.12.0`) y `react-konva` (`19.3.2`) para el lienzo interactivo 2D con mesa de trabajo (artboard) configurable y recortada (WYSIWYG), manipulación directa (mover, redimensionar, rotar, selección múltiple con `Shift+clic` y recuadro, guías centrales, edición inline de texto), gestión de estado e historial Undo/Redo (`zustand` + `zundo` con límite de 50 pasos), almacenamiento local de imágenes (`assetService` en Dexie.js), plantillas rápidas y exportación limpia por escala (`1x`, `2x`, `3x`) vía `ExportTarget` (`kind: "image-generator"`).

## Technical Context

**Language/Version**: TypeScript `5.x` (`strict: true`), Next.js `16.4.6` (App Router), React `19.3.0`  
**Primary Dependencies**: `konva` (`^10.12.0`), `react-konva` (`^19.3.2`), `zustand` (`^5.1.0`), `zundo` (`^2.3.0`), `dexie` (`^4.4.7`), `lucide-react` (`^1.84.0`), Tailwind CSS `4.3.3`  
**Storage**: IndexedDB vía Dexie.js (`projects` en `projectsRepository` y `assets` en `assetService`, reutilizando el esquema existente)  
**Testing**: Verificación estática (`npx tsc --noEmit`, `npm run lint`, `npm run build`) y pruebas funcionales end-to-end en navegador (desktop y móvil) según `quickstart.md`  
**Target Platform**: Navegadores modernos de escritorio y móviles/tablets (100% client-side SPA dentro de Next.js App Router)  
**Project Type**: Aplicación web frontend local-first (sin backend)  
**Performance Goals**: Renderizado fluido a 60 fps en lienzo con decenas de elementos; autoguardado debounced (~500 ms); exportación `1x`/`2x`/`3x` en < 2 s  
**Constraints**: Sin SSR para `konva`/`react-konva` (carga exclusiva bajo `EditorClientLoader` con `next/dynamic({ ssr: false })` y `'use client'`); UI 100% en español; compatibilidad táctil (two-finger pan/pinch + modo Mano)  
**Scale/Scope**: 1 nuevo motor de editor (`canva-engine`), 1 store Zustand/Zundo (`useCanvaStore`), 1 catálogo de plantillas (`canva-templates.ts`), 1 archivo de tipos (`src/types/canva.ts`), integración en `EditorShell`

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

1. **I. 100% Frontend Architecture**: PASS — Toda la lógica de lienzo, historial, imágenes y exportación corre en el navegador sin APIs de servidor ni bases de datos remotas.
2. **II. Local-Only Persistence (IndexedDB)**: PASS — El estado serializable (`CanvaDiagramData`) se guarda en `project.data` vía `onPersistData` (Dexie `projects`) y las imágenes subidas usan `assetService` (Dexie `assets`).
3. **III. Mobile-First Responsive Workspace**: PASS — Se integra mediante `NodeEngineBridge` en `EditorShell` (3 columnas en `lg+`, lienzo a pantalla completa + cajones `Sheet` en `< lg`) con soporte táctil (botón Mano + pellizco/arrastre de dos dedos).
4. **IV. Strict Client-Side Rendering Boundaries**: PASS — Todos los componentes del motor usan `'use client'` y se cargan únicamente dentro de `EditorShell` (ya importado con `next/dynamic(..., { ssr: false })` en `EditorClientLoader`).
5. **V. Spanish UI & Component Standards**: PASS — Toda la interfaz, preajustes, plantillas, propiedades y mensajes de confirmación/error están en español usando componentes `shadcn/ui` y `lucide-react`.
6. **VI. Auto-Save & Local Export**: PASS — Autoguardado debounced (~500 ms) conectado a `EditorTopBar` y exportación limpia en PNG, JPG, JPEG, PDF y HTML mediante `ExportRegistryProvider` (`kind: "image-generator"`).

## Project Structure

### Documentation (this feature)

```text
specs/006-canva-freeform-editor/
├── plan.md              # Este archivo
├── research.md          # Fase 0: decisiones técnicas y resolución de incógnitas
├── data-model.md        # Fase 1: esquema serializable, presets y plantillas
├── quickstart.md        # Fase 1: guía de validación end-to-end
├── contracts/           # Fase 1: contratos de integración interna
│   └── canva-editor-contract.md
└── tasks.md             # Fase 2 (/speckit-tasks - fuera de alcance de /speckit-plan)
```

### Source Code (repository root)

```text
src/
├── types/
│   └── canva.ts                                    # Tipos Artboard, CanvaElement, Presets, Templates
├── lib/
│   └── templates/
│       └── canva-templates.ts                      # 3 plantillas rápidas (Blanco, Infografía 3 bloques, Portada)
├── store/
│   └── use-canva-store.ts                          # Zustand + Zundo (limit: 50) + selección múltiple y acciones
└── components/
    └── editor/
        ├── editor-shell.tsx                        # Integrar project.type === "canva" con CanvaEngineWorkspace
        └── canva-engine/
            ├── canva-engine-workspace.tsx          # Orquestador: puente EditorShell, autoguardado, atajos, ExportTarget
            ├── canva-stage-canvas.tsx              # Konva Stage/Layer, zoom/pan, marquee, guías centrales, Transformer
            ├── canva-element-node.tsx              # Renderizador por tipo (text, shape, line, image) + inline text edit
            ├── canva-palette.tsx                   # Panel izquierdo: Textos, Formas, Imágenes/Galería, Plantillas
            └── canva-inspector.tsx                 # Panel derecho: Artboard / Propiedades / Capas
```

**Structure Decision**: Se sigue exactamente la misma convención modular de `src/components/editor/bmc-engine/` y `src/components/editor/node-engine/`, conectando `CanvaEngineWorkspace` a `EditorShell` mediante `NodeEngineBridge` (`onBridgeReady`), `onPersistData` y `useExportRegistry()`.

## Complexity Tracking

No hay violaciones a la Constitución; no se requieren excepciones.
