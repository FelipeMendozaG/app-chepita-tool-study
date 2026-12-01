# Feature Specification: Editor de Business Model Canvas (BMC) Personalizable con Imágenes Locales

**Feature Branch**: `005-bmc-canvas-editor`

**Created**: 2026-12-01

**Status**: Draft

**Input**: User description: "Feature 5: Editor de Business Model Canvas (BMC) personalizable con imágenes locales."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Estructura Clásica de 9 Bloques, Cabecera y Edición de Elementos (Priority: P1)

Al abrir un proyecto de tipo **Modelo de Negocio (BMC)** (`bmc`), el editor carga el espacio de trabajo dedicado de Business Model Canvas conectado al autoguardado local (~500 ms) y al historial Deshacer/Rehacer (`Ctrl+Z` / `Ctrl+Y`). Si el proyecto es nuevo o vacío, se inicializan automáticamente los **9 bloques estándar** en español con su pregunta guía: *Socios Clave*, *Actividades Clave*, *Recursos Clave*, *Propuesta de Valor*, *Relaciones con Clientes*, *Canales*, *Segmentos de Clientes*, *Estructura de Costos* y *Fuentes de Ingresos*, junto con una cabecera editable (título del modelo, autor/equipo y fecha/versión). Dentro de cada zona, el usuario puede agregar, editar, reordenar y mover entre zonas (por arrastre o selector de zona) **Notas adhesivas**, **Tarjetas/Viñetas destacadas** (título + descripción) e **Imágenes locales**.

**Why this priority**: Es la funcionalidad central del editor BMC; permite estructurar un modelo de negocio completo desde el primer instante con elementos ricos y persistentes.

**Independent Test**: Crear un proyecto `bmc`, verificar los 9 bloques iniciales con preguntas guía, editar la cabecera, agregar notas adhesivas y tarjetas destacadas en distintas zonas, mover una tarjeta entre zonas, usar Deshacer/Rehacer y recargar para verificar persistencia.

**Acceptance Scenarios**:

1. **Given** el usuario abre por primera vez un proyecto de tipo `bmc`, **When** carga el editor, **Then** visualiza los 9 bloques estándar en español con subtítulos guía y la cabecera editable del lienzo.
2. **Given** el usuario selecciona o activa una zona del BMC, **When** agrega una Nota adhesiva o una Tarjeta/Viñeta destacada desde el panel izquierdo o desde la propia zona, **Then** el elemento aparece dentro de esa zona y puede editarse en línea.
3. **Given** existen elementos en una zona, **When** el usuario los reordena o los mueve a otra zona (arrastrando en escritorio o usando el selector de zona en móvil/Inspector), **Then** el elemento cambia de posición o zona inmediatamente y registra el cambio en el historial Undo/Redo y autoguardado.
4. **Given** el usuario realiza cambios en el BMC, **When** presiona `Ctrl+Z` / `Ctrl+Y` o usa los botones Deshacer/Rehacer de la barra superior, **Then** el estado del canvas retrocede o avanza de forma exacta.

---

### User Story 2 - Imágenes Locales, Biblioteca del Proyecto, Plantillas e Inspector Contextual (Priority: P1)

El usuario puede subir imágenes desde su dispositivo para insertarlas en cualquier zona del BMC (con pie de foto opcional), y gestionar todas las imágenes subidas al proyecto desde una **Biblioteca de imágenes** en el panel izquierdo para reutilizarlas en otras zonas o eliminarlas. El panel izquierdo también ofrece plantillas rápidas con confirmación si ya hay contenido: *"BMC Vacío (Estándar)"* y *"Ejemplo Guía (Startup Estudiantil)"*. El panel derecho (Inspector) se adapta según la selección: sin selección configura opciones globales (estilo de bordes, mostrar/ocultar subtítulos guía, paleta de tema, mostrar/ocultar cabecera); con una zona seleccionada edita título, subtítulo guía, colores de cabecera/fondo/borde e ícono; con una tarjeta/nota seleccionada edita contenido, colores, tamaño de fuente y zona; y con una imagen seleccionada edita pie de foto, ajuste (`contener`/`cubrir`), bordes redondeados y eliminación.

**Why this priority**: Enriquece el BMC con contenido visual local (sin subir nada a internet) y ofrece personalización granular tanto para entregas académicas como ejecutivas.

**Independent Test**: Subir una imagen local a una zona, verificar que aparece en la Biblioteca de imágenes, reutilizarla en otra zona, personalizar su pie de foto y ajuste en el Inspector, probar la plantilla *"Ejemplo Guía (Startup Estudiantil)"* con confirmación y cambiar opciones globales del BMC.

**Acceptance Scenarios**:

1. **Given** el usuario sube una imagen desde su dispositivo, **When** selecciona un archivo de imagen válido, **Then** se guarda localmente en el navegador, se muestra dentro de la zona activa y queda disponible en la Biblioteca de imágenes del proyecto para reutilizarse o eliminarse.
2. **Given** el usuario selecciona una zona, una tarjeta/nota o una imagen, **When** abre el Inspector derecho (o drawer en móvil), **Then** visualiza exactamente los controles correspondientes al tipo de elemento seleccionado y los cambios se reflejan en tiempo real.
3. **Given** el BMC ya contiene elementos y el usuario pulsa *"Ejemplo Guía (Startup Estudiantil)"* o *"BMC Vacío (Estándar)"*, **When** confirma el diálogo en español, **Then** se aplica la plantilla elegida (y puede revertirse con `Ctrl+Z`).

---

### User Story 3 - Diseño Responsivo y Exportación Fiel en Grilla Clásica (Priority: P1)

En escritorio (`lg+`), el BMC se presenta en la grilla clásica horizontal de 5 columnas x 2 filas superiores (con *Actividades/Recursos* y *Relaciones/Canales* apiladas en las columnas 2 y 4) más 2 bloques inferiores de igual ancho (*Estructura de Costos* y *Fuentes de Ingresos*). En móvil y tablet (`< lg`), las 9 zonas se muestran como tarjetas apiladas o acordeones cómodos para editar de forma táctil. Al exportar a **PNG, JPG, JPEG, PDF o HTML autocontenido** (Feature 2), el diagrama siempre se renderiza en su formato de **grilla clásica horizontal de 9 bloques** (incluso si se exporta desde un dispositivo móvil), incluyendo la cabecera (si está visible) y todas las imágenes locales cargadas, sin botones de edición ni bordes de selección.

**Why this priority**: Garantiza comodidad de edición en pantallas pequeñas sin sacrificar la presentación profesional estándar de 9 bloques al entregar o imprimir el documento.

**Independent Test**: Abrir un BMC en vista móvil (`375px`), comprobar la vista apilada/acordeón cómoda, pulsar "Exportar" y verificar en la vista previa y en los archivos descargados (PNG/PDF/HTML) que se genera la grilla clásica horizontal de 9 bloques con las imágenes incluidas y sin controles de edición.

**Acceptance Scenarios**:

1. **Given** el usuario abre el BMC en escritorio (`>= 1024px`), **When** carga el lienzo, **Then** visualiza la grilla clásica horizontal de 9 bloques con la cabecera arriba.
2. **Given** el usuario abre el BMC en móvil (`375px`), **When** carga el lienzo, **Then** visualiza las 9 zonas como tarjetas apiladas/acordeones cómodos sin desbordamiento horizontal y puede agregar o mover elementos con el selector de zona.
3. **Given** el usuario pulsa **Exportar** desde escritorio o desde móvil, **When** genera la vista previa o descarga PNG, JPG, JPEG, PDF o HTML, **Then** el archivo exportado muestra la grilla clásica horizontal de 9 bloques con cabecera e imágenes locales incrustadas, sin botones de acción ni bordes de selección.

---

### Edge Cases

- ¿Qué ocurre si el usuario intenta subir un archivo que no es una imagen válida o supera un tamaño razonable para el navegador (por ejemplo > 10 MB)? El sistema debe rechazar el archivo con un mensaje de error claro en español sin corromper el proyecto.
- ¿Qué ocurre si el usuario elimina una imagen desde la Biblioteca de imágenes mientras está referenciada en una o más zonas del BMC? El sistema debe confirmar la acción y limpiar automáticamente las referencias en las zonas afectadas para no dejar imágenes rotas.
- ¿Qué ocurre si el usuario duplica o exporta/importa (`.json`) un proyecto BMC que contiene imágenes locales? Las imágenes referenciadas deben mantenerse íntegras dentro del almacenamiento local del navegador (y en caso de un respaldo `.json` sin binarios externos, o con datos serializados, el sistema debe manejarlo sin errores).
- ¿Qué ocurre si el usuario exporta un BMC desde una pantalla móvil de `375px`? El renderizador de exportación debe usar un contenedor de grilla clásica de ancho estándar (por ejemplo ~1280 px) fuera de vista para que el resultado exportado conserve exactamente las proporciones de la grilla horizontal de 9 bloques.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Cuando el proyecto abierto en `/editor/[type]/[id]` sea de tipo **Modelo de Negocio (BMC)** (`bmc`), el sistema MUST cargar el editor BMC conectado al historial Undo/Redo (`Ctrl+Z`/`Ctrl+Y`), autoguardado debounced (~500 ms) y exportación universal (PNG, JPG, JPEG, PDF, HTML).
- **FR-002**: Al abrir por primera vez un proyecto `bmc` nuevo/vacío, el sistema MUST inicializar automáticamente los 9 bloques estándar en español con su pregunta guía (*Socios Clave*, *Actividades Clave*, *Recursos Clave*, *Propuesta de Valor*, *Relaciones con Clientes*, *Canales*, *Segmentos de Clientes*, *Estructura de Costos*, *Fuentes de Ingresos*) y una cabecera editable (título del modelo, autor/equipo, fecha/versión).
- **FR-003**: Dentro de cada zona del BMC, el usuario MUST poder agregar, editar, reordenar y mover entre zonas (por arrastre o selector de zona): **Notas adhesivas**, **Tarjetas/Viñetas destacadas** (título + descripción corta) e **Imágenes locales** (con pie de foto opcional).
- **FR-004**: Las imágenes subidas desde el dispositivo MUST almacenarse localmente en el navegador como objetos binarios asociados al proyecto y poder reutilizarse o eliminarse desde la **Biblioteca de imágenes** del panel izquierdo.
- **FR-005**: Cada una de las 9 zonas MUST permitir personalizar: título, subtítulo guía, color de cabecera, color de fondo, color de borde e ícono opcional.
- **FR-006**: El panel izquierdo MUST incluir botones o elementos para agregar Nota adhesiva, Tarjeta destacada o subir Imagen a la zona activa, la Biblioteca de imágenes del proyecto, y las plantillas rápidas *"BMC Vacío (Estándar)"* y *"Ejemplo Guía (Startup Estudiantil)"* (con diálogo de confirmación en español si ya existe contenido).
- **FR-007**: El panel derecho (Inspector) MUST adaptarse a la selección:
  - Sin selección: configuración global del BMC (estilo de bordes, mostrar/ocultar subtítulos guía, paleta de tema, mostrar/ocultar cabecera).
  - Zona seleccionada: título, subtítulo guía, color de fondo, color de cabecera, borde e ícono.
  - Tarjeta o nota seleccionada: contenido/título/descripción, color de fondo, color de texto, tamaño de fuente y selector para mover a otra zona.
  - Imagen seleccionada: pie de foto, ajuste (`contener`/`cubrir`), bordes redondeados, mover a otra zona y eliminar.
- **FR-008**: En escritorio (`lg+`), el BMC MUST renderizarse en la grilla clásica horizontal de 5 columnas x 2 filas superiores + 2 bloques inferiores de igual ancho; en móvil y tablet (`< lg`), MUST renderizarse como tarjetas apiladas o acordeones cómodos para uso táctil.
- **FR-009**: Al exportar en PNG, JPG, JPEG, PDF o HTML, el BMC MUST renderizarse siempre en su formato de grilla clásica horizontal de 9 bloques (incluso desde móvil), incluyendo la cabecera (si está activa) y las imágenes locales cargadas, excluyendo botones de edición y bordes de selección.
- **FR-010**: Toda la interfaz del editor BMC MUST estar en español y ejecutarse 100% en el cliente dentro de límites sin renderizado de servidor.

### Key Entities *(include if feature involves data)*

- **BmcZoneId**: Identificador cerrado de las 9 zonas estándar (`key-partners`, `key-activities`, `key-resources`, `value-propositions`, `customer-relationships`, `channels`, `customer-segments`, `cost-structure`, `revenue-streams`).
- **BmcItem**: Elemento contenido en una zona: variante `sticky` (nota adhesiva), `card` (título + descripción corta) o `image` (referencia a `imageId`, pie de foto, ajuste `contain | cover`, bordes redondeados), con estilos (`backgroundColor`, `textColor`, `fontSize`).
- **BmcZone**: Configuración de cada bloque (`id`, `title`, `subtitle`, `headerColor`, `backgroundColor`, `borderColor`, `iconName`, `items: BmcItem[]`).
- **BmcHeader & BmcSettings**: Cabecera del lienzo (`title`, `author`, `versionDate`, `visible`) y ajustes globales (`borderStyle`, `showSubtitles`, `themePreset`).
- **ProjectImageRecord**: Imagen binaria local asociada a un `projectId` (`id`, `projectId`, `name`, `mimeType`, `blob`, `createdAt`).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Un usuario puede abrir un nuevo proyecto BMC, cargar el *"Ejemplo Guía (Startup Estudiantil)"* o agregar notas/tarjetas en las 9 zonas y ver todo guardado localmente tras recargar la página el 100% de las veces.
- **SC-002**: El 100% de las imágenes locales subidas persiste tras recargar sin conexión y se visualiza correctamente tanto en el lienzo como en la Biblioteca de imágenes y en los 5 formatos exportados.
- **SC-003**: El 100% de las exportaciones iniciadas desde escritorio o móvil (`375px`) produce una grilla clásica horizontal de 9 bloques limpia y legible, sin controles de edición ni bordes de selección.
- **SC-004**: Deshacer y Rehacer restauran exactamente los cambios de tarjetas, notas, imágenes, zonas y configuración del BMC.

## Assumptions

- Las imágenes locales se almacenan en una tabla dedicada del almacenamiento local del navegador (`images`) vinculada por `projectId`, y al renderizar o exportar se convierten temporalmente a URLs locales / Data URLs para garantizar compatibilidad con PNG, JPG, JPEG, PDF y HTML autocontenido.
- Si el usuario exporta un proyecto BMC a respaldo `.json` desde el Dashboard, los metadatos de texto y estructura se conservan íntegramente; las imágenes binarias locales se gestionan dentro del almacenamiento del navegador (y pueden incrustarse en base64 opcionalmente o limpiarse con seguridad si no existen al reimportar).
- La zona activa por defecto al abrir un BMC es `value-propositions` (Propuesta de Valor), y hacer clic en cualquier zona la marca como zona activa para inserciones rápidas desde el panel izquierdo.
