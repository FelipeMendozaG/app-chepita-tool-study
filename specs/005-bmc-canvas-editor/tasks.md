# Tasks: Editor de Business Model Canvas (BMC) Personalizable con Imágenes Locales

**Input**: Design documents from `/specs/005-bmc-canvas-editor/`
**Prerequisites**: `plan.md`, `spec.md`, `research.md`, `data-model.md`, `contracts/bmc-engine.md`, `quickstart.md`

**Tests**: No se solicitaron pruebas automatizadas en la especificación; la verificación se realiza mediante `npm run lint`, `npx tsc --noEmit`, `npm run build` y los escenarios de `quickstart.md`.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Puede ejecutarse en paralelo (archivos distintos, sin dependencias incompletas)
- **[Story]**: Historia de usuario a la que pertenece la tarea (`US1`, `US2`, `US3`)
- Todas las tareas incluyen rutas exactas de archivos bajo `src/`

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Instalar `@dnd-kit/core`, `@dnd-kit/sortable`, `@dnd-kit/utilities`, `zustand` y `zundo`.

- [X] T001 Install `@dnd-kit/core`, `@dnd-kit/sortable`, `@dnd-kit/utilities`, `zustand`, and `zundo` in `package.json`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Esquema Dexie v2 con tabla `assets`, servicio de imágenes locales, respaldo `.json` con assets, tipos BMC, plantillas iniciales y store `zustand` + `zundo`.

**⚠️ CRITICAL**: Ninguna historia de usuario puede comenzar hasta completar esta fase.

- [X] T002 Upgrade `StudyChepitaDB` to version 2 adding `assets` table (`&id, projectId, createdAt`) and `AssetRecord` citing `data-model.md` (`AssetRecord.id`, `AssetRecord.projectId`, `AssetRecord.name`, `AssetRecord.mimeType`, `AssetRecord.blob`, `AssetRecord.createdAt`) in `src/lib/db/dexie-db.ts`
- [X] T003 [P] Create `assetService` (`saveAsset` validating MIME and `<= 10MB`, `getAssetObjectUrl`, `getAssetDataUrl`, `listProjectAssets`, `deleteAsset`, `cloneProjectAssets`) per `contracts/bmc-engine.md` in `src/lib/db/asset-service.ts`
- [X] T004 [P] Define `BmcZoneKey`, `BmcItem`, `BmcZone`, `BmcDiagramData`, and 9-block Spanish catalog citing `data-model.md` (`BmcZoneKey`, `BmcItem.id`, `BmcItem.type`, `BmcItem.title`, `BmcItem.content`, `BmcItem.assetId`, `BmcItem.imageFit`, `BmcItem.imageRounded`, `BmcItem.bgColor`, `BmcItem.textColor`, `BmcItem.fontSize`, `BmcZone`, `BmcDiagramData`) in `src/lib/bmc/bmc-types.ts`
- [X] T005 Implement `createEmptyBmcData`, `createStudentStartupBmcData`, and `normalizeBmcData` in `src/lib/bmc/bmc-templates.ts`
- [X] T006 Extend `ProjectBackupV1` (`ProjectBackupV1.assets` in `data-model.md`) and `projectsRepository` (`exportProjectBackup`, `importProjectBackup`, `duplicateProject`, `deleteProject`) to preserve/clean project image assets in `src/lib/db/backup-schema.ts` and `src/lib/db/projects-repository.ts`
- [X] T007 Create `useBmcStore` (`zustand` + `temporal` from `zundo` with `limit: 50`) per `contracts/bmc-engine.md` in `src/store/use-bmc-store.ts`

**Checkpoint**: Persistencia de imágenes `Blob`, respaldos `.json` con assets, tipos BMC y store temporal listos.

---

## Phase 3: User Story 1 - Estructura Clásica de 9 Bloques, Cabecera y Edición de Elementos (Priority: P1) 🎯 MVP

**Goal**: Renderizar los 9 bloques estándar en español con cabecera editable, notas adhesivas, tarjetas destacadas, edición inline, drag & drop entre zonas y dentro de cada zona, atajos (`Ctrl+Z`/`Ctrl+Y`, `Delete`) y autoguardado debounced (`500ms`) conectado a `EditorShell`.

**Independent Test**: Crear un proyecto `bmc`, editar la cabecera, agregar notas y tarjetas, mover elementos entre zonas, usar `Ctrl+Z`/`Ctrl+Y` y recargar para verificar persistencia.

### Implementation for User Story 1

- [X] T008 [P] [US1] Create `BmcItemCard` (`'use client'`) rendering sortable sticky notes, highlighted cards (title + description), and local images (loading via `getAssetObjectUrl` with `URL.revokeObjectURL` cleanup) with inline double-click editing in `src/components/editor/bmc-engine/bmc-item-card.tsx`
- [X] T009 [P] [US1] Create `BmcZoneCard` (`'use client'`) as a droppable zone with `SortableContext`, customizable header/body/border/icon, optional guiding subtitle, and quick `"+"` add action in `src/components/editor/bmc-engine/bmc-zone-card.tsx`
- [X] T010 [US1] Create `BmcGrid` (`'use client'`) rendering the 10-column desktop grid (`lg:grid-cols-10`) and collapsible 1-column mobile/tablet cards (`< lg`) with editable BMC header in `src/components/editor/bmc-engine/bmc-grid.tsx`
- [X] T011 [US1] Create `BmcEngineWorkspace` (`'use client'`) managing `DndContext`, `500ms` debounced `updateProjectData`, `Ctrl+Z`/`Ctrl+Y`/`Cmd+Shift+Z`/`Delete` shortcuts, and Undo/Redo bridge in `src/components/editor/bmc-engine/bmc-engine-workspace.tsx`
- [X] T012 [US1] Update `EditorShell` to mount `BmcEngineWorkspace` when `project.type === "bmc"` in `src/components/editor/editor-shell.tsx`

**Checkpoint**: User Story 1 funcional con 9 bloques, drag & drop, Undo/Redo y autoguardado.

---

## Phase 4: User Story 2 - Imágenes Locales, Biblioteca del Proyecto, Plantillas e Inspector Contextual (Priority: P1)

**Goal**: Implementar la subida de imágenes locales, Biblioteca de imágenes del proyecto en el panel izquierdo, plantillas rápidas (`"BMC Vacío (Estándar)"` y `"Ejemplo Guía (Startup Estudiantil)"` con confirmación) e Inspector contextual (global, zona, tarjeta/nota, imagen).

**Independent Test**: Subir imagen local, reutilizarla y eliminarla desde la Biblioteca de imágenes, probar plantillas con confirmación y editar propiedades de zona, nota e imagen desde el Inspector.

### Implementation for User Story 2

- [X] T013 [P] [US2] Create `BmcPalettePanel` (`'use client'`) with buttons to add Sticky Note, Card, or upload local Image to the active zone, project Image Library (reuse/delete with reference cleanup), and quick templates in `src/components/editor/bmc-engine/bmc-palette-panel.tsx`
- [X] T014 [P] [US2] Create `BmcInspectorPanel` (`'use client'`) handling global BMC settings, selected zone (title, subtitle, headerColor, bgColor, borderColor, icon), selected note/card (content, colors, fontSize, move zone), and selected image (caption, `imageFit`, `imageRounded`, move zone, delete) in `src/components/editor/bmc-engine/bmc-inspector-panel.tsx`
- [X] T015 [US2] Wire `BmcPalettePanel`, `BmcInspectorPanel`, and `AlertDialog` confirmations (template replacement & asset deletion) inside `BmcEngineWorkspace` in `src/components/editor/bmc-engine/bmc-engine-workspace.tsx`

**Checkpoint**: User Story 2 completa con imágenes locales, biblioteca, plantillas e Inspector contextual.

---

## Phase 5: User Story 3 - Diseño Responsivo y Exportación Fiel en Grilla Clásica (Priority: P1)

**Goal**: Registrar un `ExportTarget` en `ExportRegistryContext` que capture siempre la grilla clásica horizontal de 10 columnas (`1400px`) con imágenes resueltas a base64 (`getAssetDataUrl`) y sin botones de edición ni bordes de selección, tanto desde escritorio como desde móvil.

**Independent Test**: Abrir un BMC en viewport móvil (`375px`), pulsar **Exportar** y verificar en la vista previa y descargas (PNG, JPG, JPEG, PDF, HTML) que se genera la grilla clásica horizontal de 9 bloques con las imágenes incrustadas.

### Implementation for User Story 3

- [X] T016 [US3] Create clean off-screen `1400px` classic 10-column `BmcExportRenderer` (with base64 `getAssetDataUrl` images and zero edit chrome) and register `image-generator` `ExportTarget` in `src/components/editor/bmc-engine/bmc-engine-workspace.tsx`

**Checkpoint**: User Story 3 completa; exportación fiel en los 5 formatos desde cualquier dispositivo.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Verificación de calidad, tipado estricto, build de producción sin errores SSR y validación manual de `quickstart.md`.

- [X] T017 Run `npm run lint` and `npx tsc --noEmit` to verify zero ESLint or TypeScript errors
- [X] T018 Run `npm run build` to confirm clean Next.js production build with zero SSR issues
- [ ] T019 Execute end-to-end validation scenarios in `specs/005-bmc-canvas-editor/quickstart.md`

---

## Dependencies & Execution Order

- **Phase 1 (Setup)**: `T001` primero.
- **Phase 2 (Foundational)**: Depende de `T001` (`T002` primero; `T003` y `T004` en paralelo → `T005`, `T006`, `T007`).
- **Phase 3 (US1)**: Depende de Phase 2 (`T008` y `T009` en paralelo → `T010` → `T011` → `T012`).
- **Phase 4 (US2)**: Depende de `T011` (`T013` y `T014` en paralelo → `T015`).
- **Phase 5 (US3)**: Depende de `T011` (`T016`).
- **Phase 6 (Polish)**: Depende de Phases 3–5 (`T017` → `T018` → `T019`).
