# Tasks: Motor de Nodos Interactivo para Mapas Conceptuales y Diagramas de Flujo

**Input**: Design documents from `/specs/003-node-diagram-engine/`
**Prerequisites**: `plan.md`, `spec.md`, `research.md`, `data-model.md`, `contracts/node-engine.md`, `quickstart.md`

**Tests**: No se solicitaron pruebas automatizadas en la especificación; la verificación se realiza mediante `npm run lint`, `npx tsc --noEmit`, `npm run build` y los escenarios de `quickstart.md`.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Puede ejecutarse en paralelo (archivos distintos, sin dependencias incompletas)
- **[Story]**: Historia de usuario a la que pertenece la tarea (`US1`, `US2`, `US3`)
- Todas las tareas incluyen rutas exactas de archivos bajo `src/`

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Instalar `@xyflow/react` y extender la capa de persistencia local para guardar datos de diagramas.

- [X] T001 Install `@xyflow/react` in `package.json`
- [X] T002 [P] Add `updateProjectData(id, data)` method per `contracts/node-engine.md` in `src/lib/db/projects-repository.ts`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Tipos de nodos/aristas, presets de formas, plantillas iniciales e historial Undo/Redo antes de construir la UI interactiva.

**⚠️ CRITICAL**: Ninguna historia de usuario puede comenzar hasta completar esta fase.

- [X] T003 Define `StudyNodeShape`, `StudyNodeData`, `StudyEdgeData`, `CanvasSettings`, `NodeDiagramData`, and shape presets citing `data-model.md` (`StudyNodeShape`, `StudyNodeData.label`, `StudyNodeData.shape`, `StudyNodeData.backgroundColor`, `StudyNodeData.borderColor`, `StudyNodeData.borderWidth`, `StudyNodeData.textColor`, `StudyNodeData.fontSize`, `StudyNodeData.textAlign`, `StudyEdgeData.label`, `StudyEdgeData.edgeType`, `StudyEdgeData.lineStyle`, `StudyEdgeData.arrowDirection`, `StudyEdgeData.color`, `StudyEdgeData.strokeWidth`, `NodeDiagramData.version`, `NodeDiagramData.nodes`, `NodeDiagramData.edges`, `CanvasSettings.showGrid`, `CanvasSettings.snapToGrid`, `CanvasSettings.defaultEdgeType`) in `src/lib/node-engine/node-types.ts`
- [X] T004 [P] Implement `normalizeNodeDiagramData`, `createNodeFromShape`, and `createConceptMapTopicTemplate` (1 central node + 3 connected branches) in `src/lib/node-engine/diagram-templates.ts`
- [X] T005 [P] Create `useDiagramHistory` hook (`past`, `present`, `future`, `undo`, `redo`, `pushSnapshot`, `canUndo`, `canRedo`) in `src/hooks/use-diagram-history.ts`

**Checkpoint**: Modelo de datos, plantillas y motor de historial listos.

---

## Phase 3: User Story 1 - Creación, Conexión y Edición en el Lienzo con Autoguardado e Historial (Priority: P1) 🎯 MVP

**Goal**: Reemplazar el lienzo placeholder en `concept-map` y `flowchart` por el Motor de Nodos interactivo con paleta arrastrable/clicable, 4 handles por nodo, redimensionado, doble clic en nodos/aristas, atajos (`Ctrl+Z`, `Ctrl+Y`, `Cmd+Shift+Z`, `Ctrl+D`, `Supr`/`Backspace`), zoom/cuadrícula/minimapa y autoguardado debounced (~500ms).

**Independent Test**: Abrir un proyecto `concept-map` y uno `flowchart`, insertar nodos por drag & drop y clic, insertar plantilla rápida, conectar nodos, editar con doble clic, usar Undo/Redo y recargar para verificar persistencia.

### Implementation for User Story 1

- [X] T006 [P] [US1] Create `StudyNode` (`'use client'`) supporting all 10 `StudyNodeShape` variants (with crisp SVG geometry for decision diamond, I/O parallelogram, circle connector, stadium, pill), `<NodeResizer>`, 4-side `<Handle>`s, and inline double-click `<textarea>` editing in `src/components/editor/node-engine/study-node.tsx`
- [X] T007 [P] [US1] Create `StudyEdge` (`'use client'`) supporting `bezier`, `step`, `straight` paths, `solid`/`dashed` stroke, `none`/`end`/`both` arrowheads, and inline double-click `<input>` label editing via `<EdgeLabelRenderer>` in `src/components/editor/node-engine/study-edge.tsx`
- [X] T008 [P] [US1] Create `NodePalettePanel` (`'use client'`) with draggable and click/tap-to-insert items for `concept-map` (including "Insertar estructura inicial de tema") and `flowchart` in `src/components/editor/node-engine/node-palette-panel.tsx`
- [X] T009 [US1] Create `NodeDiagramWorkspace` (`'use client'`) with `<ReactFlowProvider>`, drag & drop + center-click insertion, multi-select, `Ctrl+D` duplicate, `Delete`/`Backspace`, `Ctrl+Z`/`Ctrl+Y`/`Cmd+Shift+Z` history, `<Controls>`, `<Background>`, `<MiniMap>` (desktop `lg+`), and `500ms` debounced data persistence in `src/components/editor/node-engine/node-diagram-workspace.tsx`
- [X] T010 [US1] Update `EditorShell` to support `concept-map` and `flowchart` projects via `NodeDiagramWorkspace`, wiring top-bar Undo/Redo and unified `"Guardando..."` / `"Guardado"` status in `src/components/editor/editor-shell.tsx`

**Checkpoint**: User Story 1 funcional con persistencia local e historial completo.

---

## Phase 4: User Story 2 - Inspector de Propiedades Contextual (Lienzo, Nodo y Conexión) (Priority: P1)

**Goal**: Implementar el panel derecho (y drawer móvil) contextual que edite configuración del lienzo sin selección, estilo/forma/texto de nodo seleccionado, y etiqueta/trazo/punteado/flecha/color/grosor de arista seleccionada.

**Independent Test**: Probar el Inspector sin selección, con 1 nodo seleccionado y con 1 arista seleccionada, confirmando reflejo inmediato en el lienzo, registro en historial y autoguardado.

### Implementation for User Story 2

- [X] T011 [US2] Create `NodeInspectorPanel` (`'use client'`) handling canvas settings (`CanvasSettings.showGrid`, `CanvasSettings.snapToGrid`, `CanvasSettings.defaultEdgeType` in `data-model.md`), single-node properties (`StudyNodeData.*` in `data-model.md`), single-edge properties (`StudyEdgeData.*` in `data-model.md`), and multi-selection summary actions in `src/components/editor/node-engine/node-inspector-panel.tsx`
- [X] T012 [US2] Wire `NodeInspectorPanel` into `NodeDiagramWorkspace` so all Inspector edits update React Flow state, push undo history snapshots, and trigger debounced auto-save in `src/components/editor/node-engine/node-diagram-workspace.tsx`

**Checkpoint**: User Story 2 completa con edición visual completa en escritorio y móvil.

---

## Phase 5: User Story 3 - Exportación Limpia Encuadrada Automáticamente (Priority: P1)

**Goal**: Registrar el motor de nodos en `ExportRegistryContext` (Feature 2) para exportar PNG, JPG, JPEG, PDF y HTML encuadrados alrededor de todos los nodos sin controles de zoom, minimapa, handles ni selecciones activas, y mostrar aviso en español si hay 0 nodos.

**Independent Test**: Seleccionar un nodo en el lienzo, abrir el Modal de Exportación, confirmar que la vista previa y los 5 formatos salen encuadrados sin UI de edición, y probar exportar con 0 nodos para verificar el aviso en español.

### Implementation for User Story 3

- [X] T013 [US3] Register `image-generator` `ExportTarget` in `NodeDiagramWorkspace` using `getNodesBounds` + `toPng` on `.react-flow__viewport` (excluding handles, resizers, and selection outlines, and throwing a Spanish notice when `nodes.length === 0`) in `src/components/editor/node-engine/node-diagram-workspace.tsx`

**Checkpoint**: User Story 3 completa; exportación limpia integrada con Feature 2.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Verificación de calidad, tipado estricto, build de producción sin errores SSR y validación manual de `quickstart.md`.

- [X] T014 Run `npm run lint` and `npx tsc --noEmit` to verify zero ESLint or TypeScript errors
- [X] T015 Run `npm run build` to confirm clean Next.js production build with zero SSR issues
- [X] T016 Execute end-to-end validation scenarios in `specs/003-node-diagram-engine/quickstart.md`

---

## Dependencies & Execution Order

- **Setup (Phase 1)**: `T001` y `T002` en paralelo.
- **Foundational (Phase 2)**: Depende de Phase 1 (`T003` primero; `T004` y `T005` en paralelo).
- **US1 (Phase 3)**: Depende de Phase 2 (`T006`, `T007`, `T008` en paralelo → `T009` → `T010`).
- **US2 (Phase 4)**: Depende de `T009` (`T011` → `T012`).
- **US3 (Phase 5)**: Depende de `T009` (`T013`).
- **Polish (Phase 6)**: Depende de Phases 3–5 (`T014` → `T015` → `T016`).
