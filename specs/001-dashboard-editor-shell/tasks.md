# Tasks: Base de la Aplicación, Dashboard de Proyectos, Almacenamiento Local y Editor Shell Responsivo

**Input**: Design documents from `/specs/001-dashboard-editor-shell/`
**Prerequisites**: `plan.md` (required), `spec.md` (required), `research.md`, `data-model.md`, `contracts/local-storage-and-routes.md`, `quickstart.md`

**Tests**: No se solicitaron pruebas automatizadas en la especificación; la verificación se realiza mediante `npm run lint`, `npx tsc --noEmit`, `npm run build` y los escenarios de `quickstart.md`.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Puede ejecutarse en paralelo (archivos distintos, sin dependencias incompletas)
- **[Story]**: Historia de usuario a la que pertenece la tarea (`US1`, `US2`, `US3`)
- Todas las tareas incluyen rutas exactas de archivos bajo `src/`

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Instalar dependencias base (`dexie`, `dexie-react-hooks`, `lucide-react`, utilidades de `shadcn/ui` y primitivas Radix UI) y configurar los cimientos de estilos e idioma en español.

- [X] T001 Install `dexie`, `dexie-react-hooks`, `lucide-react`, `clsx`, `tailwind-merge`, `class-variance-authority`, `@radix-ui/react-dialog`, `@radix-ui/react-alert-dialog`, `@radix-ui/react-dropdown-menu`, and `@radix-ui/react-slot` in `package.json`
- [X] T002 [P] Create Tailwind class-merging utility `cn` in `src/lib/utils.ts`
- [X] T003 [P] Configure Spanish `lang="es"` and app metadata ("Chepita Study — Diagramas y Mapas Locales") in `src/app/layout.tsx`
- [X] T004 [P] Define clean `shadcn/ui` CSS design tokens and base styles in `src/app/globals.css`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Infraestructura compartida obligatoria antes de implementar cualquier historia de usuario (catálogo de tipos, base IndexedDB con Dexie.js, validación de respaldos `.json` y primitivas `shadcn/ui`).

**⚠️ CRITICAL**: Ninguna historia de usuario puede comenzar hasta completar esta fase.

- [X] T005 Define the 6-item `DiagramTypeId` union and `DiagramTypeMeta` catalog (labels in Spanish, badge colors, `lucide-react` icon mapping) citing `data-model.md` (`DiagramTypeId`, `DiagramTypeMeta`) in `src/lib/diagram-types.ts`
- [X] T006 Create client-only Dexie database `StudyChepitaDB` (`app-study-chepita-db`, version 1) and `ProjectRecord` interface citing `data-model.md` (`ProjectRecord.id`, `ProjectRecord.title`, `ProjectRecord.type`, `ProjectRecord.schemaVersion`, `ProjectRecord.data`, `ProjectRecord.createdAt`, `ProjectRecord.updatedAt`) in `src/lib/db/dexie-db.ts`
- [X] T007 [P] Implement `ProjectBackupV1` type guard and strict JSON import validator citing `data-model.md` (`ProjectBackupV1.format`, `ProjectBackupV1.schemaVersion`, `ProjectBackupV1.exportedAt`, `ProjectBackupV1.project`) in `src/lib/db/backup-schema.ts`
- [X] T008 Implement `projectsRepository` (`listProjects`, `getProjectById`, `createProject`, `renameProject`, `duplicateProject`, `deleteProject`, `exportProjectBackup`, `importProjectBackup`) per `contracts/local-storage-and-routes.md` in `src/lib/db/projects-repository.ts`
- [X] T009 [P] Create `shadcn/ui` `Button`, `Badge`, `Card`, and `Input` primitives in `src/components/ui/button.tsx`, `src/components/ui/badge.tsx`, `src/components/ui/card.tsx`, and `src/components/ui/input.tsx`
- [X] T010 [P] Create `shadcn/ui` `Dialog`, `AlertDialog`, `DropdownMenu`, and `Sheet` primitives in `src/components/ui/dialog.tsx`, `src/components/ui/alert-dialog.tsx`, `src/components/ui/dropdown-menu.tsx`, and `src/components/ui/sheet.tsx`

**Checkpoint**: Base de datos local, catálogo de diagramas y componentes `shadcn/ui` listos para las historias de usuario.

---

## Phase 3: User Story 1 - Navegación Principal y Creación de Proyectos (Priority: P1) 🎯 MVP

**Goal**: Permitir navegar entre "Mis Proyectos" (`/`), "Guía de Prompts" (`/prompts`) y crear nuevos proyectos desde el modal "Nuevo Proyecto" redirigiendo a `/editor/[type]/[id]`.

**Independent Test**: Abrir la barra superior, navegar a `/prompts` y volver a `/`, abrir "Nuevo Proyecto", validar que impide título vacío, crear un proyecto y confirmar redirección a `/editor/[type]/[id]`.

### Implementation for User Story 1

- [X] T011 [P] [US1] Create `MainNavbar` component with Spanish links ("Mis Proyectos", "Guía de Prompts") and highlighted "Nuevo Proyecto" button in `src/components/layout/main-navbar.tsx`
- [X] T012 [P] [US1] Create `/prompts` placeholder page in Spanish ready for Feature 7 (with `MainNavbar` and return link to `/`) in `src/app/prompts/page.tsx`
- [X] T013 [US1] Create client-only `NewProjectModal` component with Spanish title validation (`ProjectRecord.title` in `data-model.md`), 6-type selector (`DiagramTypeId` in `data-model.md`), `projectsRepository.createProject`, and redirect to `/editor/[type]/[id]` in `src/components/dashboard/new-project-modal.tsx`

**Checkpoint**: User Story 1 funcional e independiente (navegación principal, `/prompts` y creación de proyectos).

---

## Phase 4: User Story 2 - Dashboard de Proyectos, Búsqueda, Filtros y Gestión Local (Priority: P1)

**Goal**: Mostrar los proyectos locales en `/` con búsqueda por título, filtro por los 6 tipos de diagrama, estado vacío amigable, acciones por proyecto (Abrir, Renombrar, Duplicar, Eliminar con confirmación, Exportar `.json`) e importación validada (`.json`).

**Independent Test**: Visitar `/` sin proyectos para ver el estado vacío, crear múltiples proyectos, buscar y filtrar, renombrar, duplicar, exportar respaldo `.json`, eliminar con confirmación y reimportar el `.json` (verificando manejo de error con JSON inválido).

### Implementation for User Story 2

- [X] T014 [P] [US2] Create `EmptyState` component in Spanish with quick-create actions for new users and empty search/filter feedback in `src/components/dashboard/empty-state.tsx`
- [X] T015 [P] [US2] Create `RenameProjectDialog` component enforcing non-empty trimmed title (`ProjectRecord.title` in `data-model.md`) in `src/components/dashboard/rename-project-dialog.tsx`
- [X] T016 [P] [US2] Create `DeleteProjectDialog` confirmation component in Spanish in `src/components/dashboard/delete-project-dialog.tsx`
- [X] T017 [US2] Create `ProjectCard` component displaying title, tool badge (color + `lucide-react` icon), formatted last modified date, and actions menu (Abrir, Renombrar, Duplicar, Exportar respaldo `.json`, Eliminar) in `src/components/dashboard/project-card.tsx`
- [X] T018 [US2] Create `DashboardView` (`'use client'`) integrating `useLiveQuery` on `db.projects`, title search, 6-type filter, `EmptyState`, `NewProjectModal`, and validated `.json` file import (`importProjectBackup`) in `src/components/dashboard/dashboard-view.tsx`
- [X] T019 [US2] Create `DashboardClientLoader` (`'use client'`) loading `DashboardView` via `next/dynamic(..., { ssr: false })` and connect it in `src/components/dashboard/dashboard-client-loader.tsx` and `src/app/page.tsx`

**Checkpoint**: User Story 2 completa y verificable en `/` con persistencia offline tras recargar.

---

## Phase 5: User Story 3 - Cascarón Compartido del Editor Responsivo y Manejo de Errores (Priority: P1)

**Goal**: Proveer la ruta `/editor/[type]/[id]` con barra superior dedicada (volver, título editable con autoguardado debounced y estado "Guardado"/"Guardando...", deshacer/rehacer base, modal placeholder de "Exportar"), layout de 3 columnas en escritorio (`lg+`), lienzo completo con drawers inferiores en móvil/tablet (`< lg`) y pantalla de error para IDs inexistentes o tipos inválidos/discordantes.

**Independent Test**: Abrir `/editor/[type]/[id]` en escritorio (`>= 1024px`) y móvil (`375px`), editar el título en línea observando `"Guardando..."` → `"Guardado"`, abrir el modal "Exportar", desplegar drawers en móvil y probar un ID inexistente o `type` inválido.

### Implementation for User Story 3

- [X] T020 [P] [US3] Create `useDebouncedSave` hook (`450ms` debounce + immediate flush on `blur`/`Enter`) exposing `SaveStatus` (`"saved" | "saving" | "error"` in `data-model.md`) in `src/hooks/use-debounced-save.ts`
- [X] T021 [P] [US3] Create `ExportPlaceholderModal` component in Spanish for Feature 2 in `src/components/editor/export-placeholder-modal.tsx`
- [X] T022 [P] [US3] Create `EditorNotFound` error component ("Proyecto no encontrado o tipo inválido") with return button to `/` in `src/components/editor/editor-not-found.tsx`
- [X] T023 [US3] Create `EditorTopBar` component with back button, inline editable title, `"Guardado"` / `"Guardando..."` indicator, base Undo/Redo buttons, and "Exportar" trigger in `src/components/editor/editor-top-bar.tsx`
- [X] T024 [US3] Create `EditorShell` (`'use client'`) implementing 3-column desktop (`lg+`) layout, full-screen mobile/tablet (`< lg`) canvas with bottom floating bar + `Sheet` drawers, and `EditorShellProps` slots per `contracts/local-storage-and-routes.md` in `src/components/editor/editor-shell.tsx`
- [X] T025 [US3] Create `EditorClientLoader` (`'use client'`) loading `EditorShell` via `next/dynamic(..., { ssr: false })`, validating `type` and `id` against IndexedDB, and wire `src/app/editor/[type]/[id]/page.tsx` in `src/components/editor/editor-client-loader.tsx` and `src/app/editor/[type]/[id]/page.tsx`

**Checkpoint**: User Story 3 completa; todas las rutas y layouts responsivos operativos.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Validación final de calidad, tipado estricto, build de producción sin errores SSR y comprobación manual de `quickstart.md`.

- [X] T026 Run `npm run lint` and `npx tsc --noEmit` to verify zero ESLint or strict TypeScript errors across `src/`
- [X] T027 Run `npm run build` to confirm clean Next.js App Router production build with zero SSR/hydration issues on `next/dynamic({ ssr: false })` boundaries
- [ ] T028 Execute end-to-end validation scenarios in `specs/001-dashboard-editor-shell/quickstart.md`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: Sin dependencias — inicia de inmediato (`T001` primero, luego `T002`–`T004` en paralelo).
- **Foundational (Phase 2)**: Depende de Phase 1 — **BLOQUEA** todas las historias de usuario (`T005` → `T006` → `T008`; `T007`, `T009`, `T010` en paralelo).
- **User Story 1 (Phase 3)**: Depende de Phase 2.
- **User Story 2 (Phase 4)**: Depende de Phase 2 y reutiliza `MainNavbar` / `NewProjectModal` de US1.
- **User Story 3 (Phase 5)**: Depende de Phase 2 (puede desarrollarse en paralelo con US2 una vez completada Phase 2).
- **Polish (Phase 6)**: Depende de completar Phases 3, 4 y 5.

### Parallel Opportunities

- **Phase 1**: `T002`, `T003`, `T004` en paralelo tras `T001`.
- **Phase 2**: `T007`, `T009`, `T010` en paralelo mientras `T005` → `T006` → `T008` avanzan.
- **Phase 3 (US1)**: `T011` (`MainNavbar`) y `T012` (`/prompts`) en paralelo.
- **Phase 4 (US2)**: `T014` (`EmptyState`), `T015` (`RenameProjectDialog`) y `T016` (`DeleteProjectDialog`) en paralelo.
- **Phase 5 (US3)**: `T020` (`useDebouncedSave`), `T021` (`ExportPlaceholderModal`) y `T022` (`EditorNotFound`) en paralelo.

### Implementation Strategy (MVP First)

1. Completar **Phase 1 (Setup)** y **Phase 2 (Foundational)**.
2. Implementar **Phase 3 (US1)** para tener navegación, `/prompts` y creación de proyectos.
3. Implementar **Phase 4 (US2)** para completar el Dashboard local con búsqueda, filtros y respaldo `.json`.
4. Implementar **Phase 5 (US3)** para habilitar el cascarón responsivo del editor en `/editor/[type]/[id]`.
5. Cerrar con **Phase 6 (Polish)** ejecutando `lint`, `tsc`, `build` y `quickstart.md`.
