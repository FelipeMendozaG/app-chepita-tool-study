# Tasks: Diagramas de Ishikawa Personalizados y Diagramas de Proceso sobre el Motor de Nodos

**Input**: Design documents from `/specs/004-ishikawa-process-diagrams/`
**Prerequisites**: `plan.md`, `spec.md`, `research.md`, `data-model.md`, `contracts/ishikawa-process.md`, `quickstart.md`

**Tests**: No se solicitaron pruebas automatizadas en la especificación; la verificación se realiza mediante `npm run lint`, `npx tsc --noEmit`, `npm run build` y los escenarios de `quickstart.md`.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Puede ejecutarse en paralelo (archivos distintos, sin dependencias incompletas)
- **[Story]**: Historia de usuario a la que pertenece la tarea (`US1`, `US2`, `US3`)
- Todas las tareas incluyen rutas exactas de archivos bajo `src/`

---

## Phase 1: Setup & Foundational (Blocking Prerequisites)

**Purpose**: Extender los tipos de nodos, presets, serialización (`zIndex`, `type`, `initialized`) y habilitar `ishikawa` y `process` en `EditorShell`. (No requiere instalar librerías nuevas.)

- [X] T001 Extend `StudyNodeShape` (`ishikawa-head`, `ishikawa-tail`, `ishikawa-category`, `ishikawa-cause`, `ishikawa-subcause`, `subprocess`, `document`, `database`, `delay`, `manual-op`, `swimlane`), `StudyNodeData.headerColor`, `ISHIKAWA_PALETTE`, and `PROCESS_PALETTE` citing `data-model.md` (`StudyNodeShape`, `StudyNodeData.headerColor`) in `src/lib/node-engine/node-types.ts`
- [X] T002 [P] Update `createNodeFromShape`, `normalizeNodeDiagramData`, and `serializeNodeDiagramData` to preserve `SerializedStudyNode.type`, `SerializedStudyNode.zIndex`, and `NodeDiagramData.initialized` citing `data-model.md` (`NodeDiagramData.initialized`, `SerializedStudyNode.type`, `SerializedStudyNode.zIndex`) in `src/lib/node-engine/diagram-templates.ts`
- [X] T003 [P] Enable `NodeDiagramWorkspace` for `ishikawa` and `process` projects inside `EditorShell` in `src/components/editor/editor-shell.tsx`

**Checkpoint**: Tipos, serialización y enrutamiento de `EditorShell` listos.

---

## Phase 2: User Story 1 - Diagrama de Ishikawa Editable con Plantilla 6M, 4P y Categorías Dinámicas (Priority: P1) 🎯 MVP

**Goal**: Soportar las nuevas formas SVG de Ishikawa en `StudyNode`, generar plantillas `6M` y `4P` con espina horizontal, implementar `+ Agregar categoría` alternando arriba/abajo, autoinicializar proyectos nuevos de Ishikawa con 6M + `fitView`, y confirmar antes de reemplazar contenido existente.

**Independent Test**: Crear un proyecto `ishikawa`, verificar carga automática 6M, editar textos y espinas, agregar categorías alternadas arriba/abajo, cambiar a 4P con confirmación y deshacer con `Ctrl+Z`.

### Implementation for User Story 1

- [X] T004 [P] [US1] Create `createIshikawa6MTemplate`, `createIshikawa4PTemplate`, and `createNextIshikawaCategory` (alternating top/bottom connected to central spine) in `src/lib/node-engine/ishikawa-templates.ts`
- [X] T005 [P] [US1] Update `StudyNode` to render SVG shapes for `ishikawa-head` (arrow/head box with optional `headerColor`), `ishikawa-tail` (minimal movable spine anchor), `ishikawa-category` (accented box), `ishikawa-cause`, and `ishikawa-subcause` in `src/components/editor/node-engine/study-node.tsx`
- [X] T006 [US1] Update `NodePalettePanel` to display Ishikawa elements, `"Estructura 6M (Clásica)"`, `"Estructura 4P / Servicios"`, and `"+ Agregar categoría"` action button in `src/components/editor/node-engine/node-palette-panel.tsx`
- [X] T007 [US1] Update `NodeDiagramWorkspace` to auto-initialize empty/uninitialized `ishikawa` projects (`NodeDiagramData.initialized` in `data-model.md`) with `createIshikawa6MTemplate` + `fitView`, handle `+ Agregar categoría`, and confirm template replacement via `AlertDialog` when `nodes.length > 0` in `src/components/editor/node-engine/node-diagram-workspace.tsx`

**Checkpoint**: User Story 1 funcional para Ishikawa con auto-6M, 4P y categorías dinámicas.

---

## Phase 3: User Story 2 - Diagrama de Proceso con Simbología Especializada, Carriles (Swimlanes) y Flujo Base (Priority: P1)

**Goal**: Renderizar los 10 símbolos especializados de Proceso (incluyendo `subprocess`, `document`, `database`, `delay`, `manual-op`), crear `SwimlaneNode` (`zIndex: -1`) para mantener carriles detrás de los nodos, y agregar la plantilla `"Insertar flujo de proceso base (3 etapas)"`.

**Independent Test**: Abrir un proyecto `process`, insertar un carril `swimlane`, arrastrar actividades, documentos y bases de datos encima verificando que permanecen visibles, y probar la plantilla de 3 etapas.

### Implementation for User Story 2

- [X] T008 [P] [US2] Create `SwimlaneNode` (`'use client'`) registered as `swimlaneNode` with `<NodeResizer>`, `zIndex: -1`, double-click editable phase header (`headerColor`), and soft customizable body in `src/components/editor/node-engine/swimlane-node.tsx`
- [X] T009 [P] [US2] Extend `StudyNode` with crisp SVG geometry for `subprocess` (double vertical lines), `document` (wavy bottom), `database` (cylinder), `delay` (D-shape), and `manual-op` (inverted trapezoid) in `src/components/editor/node-engine/study-node.tsx`
- [X] T010 [P] [US2] Create `createBasicProcessTemplate` (3-stage Swimlanes at `zIndex: -1` + connected Start, Activity, Decision, Document, Database, End nodes) in `src/lib/node-engine/process-templates.ts`
- [X] T011 [US2] Update `NodePalettePanel` and `NodeDiagramWorkspace` to register `swimlaneNode`, render the `process` palette, and support `"Insertar flujo de proceso base (3 etapas)"` with confirmation when non-empty in `src/components/editor/node-engine/node-palette-panel.tsx` and `src/components/editor/node-engine/node-diagram-workspace.tsx`

**Checkpoint**: User Story 2 completa con simbología de procesos y carriles en capa de fondo.

---

## Phase 4: User Story 3 - Personalización Completa en el Inspector, Historial y Exportación Universal (Priority: P1)

**Goal**: Actualizar `NodeInspectorPanel` para soportar todas las nuevas formas y mostrar el selector de `headerColor` cuando se selecciona un `swimlane` o `ishikawa-head`, asegurando exportación limpia en PNG, JPG, JPEG, PDF y HTML.

**Independent Test**: Seleccionar un `swimlane` y un `ishikawa-head`, personalizar `headerColor`, fondo suave y borde en el Inspector, recargar para verificar persistencia y exportar en PNG/PDF/HTML.

### Implementation for User Story 3

- [X] T012 [US3] Update `NodeInspectorPanel` to list `ishikawa` / `process` shapes and display `StudyNodeData.headerColor` (`data-model.md`) picker when a `swimlane` or `ishikawa-head` is selected in `src/components/editor/node-engine/node-inspector-panel.tsx`
- [X] T013 [US3] Verify `ExportModal` captures `swimlaneNode` and all new SVG shapes cleanly inside `.react-flow__viewport` bounds in `src/components/editor/node-engine/node-diagram-workspace.tsx`

**Checkpoint**: User Story 3 completa; personalización y exportación listas.

---

## Phase 5: Polish & Cross-Cutting Concerns

**Purpose**: Verificación de calidad, tipado estricto, build de producción sin errores SSR y validación manual de `quickstart.md`.

- [X] T014 Run `npm run lint` and `npx tsc --noEmit` to verify zero ESLint or TypeScript errors
- [X] T015 Run `npm run build` to confirm clean Next.js production build with zero SSR issues
- [ ] T016 Execute end-to-end validation scenarios in `specs/004-ishikawa-process-diagrams/quickstart.md`

---

## Dependencies & Execution Order

- **Phase 1 (Setup & Foundational)**: `T001` primero; `T002` y `T003` en paralelo.
- **Phase 2 (US1 — Ishikawa)**: Depende de Phase 1 (`T004` y `T005` en paralelo → `T006` → `T007`).
- **Phase 3 (US2 — Process)**: Depende de Phase 1 (`T008`, `T009`, `T010` en paralelo → `T011`).
- **Phase 4 (US3 — Inspector & Export)**: Depende de `T007` y `T011` (`T012` → `T013`).
- **Phase 5 (Polish)**: Depende de Phases 2–4 (`T014` → `T015` → `T016`).
