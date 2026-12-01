# Feature Specification: Motor de Exportación Universal (PDF, PNG, JPG, JPEG y HTML Autocontenido)

**Feature Branch**: `002-universal-export-engine`

**Created**: 2026-12-01

**Status**: Draft

**Input**: User description: "Feature 2: Motor de Exportación Universal (PDF, PNG, JPG, JPEG y HTML autocontenido)."

## Clarifications

### Session 2026-12-01

- Q: ¿Qué debe ocurrir si el usuario borra el nombre de archivo en el Modal de Exportación y pulsa el botón de exportar? → A: Mostrar mensaje de validación en español e impedir exportar hasta que el nombre no esté vacío.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Exportación Rápida en Formatos de Imagen (PNG, JPG y JPEG) (Priority: P1)

Desde el editor de cualquier proyecto, el usuario hace clic en el botón "Exportar" de la barra superior y se abre un modal responsivo de exportación en español. Allí selecciona entre los formatos de imagen **PNG**, **JPG** o **JPEG**, visualiza una vista previa ligera del diagrama actual, ajusta el nombre del archivo (prellenado con el título sanitizado del proyecto), elige la escala/resolución (`1x`, `2x` por defecto o `3x`) y el fondo (Blanco por defecto, Transparente solo para PNG, o Color personalizado). Para JPG y JPEG, ajusta además la calidad de compresión mediante un deslizador entre 60% y 100%. Al confirmar, ve el estado `"Exportando..."`, se descarga el archivo con la extensión exacta elegida (`.png`, `.jpg` o `.jpeg`) y recibe una notificación de éxito.

**Why this priority**: Los formatos de imagen son la salida más frecuente para compartir diagramas en presentaciones, tareas y documentos de estudio.

**Independent Test**: Abrir un proyecto en el editor, pulsar "Exportar", elegir PNG con fondo transparente y descargar; luego cambiar a JPG y JPEG verificando el cambio automático de fondo transparente a Blanco, el deslizador de calidad (60%–100%) y la descarga con extensiones `.jpg` y `.jpeg`.

**Acceptance Scenarios**:

1. **Given** el usuario está en el editor y abre el modal de Exportar, **When** observa las opciones iniciales, **Then** ve el selector visual de los 5 formatos (PNG, JPG, JPEG, PDF, HTML), el nombre de archivo prellenado con el título sanitizado del proyecto, la escala en `2x (Alta)`, el fondo en `Blanco` y una vista previa ligera del área exportable.
2. **Given** el usuario selecciona **PNG** y elige fondo **Transparente**, **When** cambia el formato a **JPG** o **JPEG** (o **PDF**), **Then** el fondo cambia automáticamente a **Blanco** y la opción **Transparente** queda deshabilitada.
3. **Given** el usuario selecciona **JPG** o **JPEG**, **When** ajusta el deslizador de calidad entre 60% y 100% y exporta, **Then** el sistema muestra `"Exportando..."`, genera el archivo localmente con el nivel de compresión elegido y lo descarga con la extensión exacta (`.jpg` o `.jpeg`), mostrando una notificación de éxito.
4. **Given** el usuario borra el nombre del archivo dejándolo vacío o con solo espacios, **When** intenta exportar, **Then** el sistema muestra un mensaje de validación en español e impide la exportación hasta que ingrese un nombre válido.

---

### User Story 2 - Exportación a Documento PDF y HTML Autocontenido (Priority: P1)

El usuario necesita entregar o archivar su diagrama en formato documental o interactivo sin conexión. Al elegir **PDF**, puede configurar el tamaño de página ("Ajustar al diagrama", "A4" o "Carta") y la orientación ("Automática", "Horizontal" o "Vertical"). Al elegir **HTML**, puede habilitar fondo blanco, transparente o personalizado, y al descargar obtiene un archivo `.html` 100% autocontenido (sin dependencias externas ni internet) que incluye el título del proyecto, la fecha de exportación, el diagrama en alta calidad, controles básicos de zoom y un botón de impresión integrado.

**Why this priority**: Cumple directamente con el principio de exportación local multi-formato (PDF listo para imprimir y HTML autocontenido portable sin internet).

**Independent Test**: Exportar el lienzo de muestra en PDF probando los tamaños ("Ajustar al diagrama", "A4", "Carta") y orientaciones, y exportar en HTML abriendo el archivo `.html` descargado sin conexión a red para verificar título, fecha, diagrama, zoom e impresión.

**Acceptance Scenarios**:

1. **Given** el usuario selecciona **PDF** en el modal de exportación, **When** configura el tamaño de página ("Ajustar al diagrama", "A4" o "Carta") y la orientación ("Automática", "Horizontal" o "Vertical") y pulsa exportar, **Then** se genera y descarga un documento `.pdf` válido con el diagrama nítido a la escala seleccionada.
2. **Given** el usuario selecciona **HTML**, **When** pulsa exportar, **Then** se descarga un archivo `.html` autocontenido sin enlaces a recursos externos.
3. **Given** el usuario abre el archivo `.html` descargado en un navegador sin conexión a internet, **When** interactúa con él, **Then** visualiza el título del proyecto, la fecha de exportación, el diagrama en alta calidad, controles funcionales para acercar/alejar/restablecer zoom y un botón funcional para imprimir.

---

### User Story 3 - Contrato Extensible para Motores Futuros y Lienzo de Muestra Exportable (Priority: P1)

El motor de exportación es independiente del tipo de diagrama: expone un mecanismo de registro para que cualquier motor visual futuro pueda registrar un área exportable o una función generadora de imagen sin modificar el modal ni la barra superior del editor. Además, el lienzo placeholder actual del editor se actualiza con contenido de muestra visualmente rico (título, nodos de ejemplo con colores y un gráfico vectorial simple) marcado como objetivo exportable para probar los 5 formatos de inmediato.

**Why this priority**: Garantiza que las futuras herramientas de diagramación (Features 3–6) hereden automáticamente los 5 formatos de exportación sin duplicar lógica, y permite validar la Feature 2 de extremo a extremo desde el primer día.

**Independent Test**: Abrir cualquier proyecto existente o nuevo en `/editor/[type]/[id]`, verificar que el lienzo muestra el contenido de muestra enriquecido (título, nodos con colores y gráfico vectorial) y confirmar que la vista previa del modal de exportación captura dicho contenido y lo exporta en los 5 formatos.

**Acceptance Scenarios**:

1. **Given** el usuario abre un proyecto en `/editor/[type]/[id]`, **When** carga el cascarón del editor sin motor específico aún, **Then** el área central muestra contenido de muestra visualmente rico (título del proyecto, nodos de ejemplo con colores y un gráfico vectorial simple) registrado como objetivo exportable.
2. **Given** un motor futuro registra su propio objetivo o generador de imagen en el contexto de exportación del editor, **When** el usuario pulsa "Exportar" en la barra superior, **Then** el modal utiliza automáticamente el objetivo registrado sin cambios en la barra ni en el modal.
3. **Given** no hay ningún objetivo exportable registrado en el momento de abrir o confirmar la exportación, **When** el usuario intenta exportar, **Then** el sistema muestra un mensaje de error claro en español sin bloquear la interfaz.

---

### Edge Cases

- ¿Qué ocurre si el título del proyecto contiene caracteres especiales no válidos para nombres de archivo (`/\:*?"<>|`)? El nombre prellenado en el modal debe sanitizarse automáticamente reemplazando o eliminando caracteres inválidos, y si queda vacío usar un nombre seguro por defecto (por ejemplo, `"diagrama"`).
- ¿Qué ocurre si el usuario elige fondo "Transparente" en PNG o HTML y luego cambia a JPG, JPEG o PDF? El selector de fondo debe cambiar automáticamente a "Blanco" y deshabilitar "Transparente" para evitar fondos negros o artefactos en formatos sin canal alfa o de impresión.
- ¿Qué ocurre si el usuario ingresa un color personalizado inválido manualmente o cancela la selección? El sistema debe mantener un color hexadecimal válido (por defecto blanco `#ffffff`) para garantizar una exportación consistente.
- ¿Qué ocurre si falla la generación de imagen o PDF en el navegador (por ejemplo, recurso muy grande en escala `3x` o memoria insuficiente)? El sistema debe restaurar el botón de exportación (salir del estado `"Exportando..."`) y mostrar una notificación de error comprensible en español.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: El sistema MUST reemplazar el modal placeholder de "Exportar" del editor por un Modal de Exportación completo, responsivo y redactado íntegramente en español.
- **FR-002**: El Modal de Exportación MUST ofrecer un selector visual para los 5 formatos obligatorios: **PNG** (`.png`), **JPG** (`.jpg`), **JPEG** (`.jpeg`), **PDF** (`.pdf`) y **HTML** (`.html`).
- **FR-003**: El modal MUST prellenar el campo de nombre de archivo con el título del proyecto sanitizado para sistemas de archivos, permitiendo al usuario editarlo antes de descargar, garantizando la extensión correspondiente al formato elegido e impidiendo exportar con un mensaje de validación en español si el nombre queda vacío.
- **FR-004**: El modal MUST permitir seleccionar la escala/resolución de exportación entre `1x` (Estándar), `2x` (Alta, seleccionada por defecto) y `3x` (Ultra).
- **FR-005**: El modal MUST ofrecer opciones de fondo: **Blanco** (por defecto), **Transparente** (habilitado únicamente para **PNG** y **HTML**) y **Color personalizado**.
- **FR-006**: Cuando el usuario tenga seleccionado **Transparente** (en PNG o HTML) y cambie el formato a **JPG**, **JPEG** o **PDF**, el sistema MUST cambiar automáticamente el fondo a **Blanco** y deshabilitar la opción **Transparente**.
- **FR-007**: Cuando el formato seleccionado sea **JPG** o **JPEG**, el modal MUST mostrar un control deslizante de calidad de compresión entre **60%** y **100%** (oculto para PNG, PDF y HTML) y asegurar fondo sólido obligatorio.
- **FR-008**: Cuando el formato seleccionado sea **PDF**, el modal MUST mostrar opciones de tamaño de página (**"Ajustar al diagrama"**, **"A4"**, **"Carta"**) y orientación (**"Automática"**, **"Horizontal"**, **"Vertical"**).
- **FR-009**: El formato **HTML** MUST generar un archivo HTML5 100% autocontenido (sin solicitudes de red ni dependencias externas) que muestre el título del proyecto, la fecha de exportación, el diagrama en alta calidad, controles funcionales básicos de zoom (acercar, alejar, restablecer) y un botón de impresión integrado.
- **FR-010**: El modal MUST mostrar una vista previa ligera del área exportable antes de iniciar la descarga.
- **FR-011**: Durante la generación del archivo, el modal MUST mostrar el estado de carga (`"Exportando..."`) y deshabilitar acciones duplicadas; al finalizar, MUST mostrar una notificación toast de éxito o, en caso de fallo, una notificación toast de error en español.
- **FR-012**: El editor MUST proveer un contrato extensible e independiente del tipo de diagrama que permita a cualquier motor futuro registrar un objetivo exportable (elemento visual o función generadora de imagen) para que la acción "Exportar" funcione automáticamente.
- **FR-013**: El lienzo placeholder actual del editor MUST actualizarse con contenido de muestra visualmente rico (título del proyecto, nodos de ejemplo con colores y un gráfico vectorial simple) marcado como objetivo exportable para probar inmediatamente los 5 formatos.
- **FR-014**: Toda la generación y descarga de archivos MUST ocurrir 100% en el navegador del usuario, cargada dentro de límites client-only sin acceso en renderizado de servidor.

### Key Entities *(include if feature involves data)*

- **ExportFormat**: Catálogo cerrado de los 5 formatos soportados (`png`, `jpg`, `jpeg`, `pdf`, `html`), con extensión de archivo, etiqueta en español, soporte de transparencia, soporte de calidad y opciones específicas.
- **ExportOptions**: Configuración elegida por el usuario en el modal: formato, nombre de archivo sanitizado, escala (`1 | 2 | 3`), modo de fondo (`white | transparent | custom`), color personalizado (hexadecimal), calidad JPG/JPEG (`60..100`), tamaño de página PDF (`fit | a4 | letter`) y orientación PDF (`auto | landscape | portrait`).
- **ExportTarget**: Contrato registrado por el lienzo activo (referencia a contenedor visual o función generadora de datos de imagen + dimensiones) consumido por el motor de exportación universal.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: El usuario puede exportar y descargar cualquiera de los 5 formatos (`.png`, `.jpg`, `.jpeg`, `.pdf`, `.html`) directamente desde el editor en menos de 4 interacciones tras abrir el modal.
- **SC-002**: El 100% de los archivos descargados conserva la extensión exacta correspondiente al formato seleccionado (incluyendo la distinción explícita entre `.jpg` y `.jpeg`).
- **SC-003**: El 100% de los archivos `.html` exportados se abre correctamente sin conexión a internet mostrando título, fecha, diagrama legible, controles de zoom funcionales y diálogo de impresión.
- **SC-004**: El cambio automático de fondo transparente a blanco al pasar de PNG/HTML a JPG/JPEG/PDF ocurre el 100% de las veces sin intervención manual ni archivos con fondo negro inesperado.
- **SC-005**: La vista previa ligera y la exportación completan sin errores de consola ni bloqueo permanente de la UI tanto en escritorio (`>= 1024px`) como en móvil (`375px`).

## Assumptions

- El motor de exportación opera únicamente con recursos locales del navegador (estilos en línea/calculados, fuentes disponibles localmente y gráficos vectoriales/DOM dentro del área exportable).
- Las notificaciones toast se integran de forma ligera y consistente con la UI en español sin requerir servicios externos.
- El lienzo de muestra enriquecido reemplaza el placeholder textual anterior del editor solo cuando no se pasa un `canvasArea` personalizado, manteniendo compatibilidad total con futuras Features 3–6.
