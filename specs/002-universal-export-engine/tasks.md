# Tasks: Motor de Exportación Universal (PDF, PNG, JPG, JPEG y HTML Autocontenido)

**Input**: Design documents from `/specs/002-universal-export-engine/`
**Prerequisites**: `plan.md`, `spec.md`, `research.md`, `data-model.md`, `contracts/export-engine.md`, `quickstart.md`

**Tests**: No se solicitaron pruebas automatizadas en la especificación; la verificación se realiza mediante `npm run lint`, `npx tsc --noEmit`, `npm run build` y los escenarios de `quickstart.md`.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Puede ejecutarse en paralelo (archivos distintos, sin dependencias incompletas)
- **[Story]**: Historia de usuario a la que pertenece la tarea (`US1`, `US2`, `US3`)
- Todas las tareas incluyen rutas exactas de archivos bajo `src/`

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Instalar las dependencias cliente de exportación (`html-to-image` y `jspdf`) y preparar el sistema ligero de notificaciones toast en español.

- [X] T001 Install `html-to-image` and `jspdf` in `package.json`
- [X] T002 [P] Create lightweight Spanish toast notification primitive (`ToastContainer`, `showToast`) in `src/components/ui/toast.tsx`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Tipos, catálogo de formatos, sanitizador de nombres, plantilla HTML5 autocontenida y contexto extensible de registro de exportación antes de construir el modal y los lienzos.

**⚠️ CRITICAL**: Ninguna historia de usuario puede comenzar hasta completar esta fase.

- [X] T003 Define `ExportFormatId`, `ExportScale`, `ExportOptions`, `ExportTarget`, and `EXPORT_FORMAT_CATALOG` citing `data-model.md` (`ExportFormatId`, `ExportOptions.format`, `ExportOptions.scale`, `ExportOptions.backgroundMode`, `ExportOptions.customBackgroundColor`, `ExportOptions.jpegQuality`, `ExportOptions.pdfPageSize`, `ExportOptions.pdfOrientation`, `ExportTarget`) in `src/lib/export/export-types.ts`
- [X] T004 [P] Create `ExportRegistryProvider` and `useRegisterExportTarget` hook per `contracts/export-engine.md` in `src/components/editor/export-context.tsx`
- [X] T005 [P] Create `sanitizeFileName` helper (`ExportOptions.fileName` in `data-model.md`) and core raster/preview helpers (`generatePreviewDataUrl`) in `src/lib/export/export-engine.ts`

**Checkpoint**: Contrato extensible y utilidades base de exportación listos.

---

## Phase 3: User Story 1 - Exportación Rápida en Formatos de Imagen (PNG, JPG y JPEG) (Priority: P1) 🎯 MVP

**Goal**: Reemplazar el modal placeholder de "Exportar" con un Modal de Exportación responsivo que soporte vista previa ligera, nombre sanitizado con validación, escala `1x`/`2x`/`3x`, fondo (Blanco, Transparente solo PNG/HTML con cambio automático a Blanco, Color personalizado), calidad `60%–100%` en JPG/JPEG, estado `"Exportando..."` y toast de éxito/error.

**Independent Test**: Abrir el modal desde el editor, probar PNG con fondo transparente, cambiar a JPG verificando el cambio automático a Blanco y el deslizador 60%–100%, y descargar `.png`, `.jpg` y `.jpeg`.

### Implementation for User Story 1

- [X] T006 [US1] Implement `png`, `jpg`, and `jpeg` export pipelines (respecting `ExportOptions.scale`, `ExportOptions.backgroundMode`, `ExportOptions.customBackgroundColor`, and `ExportOptions.jpegQuality` in `data-model.md`) plus Blob download in `src/lib/export/export-engine.ts`
- [X] T007 [US1] Create responsive `ExportModal` (`'use client'`) with visual 5-format selector, editable sanitized filename with empty-name Spanish validation (`ExportOptions.fileName` in `data-model.md`), resolution selector (`1x`/`2x`/`3x`), background controls with automatic transparent-to-white reset, JPG/JPEG quality slider (`60..100`), lightweight live preview, `"Exportando..."` loading state, and toast feedback in `src/components/editor/export-modal.tsx`

**Checkpoint**: User Story 1 funcional para PNG, JPG y JPEG con vista previa y validaciones.

---

## Phase 4: User Story 2 - Exportación a Documento PDF y HTML Autocontenido (Priority: P1)

**Goal**: Completar el motor con exportación local a PDF (tamaño *Ajustar al diagrama*, *A4*, *Carta* y orientación *Automática*, *Horizontal*, *Vertical*) y archivo HTML5 100% autocontenido con título, fecha de exportación, zoom e impresión.

**Independent Test**: Exportar en PDF con los 3 tamaños de página y orientaciones, y abrir el `.html` descargado sin conexión para comprobar título, fecha, diagrama, zoom e impresión.

### Implementation for User Story 2

- [X] T008 [P] [US2] Create self-contained offline HTML5 template generator (embedding raster data URL, project title, export date, zoom controls, and print button) in `src/lib/export/html-template.ts`
- [X] T009 [US2] Extend `exportDiagram` in `src/lib/export/export-engine.ts` with `pdf` generation (`jspdf` honoring `ExportOptions.pdfPageSize` and `ExportOptions.pdfOrientation` in `data-model.md`) and `html` generation using `html-template.ts`
- [X] T010 [US2] Wire PDF page size/orientation controls (`"Ajustar al diagrama"`, `"A4"`, `"Carta"`, `"Automática"`, `"Horizontal"`, `"Vertical"`) and HTML transparency support in `src/components/editor/export-modal.tsx`

**Checkpoint**: Los 5 formatos (PNG, JPG, JPEG, PDF, HTML) completamente operativos.

---

## Phase 5: User Story 3 - Contrato Extensible para Motores Futuros y Lienzo de Muestra Exportable (Priority: P1)

**Goal**: Conectar `ExportRegistryProvider` y `ExportModal` dentro de `EditorShell`, y reemplazar el lienzo placeholder anterior por un lienzo de muestra visualmente rico (título, nodos con colores y SVG simple) registrado automáticamente como `ExportTarget`.

**Independent Test**: Abrir cualquier proyecto en `/editor/[type]/[id]`, confirmar que el lienzo de muestra enriquecido aparece y se captura en la vista previa del modal y en los 5 formatos descargados.

### Implementation for User Story 3

- [X] T011 [P] [US3] Create `SampleExportCanvas` (`'use client'`) rendering project title, colored sample nodes, and an inline SVG diagram registered via `useRegisterExportTarget` (`ExportTarget` in `data-model.md`) in `src/components/editor/sample-export-canvas.tsx`
- [X] T012 [US3] Update `EditorShell` to wrap workspace with `ExportRegistryProvider`, render `SampleExportCanvas` as default `canvasArea`, mount `ToastContainer`, and replace `ExportPlaceholderModal` with `ExportModal` in `src/components/editor/editor-shell.tsx`
- [X] T013 [US3] Remove obsolete `src/components/editor/export-placeholder-modal.tsx` after confirming zero remaining imports

**Checkpoint**: User Story 3 completa; cualquier motor futuro puede registrar su `ExportTarget` en `EditorShell`.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Verificación de calidad, tipado estricto, build de producción sin errores SSR y validación manual de los 5 formatos.

- [X] T014 Run `npm run lint` and `npx tsc --noEmit` to verify zero ESLint or TypeScript errors
- [X] T015 Run `npm run build` to confirm clean Next.js production build with zero SSR issues
- [ ] T016 Execute end-to-end validation scenarios in `specs/002-universal-export-engine/quickstart.md`

---

## Dependencies & Execution Order

- **Setup (Phase 1)**: `T001` y `T002` en paralelo.
- **Foundational (Phase 2)**: Depende de Phase 1 (`T003` primero; `T004` y `T005` en paralelo).
- **US1 (Phase 3)**: Depende de Phase 2 (`T006` → `T007`).
- **US2 (Phase 4)**: Depende de Phase 2 (`T008` en paralelo, luego `T009` → `T010`).
- **US3 (Phase 5)**: Depende de Phases 3 y 4 (`T011` en paralelo con `T010`, luego `T012` → `T013`).
- **Polish (Phase 6)**: Depende de Phases 3–5 (`T014` → `T015` → `T016`).
