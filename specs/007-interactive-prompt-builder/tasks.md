# Tasks: Constructor y Guía Interactiva de Prompts

**Input**: Design documents from `/specs/007-interactive-prompt-builder/`  
**Prerequisites**: `plan.md`, `spec.md`, `research.md`, `data-model.md`, `contracts/prompt-builder-contract.md`, `quickstart.md`

**Tests**: Verificación estática (`npx tsc --noEmit`, `npm run lint`, `npm run build`) y escenarios end-to-end de `quickstart.md`.

**Organization**: Agrupadas por historia de usuario en orden de prioridad (`US1` [P1] → `US2` [P1] → `US3` [P2]).

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Puede ejecutarse en paralelo (archivos distintos, sin dependencias incompletas)
- **[Story]**: Historia de usuario asociada (`[US1]`, `[US2]`, `[US3]`)

---

## Phase 1: Setup & Types

**Purpose**: Definición de tipos, constantes educativas y esquema de base de datos local.

- [ ] T001 Crear tipos (`PromptBlockKey`, `PromptCategory`, `PromptStyleMode`, `PromptBlocks`, `PromptTemplate`, `SavedPromptRecord`) y metadatos educativos (`PROMPT_BLOCK_GUIDES`, `PROMPT_CATEGORIES`, `TONE_QUICK_OPTIONS`, `FORMAT_QUICK_OPTIONS`) en `src/types/prompt.ts` siguiendo `data-model.md` (`PromptBlocks`, `SavedPromptRecord.title`, `SavedPromptRecord.description`, `SavedPromptRecord.category`)
- [ ] T002 [P] Añadir `version(3)` con tabla `prompts: "&id, category, updatedAt, createdAt"` y tipo `SavedPromptRecord` en `src/lib/db/dexie-db.ts`

---

## Phase 2: Foundational (Core Engine & Persistence)

**Purpose**: Motor puro de ensamblado/evaluación/exportación y servicio CRUD en IndexedDB.

- [ ] T003 Implementar `assemblePrompt`, `evaluatePromptQuality` y `exportPromptFile` en `src/lib/promptEngine.ts` siguiendo `contracts/prompt-builder-contract.md` y las reglas de `data-model.md` (`PromptBlocks`)
- [ ] T004 [P] Implementar servicio CRUD `promptService` (`listSavedPrompts`, `savePrompt`, `updatePrompt`, `duplicatePrompt`, `deletePrompt`) en `src/lib/promptService.ts` aplicando las reglas de validación de `data-model.md` (`SavedPromptRecord.title`, `SavedPromptRecord.description`, `SavedPromptRecord.category`)

**Checkpoint**: Motor puro y persistencia local listos para las historias de usuario.

---

## Phase 3: User Story 1 - Construir un prompt paso a paso con guía educativa y vista previa en vivo (Priority: P1) 🎯 MVP

**Goal**: Permitir armar prompts con los 7 bloques estándar, guías educativas colapsables, chips de sugerencias, vista previa ensamblada en vivo, medidor de calidad y acciones de copiar/exportar/limpiar.

**Independent Test**: Abrir `/prompts`, llenar bloques con guías/chips, comprobar ensamblado sin bloques vacíos, medidor `Básico`/`Bueno`/`Óptimo`, copia al portapapeles y exportación `.txt`/`.md`.

### Implementation for User Story 1

- [ ] T005 [P] [US1] Crear `PromptBlockField` (`'use client'`) con tarjeta por bloque, guía colapsable ("¿Para qué sirve?", "Buen ejemplo vs. Mal ejemplo"), chips de inserción rápida, selectores rápidos para Tono/Formato y `textarea` en `src/components/prompt-builder/PromptBlockField.tsx`
- [ ] T006 [P] [US1] Crear `PromptPreviewPanel` (`'use client'`) con vista previa en vivo (resaltando marcadores `[...]`), selector `Markdown` / `Plano`, medidor visual de calidad (`Básico` / `Bueno` / `Óptimo`) con sugerencias, contador de palabras/caracteres y botones Copiar, Guardar, Exportar `.txt`/`.md` y Limpiar en `src/components/prompt-builder/PromptPreviewPanel.tsx`
- [ ] T007 [US1] Crear `PromptBuilderWorkspace` (`'use client'`) integrando el formulario de 7 bloques y `PromptPreviewPanel` con estado reactivo del borrador y confirmación de limpieza en `src/components/prompt-builder/PromptBuilderWorkspace.tsx`
- [ ] T008 [US1] Reemplazar el placeholder en `src/app/prompts/page.tsx` manteniendo `MainNavbar` y renderizando `PromptBuilderWorkspace`

**Checkpoint**: User Story 1 operativa e independientemente verificable como MVP en `/prompts`.

---

## Phase 4: User Story 2 - Usar la biblioteca de plantillas recomendadas y gestionar prompts guardados (Priority: P1)

**Goal**: Proveer al menos 6 plantillas académicas recomendadas inmutables y gestión completa de "Mis Prompts Guardados" en IndexedDB (buscar, filtrar, cargar/editar, actualizar o guardar como copia, duplicar y eliminar con confirmación).

**Independent Test**: Cargar plantilla recomendada, personalizar y guardar en IndexedDB, recargar, buscar/filtrar, editar eligiendo actualizar o guardar como nuevo, duplicar y eliminar con confirmación.

### Implementation for User Story 2

- [ ] T009 [P] [US2] Crear catálogo inmutable `PROMPT_TEMPLATES` con 7 plantillas académicas y de agentes IA en español con marcadores `[...]` en `src/lib/templates/promptTemplates.ts`
- [ ] T010 [P] [US2] Crear `SavePromptDialog` (`'use client'`) con validación de `SavedPromptRecord.title` (`data-model.md`), selector de `SavedPromptRecord.category` y opción "Actualizar prompt actual" vs. "Guardar como nuevo" cuando se edita un prompt guardado en `src/components/prompt-builder/SavePromptDialog.tsx`
- [ ] T011 [US2] Crear `PromptLibrary` (`'use client'`) con pestañas "Plantillas Guía" y "Mis Prompts", buscador por texto, filtro por categoría, carga con confirmación si hay borrador sin guardar, duplicar y eliminar con diálogo de confirmación en `src/components/prompt-builder/PromptLibrary.tsx`
- [ ] T012 [US2] Conectar `PromptLibrary` y `SavePromptDialog` en `src/components/prompt-builder/PromptBuilderWorkspace.tsx`

**Checkpoint**: User Stories 1 y 2 completas e independientemente verificables.

---

## Phase 5: User Story 3 - Experiencia fluida en escritorio, tablet y móvil (Priority: P2)

**Goal**: Garantizar diseño responsivo de 2 columnas + pestañas superiores (`Constructor` | `Biblioteca`) + cajón lateral (`Drawer`) en escritorio (`>= 1024 px`) y navegación por 3 pestañas (`Constructor`, `Vista Previa`, `Biblioteca`) en móvil/tablet (`< 1024 px`).

**Independent Test**: Probar `/prompts` en viewport `1280 px` y `375 px` sin desbordamiento horizontal y conservando el borrador al alternar vistas.

### Implementation for User Story 3

- [ ] T013 [US3] Refinar `src/components/prompt-builder/PromptBuilderWorkspace.tsx` para soportar pestañas superiores (`Constructor` | `Biblioteca`) y `Sheet` lateral rápido en escritorio (`lg+`) con columna derecha `sticky`, y navegación por 3 pestañas (`Constructor`, `Vista Previa`, `Biblioteca`) en móvil/tablet (`< lg`)

**Checkpoint**: Todas las historias de usuario (`US1`–`US3`) completas y responsivas.

---

## Phase 6: Polish & Verification

**Purpose**: Verificación estática, compilación de producción y validación end-to-end.

- [ ] T014 Ejecutar `npx tsc --noEmit` y `npm run lint` y corregir cualquier error o advertencia
- [ ] T015 Ejecutar `npm run build` para confirmar compilación limpia sin errores de SSR en `/prompts`
- [ ] T016 Ejecutar validación funcional de los escenarios de `specs/007-interactive-prompt-builder/quickstart.md`

---

## Dependencies & Execution Order

- **Phase 1**: `T001` y `T002` en paralelo.
- **Phase 2**: `T003` (depende de `T001`), `T004` (depende de `T001`, `T002`).
- **Phase 3 (`US1`)**: `T005` y `T006` en paralelo tras `T003`; luego `T007` → `T008`.
- **Phase 4 (`US2`)**: `T009` y `T010` en paralelo; luego `T011` → `T012`.
- **Phase 5 (`US3`)**: `T013` tras `T012`.
- **Phase 6**: `T014` → `T015` → `T016`.
