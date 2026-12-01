# Tasks: Editor Libre tipo Canva para Láminas e Infografías

**Input**: Design documents from `/specs/006-canva-freeform-editor/`  
**Prerequisites**: `plan.md` (required), `spec.md` (required), `research.md`, `data-model.md`, `contracts/canva-editor-contract.md`, `quickstart.md`

**Tests**: No se solicitaron pruebas unitarias automatizadas explícitas en la especificación; la verificación se realiza mediante validación estática (`npx tsc --noEmit`, `npm run lint`, `npm run build`) y los escenarios end-to-end de `quickstart.md`.

**Organization**: Las tareas están agrupadas por historia de usuario en orden de prioridad (`US1` [P1] → `US2` [P1] → `US4` [P1] → `US3` [P2]) para permitir implementación y prueba incremental independiente.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Puede ejecutarse en paralelo (archivos distintos, sin dependencias incompletas)
- **[Story]**: Historia de usuario asociada (`[US1]`, `[US2]`, `[US4]`, `[US3]`)
- Todas las tareas incluyen rutas exactas de archivos desde la raíz del repositorio.

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Instalación de dependencias del motor 2D y creación de estructura base de tipos.

- [X] T001 Instalar `konva` (`^10.12.0`) y `react-konva` (`^19.3.2`) en `package.json` mediante `npm install konva react-konva`
- [X] T002 [P] Crear tipos, presets de artboard y familias tipográficas en `src/types/canva.ts` siguiendo `data-model.md` (`ArtboardConfig.presetId`, `ArtboardConfig.width`, `ArtboardConfig.height`, `ArtboardConfig.backgroundColor`, `ArtboardConfig.transparentBackground`, `CanvaElementBase.width`, `CanvaElementBase.height`, `CanvaElementBase.rotation`, `CanvaElementBase.opacity`, `CanvaTextElement.fontFamily`, `CanvaTextElement.fontSize`, `CanvaShapeElement.strokeWidth`, `CanvaShapeElement.cornerRadius`, `CanvaLineElement.strokeWidth`, `CanvaImageElement.imageFit`, `CanvaImageElement.cornerRadius`, `CanvaImageElement.strokeWidth`, `CanvaDiagramData.elements`)

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Store central con historial Undo/Redo, puente con `EditorShell` y hook de carga de activos locales.

**⚠️ CRITICAL**: Ninguna historia de usuario puede completarse sin el store y la integración base en `EditorShell`.

- [X] T003 Implementar el store `useCanvaStore` con `zustand` y `temporal` de `zundo` (`limit: 50`) en `src/store/use-canva-store.ts`, aplicando las reglas de validación de `data-model.md` (`ArtboardConfig.width`, `ArtboardConfig.height`, `CanvaElementBase.opacity`, `CanvaDiagramData.elements`) e incluyendo acciones de artboard, CRUD de elementos, selección múltiple (`selectedIds`), modo de herramienta (`toolMode: "select" | "pan"`), `editingTextId`, zoom/pan y reordenamiento de capas
- [X] T004 [P] Crear hook `useCanvaAssetImage` para cargar `ObjectURL` desde `assetService.getAssetObjectUrl` con limpieza `URL.revokeObjectURL` en `src/components/editor/canva-engine/use-canva-asset-image.ts`
- [X] T005 [P] Crear componente orquestador `CanvaEngineWorkspace` en `src/components/editor/canva-engine/canva-engine-workspace.tsx` conectando `useCanvaStore` con `onPersistData` (~500 ms), `onBridgeReady` (`NodeEngineBridge`) y el ciclo de vida de montaje/desmontaje
- [X] T006 Registrar `project.type === "canva"` en `src/components/editor/editor-shell.tsx` para renderizar `CanvaEngineWorkspace` siguiendo `contracts/canva-editor-contract.md`

**Checkpoint**: El proyecto `canva` carga en `EditorShell`, inicializa el store con artboard por defecto (`1280 × 720 px`) y sincroniza Undo/Redo y autoguardado.

---

## Phase 3: User Story 1 - Configurar el lienzo libre e insertar elementos básicos (Priority: P1) 🎯 MVP

**Goal**: Permitir configurar el artboard (preajustes, tamaño personalizado, color/transparencia) e insertar textos, 7 tipos de formas e imágenes locales desde el panel izquierdo.

**Independent Test**: Abrir un proyecto `canva`, cambiar a "Infografía vertical (800 × 1400 px)", ajustar fondo, insertar un título, una forma e imagen local, recargar y verificar persistencia.

### Implementation for User Story 1

- [X] T007 [P] [US1] Implementar `CanvaElementNode` en `src/components/editor/canva-engine/canva-element-node.tsx` para renderizar `text`, `shape` (`rect`, `rounded-rect`, `circle`, `triangle`, `star`), `line` (`line`, `arrow`) e `image` (usando `useCanvaAssetImage` y fallback seguro si falta el activo)
- [X] T008 [US1] Implementar `CanvaStageCanvas` en `src/components/editor/canva-engine/canva-stage-canvas.tsx` con `Stage`/`Layer` de `react-konva`, recorte WYSIWYG del artboard (`Group` con `clip`), fondo sólido o patrón damero visual cuando `transparentBackground` está activo, y soporte drop desde el panel izquierdo
- [X] T009 [P] [US1] Implementar `CanvaPalette` en `src/components/editor/canva-engine/canva-palette.tsx` con pestañas organizadas para insertar por clic/toque o drag & drop: Textos (Título grande, Subtítulo, Cuerpo), Formas (Rectángulo, Rectángulo redondeado, Círculo/Elipse, Triángulo, Estrella, Línea, Flecha) e Imágenes (subida con `assetService.saveAsset` + galería reutilizable del proyecto y eliminación de activos)
- [X] T010 [P] [US1] Crear sección de configuración del lienzo (sin selección) en `src/components/editor/canva-engine/canva-inspector.tsx` con selector de preajustes (`presentation-16-9`, `infographic-vertical`, `a4-vertical`, `square-post`, `custom`), inputs validados de ancho/alto (`100..4000 px`), color de fondo y toggle de fondo transparente
- [X] T011 [US1] Conectar `CanvaPalette`, `CanvaStageCanvas` y `CanvaInspector` dentro de `src/components/editor/canva-engine/canva-engine-workspace.tsx`

**Checkpoint**: User Story 1 funcional e independientemente verificable como MVP.

---

## Phase 4: User Story 2 - Manipular elementos directamente sobre el lienzo y editar texto inline (Priority: P1)

**Goal**: Habilitar selección única y múltiple (`Shift+clic` y recuadro), `Transformer` (mover, redimensionar, rotar con wrapping/escala en texto), guías centrales, edición inline de texto, zoom/pan (mouse y táctil) y atajos de teclado.

**Independent Test**: Insertar texto y estrella, arrastrar, rotar, escalar texto por esquinas y bordes laterales, hacer doble clic para editar inline, usar `Shift+clic`/recuadro, `Ctrl+D`, flechas, `Supr`, `Ctrl+Z`/`Ctrl+Y` y zoom/pan.

### Implementation for User Story 2

- [X] T012 [US2] Integrar `Konva.Transformer` en `src/components/editor/canva-engine/canva-stage-canvas.tsx` para selección única activa (no bloqueada), configurando anclas de texto (`middle-left`/`middle-right` ajustan `width` para wrapping; esquinas escalan `fontSize` y `width` sincronizados con el store)
- [X] T013 [US2] Implementar selección múltiple (`Shift+clic` y recuadro marquee sobre fondo vacío), movimiento en grupo y guías visuales suaves de alineación al centro horizontal/vertical del artboard en `src/components/editor/canva-engine/canva-stage-canvas.tsx`
- [X] T014 [US2] Implementar controles flotantes de zoom (`+`, `-`, `Ajustar a pantalla`, porcentaje), botón alternador `Mano`, `Espacio+arrastrar` / botón central en mouse y pellizco/arrastre de dos dedos en pantalla táctil en `src/components/editor/canva-engine/canva-stage-canvas.tsx`
- [X] T015 [US2] Implementar editor de texto inline (`<textarea>` superpuesto sobre coordenadas transformadas del `Stage` al hacer doble clic/toque) aislando teclas de borrado mientras está activo en `src/components/editor/canva-engine/canva-stage-canvas.tsx`
- [X] T016 [US2] Implementar atajos de teclado globales (`Ctrl+Z`/`Cmd+Z`, `Ctrl+Y`/`Ctrl+Shift+Z`, `Ctrl+D`, `Delete`/`Backspace`, flechas `1 px`/`10 px`, `Escape` y `Space` para modo Mano) en `src/components/editor/canva-engine/canva-engine-workspace.tsx`

**Checkpoint**: User Stories 1 y 2 completas e independientemente verificables.

---

## Phase 5: User Story 4 - Exportar limpiamente la mesa de trabajo (Priority: P1)

**Goal**: Exportar únicamente el artboard recortado a su resolución real × escala (`1x`, `2x`, `3x`) en PNG (con soporte de transparencia), JPG, JPEG, PDF y HTML sin manejadores ni fondo gris exterior.

**Independent Test**: Dejar un elemento seleccionado con zoom distinto al 100%, abrir Exportar, probar PNG `2x` transparente/opaco, JPG, PDF y HTML y verificar limpieza exacta.

### Implementation for User Story 4

- [X] T017 [US4] Implementar renderizador de exportación fuera de pantalla (`Konva.Stage` temporal de tamaño `artboard.width × artboard.height` con `pixelRatio: scale`, resolución de imágenes vía `assetService.getAssetDataUrl` y respeto de `transparentBackground`) en `src/components/editor/canva-engine/canva-export-renderer.ts`
- [X] T018 [US4] Registrar el `ExportTarget` (`kind: "image-generator"`) mediante `useExportRegistry` en `src/components/editor/canva-engine/canva-engine-workspace.tsx` según `contracts/canva-editor-contract.md`

**Checkpoint**: Exportación universal limpia (`1x`, `2x`, `3x`) operativa para `canva`.

---

## Phase 6: User Story 3 - Personalizar propiedades detalladas, capas y plantillas rápidas (Priority: P2)

**Goal**: Completar el inspector de propiedades por tipo de elemento, acciones en lote para selección múltiple, pestaña/lista compacta de Capas (seleccionar, ocultar/mostrar, bloquear, reordenar) y 3 plantillas rápidas con confirmación.

**Independent Test**: Aplicar plantilla "Infografía de Resumen (3 bloques)" confirmando reemplazo, cambiar tipografía entre las 5 familias, ajustar opacidad/bordes, reordenar y ocultar/bloquear desde Capas.

### Implementation for User Story 3

- [X] T019 [P] [US3] Crear catálogo de 3 plantillas rápidas ("Lienzo en blanco", "Infografía de Resumen (3 bloques)" y "Portada / Lámina de Exposición") en `src/lib/templates/canva-templates.ts`
- [X] T020 [US3] Agregar pestaña/sección de Plantillas rápidas con diálogo de confirmación si ya existen elementos en `src/components/editor/canva-engine/canva-palette.tsx`
- [X] T021 [US3] Ampliar `src/components/editor/canva-engine/canva-inspector.tsx` con propiedades completas por tipo: generales (`X`, `Y`, `ancho`, `alto`, rotación, opacidad `0%..100%`, capas, bloquear, duplicar, eliminar), texto (contenido, 5 familias tipográficas, tamaño, negrita, cursiva, alineación, color), formas/líneas (relleno, borde, grosor, radio de esquina), imágenes (`contain`/`cover`/`fill`, radio de bordes, marco opcional) y vista en lote para selección múltiple
- [X] T022 [US3] Implementar lista compacta de Capas (pestaña `Capas` en `src/components/editor/canva-engine/canva-inspector.tsx`) con selección (y `Shift+clic`), alternar visibilidad, alternar bloqueo y reordenamiento de profundidad (`Traer al frente`, `Subir`, `Bajar`, `Enviar al fondo`)

**Checkpoint**: Todas las historias de usuario (`US1`–`US4`) están completas e integradas.

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Verificación estática, build de producción y validación end-to-end.

- [X] T023 Ejecutar verificación de tipos y lint (`npx tsc --noEmit` y `npm run lint`) y corregir cualquier advertencia o error en archivos de `canva-engine`
- [X] T024 Ejecutar `npm run build` para confirmar compilación limpia sin errores de SSR con `konva`/`react-konva`
- [ ] T025 Ejecutar validación end-to-end de los escenarios de `specs/006-canva-freeform-editor/quickstart.md` (desktop y viewport móvil) incluyendo respaldo `.json` con imágenes de proyecto

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1 (Setup)**: Sin dependencias — iniciar de inmediato (`T001` → `T002` en paralelo).
- **Phase 2 (Foundational)**: Depende de Phase 1 (`T001`, `T002`). Bloquea todas las historias.
- **Phase 3 (`US1` - P1 🎯 MVP)**: Depende de Phase 2 (`T003`–`T006`).
- **Phase 4 (`US2` - P1)**: Depende de `T007`, `T008` (`US1`).
- **Phase 5 (`US4` - P1)**: Depende de `T003`, `T005`, `T007` (puede avanzar en paralelo con `US2` si se desea).
- **Phase 6 (`US3` - P2)**: Depende de `T009`, `T010` (`US1`).
- **Phase 7 (Polish)**: Depende de todas las fases anteriores.

### Parallel Opportunities

- En **Phase 2**: `T004`, `T005` en paralelo tras `T003`.
- En **Phase 3 (`US1`)**: `T007`, `T009` y `T010` en paralelo (archivos distintos).
- En **Phase 5 & 6**: `T017` (`canva-export-renderer.ts`) y `T019` (`canva-templates.ts`) pueden ejecutarse en paralelo.

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Completar Phase 1 (`T001`–`T002`) y Phase 2 (`T003`–`T006`).
2. Completar Phase 3 (`US1`: `T007`–`T011`) y validar creación de artboard + inserción de textos, formas e imágenes con persistencia.
3. Continuar incrementalmente con `US2` (manipulación directa + inline text + zoom/pan), `US4` (exportación limpia por escala) y `US3` (propiedades completas, capas y plantillas).
