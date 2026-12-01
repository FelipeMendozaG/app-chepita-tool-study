# Especificación de Feature: Editor Libre tipo Canva para Láminas e Infografías

**Feature Branch**: `006-canva-freeform-editor`  
**Created**: 2026-12-01  
**Status**: Draft  
**Input**: User description: "Feature 6: Editor Libre tipo Canva para diagramas visuales, infografías y láminas estudiantiles."

## Clarifications

### Session 2026-12-01

- Q: ¿El editor debe soportar selección única de un elemento a la vez o selección múltiple (con `Shift+clic` o recuadro de arrastre) para mover, alinear o eliminar varios elementos juntos? → A: B — Selección múltiple básica (mover, duplicar y eliminar varios elementos juntos; el inspector oculta propiedades individuales).
- Q: Dado que el editor soportará recuadro de selección múltiple y desplazamiento del área de trabajo (pan), ¿cómo debe activarse el desplazamiento (pan) tanto con mouse como en pantalla táctil para evitar conflictos? → A: A — Botón alternador "Mano" en controles de zoom + `Espacio+arrastrar` / botón central en mouse + pellizco/arrastre con dos dedos en táctil.
- Q: Al redimensionar un elemento de texto directamente sobre el lienzo con el manejador visual, ¿cómo deben comportarse las esquinas frente a los bordes laterales? → A: A — Bordes laterales ajustan el ancho del cuadro (wrapping) y esquinas escalan proporcionalmente el tamaño de fuente (sincronizado con el inspector).
- Q: Cuando un elemento se mueve o redimensiona de modo que sobresale fuera de los bordes de la mesa de trabajo (artboard), ¿cómo debe mostrarse durante la edición frente a la exportación? → A: A — Recortar al borde de la mesa de trabajo tanto en pantalla como al exportar (WYSIWYG), manteniendo seleccionable el elemento.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Configurar el lienzo libre e insertar elementos básicos (Priority: P1)

Como estudiante, quiero abrir un proyecto de tipo lámina libre (`canva`), configurar el tamaño y color de fondo de mi mesa de trabajo (artboard) y agregar textos, formas e imágenes para diseñar infografías, portadas o diapositivas de exposición.

**Why this priority**: Constituye el núcleo mínimo viable del editor libre: sin una mesa de trabajo configurable con capacidad de insertar elementos visuales, no es posible crear ningún diseño.

**Independent Test**: Se puede probar abriendo un proyecto nuevo de tipo `canva`, cambiando el preajuste de tamaño a "Infografía vertical (800 × 1400 px)", eligiendo un color de fondo, insertando un título, una forma rectangular y una imagen local, y verificando que todos aparecen sobre la mesa de trabajo y persisten al recargar la página.

**Acceptance Scenarios**:

1. **Given** un proyecto abierto de tipo `canva`, **When** se carga el editor, **Then** el sistema muestra la mesa de trabajo con el preajuste por defecto "Presentación / Diapositiva 16:9 (1280 × 720 px)", los controles de zoom/desplazamiento, el panel izquierdo de elementos y el panel derecho de propiedades.
2. **Given** el editor abierto sin elementos seleccionados, **When** el usuario selecciona otro preajuste (Infografía vertical `800 × 1400 px`, Hoja A4 Vertical `794 × 1123 px`, Cuadrado / Post `1080 × 1080 px`) o ingresa dimensiones personalizadas y cambia el color de fondo (incluyendo fondo transparente), **Then** la mesa de trabajo actualiza sus dimensiones y apariencia en tiempo real y conserva los cambios automáticamente en el almacenamiento local del navegador.
3. **Given** el panel izquierdo abierto, **When** el usuario hace clic, toca o arrastra hacia el lienzo un elemento de texto (Título grande, Subtítulo o Cuerpo de texto), una forma (Rectángulo, Rectángulo redondeado, Círculo/Elipse, Triángulo, Estrella, Línea o Flecha) o sube una imagen desde su dispositivo, **Then** el elemento se inserta en el lienzo, la imagen queda guardada en la galería local del proyecto para reutilizarla y los cambios se guardan automáticamente tras ~500 ms de inactividad.

---

### User Story 2 - Manipular elementos directamente sobre el lienzo y editar texto inline (Priority: P1)

Como estudiante, quiero seleccionar, mover, redimensionar, rotar y editar textos directamente sobre la mesa de trabajo, usando tanto mouse/teclado como gestos táctiles, con deshacer/rehacer y guías visuales de alineación.

**Why this priority**: La manipulación directa e intuitiva sobre el lienzo es esencial para la usabilidad tipo Canva; sin ella el diseño libre resulta rígido e improductivo.

**Independent Test**: Se puede probar insertando un título y una estrella en el lienzo, moviéndolos con el puntero y con las flechas del teclado, redimensionando desde las esquinas, rotando con el manejador visual, haciendo doble clic en el título para editar su texto, duplicando con `Ctrl+D`, deshaciendo con `Ctrl+Z` y rehaciendo con `Ctrl+Y`.

**Acceptance Scenarios**:

1. **Given** uno o más elementos en el lienzo, **When** el usuario selecciona un elemento, **Then** aparece un manejador visual alrededor del elemento que permite arrastrarlo para mover, redimensionarlo desde esquinas/bordes y rotarlo libremente, mostrando guías visuales suaves cuando se acerca al centro horizontal o vertical del lienzo.
2. **Given** un elemento de texto en el lienzo, **When** el usuario hace doble clic (o doble toque) sobre él, **Then** el texto entra en modo edición directa sobre el lienzo y confirma el nuevo contenido al salir del foco o presionar confirmación.
3. **Given** un elemento seleccionado en el lienzo, **When** el usuario presiona las flechas del teclado (para mover con precisión), `Ctrl+D` (para duplicar), `Supr`/`Backspace` (para eliminar) o `Ctrl+Z` / `Ctrl+Y` (para deshacer/rehacer), **Then** el editor ejecuta la acción correspondiente y sincroniza el estado con los botones Deshacer/Rehacer de la barra superior.
4. **Given** un espacio de trabajo amplio o en pantalla pequeña, **When** el usuario usa los controles de zoom (`+`, `-`, ajustar a pantalla) o desplaza el área de trabajo (pan con mouse o pantalla táctil), **Then** la vista se escala o desplaza suavemente sin alterar las dimensiones reales de la mesa de trabajo ni la posición relativa de los elementos.

---

### User Story 3 - Personalizar propiedades detalladas, capas y plantillas rápidas (Priority: P2)

Como estudiante, quiero ajustar tipografía, colores, bordes, opacidad, orden de capas, bloqueo y visibilidad desde el panel derecho, así como iniciar rápidamente desde plantillas estudiantiles prediseñadas.

**Why this priority**: Permite lograr láminas e infografías con acabado profesional y manejar diseños con varios elementos superpuestos sin perder el control.

**Independent Test**: Se puede probar aplicando la plantilla "Infografía de Resumen (3 bloques)" sobre un lienzo con confirmación, seleccionando un bloque superpuesto desde la lista de capas, cambiando su tipografía entre las 5 familias disponibles, ajustando opacidad y orden de capa ("Traer al frente" / "Enviar al fondo"), ocultando o bloqueando otro elemento, y comprobando que todo se refleja en el lienzo.

**Acceptance Scenarios**:

1. **Given** un elemento seleccionado en el lienzo, **When** el usuario abre el panel derecho de propiedades, **Then** visualiza controles comunes (posición, tamaño, rotación, opacidad de 0% a 100%, orden de capas, bloquear/desbloquear, duplicar y eliminar) y controles específicos según el tipo de elemento:
   - Textos: contenido, al menos 5 familias tipográficas limpias (Sans, Serif, Mono, Display, Cursiva), tamaño de fuente, negrita/cursiva, alineación y color.
   - Formas, líneas y flechas: color de relleno, color de borde, grosor de borde y radio de esquina (en rectángulos).
   - Imágenes: ajuste de proporción, radio de bordes redondeados y color/grosor de marco opcional.
2. **Given** varios elementos superpuestos en el lienzo, **When** el usuario utiliza la lista compacta de capas en el panel derecho, **Then** puede seleccionar elementos ocultos detrás de otros, alternar su visibilidad (ocultar/mostrar) y reordenar su profundidad (Traer al frente, Subir una capa, Bajar una capa, Enviar al fondo).
3. **Given** la sección de plantillas rápidas en el panel izquierdo, **When** el usuario elige "Lienzo en blanco", "Infografía de Resumen (3 bloques)" o "Portada / Lámina de Exposición", **Then** si el lienzo ya contiene elementos solicita confirmación previa antes de reemplazar el diseño actual.

---

### User Story 4 - Exportar limpiamente la mesa de trabajo (Priority: P1)

Como estudiante, quiero exportar únicamente mi mesa de trabajo en PNG, JPG, JPEG, PDF o HTML a la escala seleccionada, sin que aparezcan los manejadores de selección ni el fondo gris exterior del espacio de trabajo.

**Why this priority**: La entrega académica o presentación de láminas depende de obtener un archivo limpio, nítido y con las proporciones exactas de la mesa de trabajo.

**Independent Test**: Se puede probar dejando un elemento seleccionado (con manejadores visibles) y un zoom distinto al 100%, abriendo el modal de exportación universal, eligiendo escala `2x` en PNG (y probando también fondo transparente cuando esté activo) o PDF/HTML, y verificando que la vista previa y el archivo descargado muestran solo el área exacta de la mesa de trabajo sin controles de edición ni área gris exterior.

**Acceptance Scenarios**:

1. **Given** un diseño en el editor con elementos seleccionados y cualquier nivel de zoom o desplazamiento activo, **When** el usuario abre el flujo de exportación universal (PNG, JPG, JPEG, PDF, HTML) y selecciona escala `1x`, `2x` o `3x`, **Then** el sistema genera una captura limpia únicamente del área de la mesa de trabajo a su resolución real multiplicada por la escala elegida, ocultando automáticamente los manejadores de selección, guías y el fondo gris exterior.
2. **Given** una mesa de trabajo configurada con fondo transparente, **When** el usuario exporta en formato PNG, **Then** el archivo exportado conserva la transparencia del fondo del lienzo.

---

### Edge Cases

- ¿Qué ocurre si el usuario ingresa dimensiones personalizadas inválidas (valores cero, negativos, no numéricos o excesivamente grandes)? El sistema debe validar y acotar las dimensiones a un rango seguro y utilizable (por ejemplo, entre `100` y `4000` px) manteniendo la estabilidad visual.
- ¿Qué ocurre si un elemento está bloqueado? No debe poder moverse, redimensionarse, rotarse ni editarse accidentalmente sobre el lienzo hasta que el usuario lo desbloquee desde el panel derecho o la lista de capas; sí puede seleccionarse en la lista de capas para desbloquearlo.
- ¿Qué ocurre si el usuario intenta subir un archivo que no es una imagen válida o supera un tamaño razonable? El sistema debe rechazar el archivo con un mensaje claro en español sin corromper el proyecto ni el almacenamiento local.
- ¿Qué ocurre si el usuario elimina una imagen de la galería del proyecto o si un proyecto se exporta/importa en respaldo `.json`? Las imágenes asociadas deben permanecer autocontenidas en los respaldos del proyecto y, si un activo ya no existe, el elemento debe degradarse de forma segura sin bloquear el lienzo.
- ¿Qué ocurre en pantallas móviles/tablets estrechas? Siguiendo la arquitectura responsiva del editor, los paneles izquierdo y derecho deben presentarse como cajones/paneles accesibles sin obstruir el lienzo, y el zoom/pan táctil no debe entrar en conflicto con el arrastre de elementos.
- ¿Qué ocurre al hacer doble clic para editar texto cuando el usuario presiona `Supr` o `Backspace`? Las teclas de borrado deben editar el texto interno y no eliminar el elemento completo del lienzo mientras el modo edición inline esté activo.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: El sistema DEBE integrar el editor de lienzo libre dentro del espacio de trabajo del editor cuando el tipo de proyecto sea `canva`, conectado al autoguardado local con rebote (~500 ms), al historial Deshacer/Rehacer de la barra superior (`Ctrl+Z` / `Ctrl+Y`) y al modal de exportación universal (PNG, JPG, JPEG, PDF, HTML).
- **FR-002**: El sistema DEBE ofrecer una mesa de trabajo (artboard) con dimensiones configurables mediante los preajustes: "Presentación / Diapositiva 16:9" (`1280 × 720 px`, por defecto), "Infografía vertical" (`800 × 1400 px`), "Hoja A4 Vertical" (`794 × 1123 px`), "Cuadrado / Post" (`1080 × 1080 px`) y "Tamaño personalizado" (`ancho × alto`), recortando visualmente al borde de la mesa de trabajo cualquier porción de elemento que sobresalga (manteniendo el elemento seleccionable y su manejador accesible).
- **FR-003**: El sistema DEBE permitir configurar el color de fondo de la mesa de trabajo, incluyendo la opción de fondo transparente (preservada al exportar en PNG).
- **FR-004**: El sistema DEBE proveer controles de zoom (`+`, `-`, ajustar a pantalla) y desplazamiento del área de trabajo (pan) mediante botón alternador "Mano", `Espacio + arrastrar` o clic central en mouse, y gesto táctil de dos dedos (pellizco/arrastre) en móvil y tablet.
- **FR-005**: El panel izquierdo DEBE organizar por pestañas o secciones la inserción de elementos (por clic/toque o arrastrar y soltar al lienzo):
  - Textos: Título grande, Subtítulo y Cuerpo de texto.
  - Formas: Rectángulo, Rectángulo redondeado, Círculo/Elipse, Triángulo, Estrella, Línea y Flecha.
  - Imágenes: carga desde el dispositivo al almacenamiento local de activos del proyecto y galería de imágenes del proyecto actual para reutilizarlas.
  - Plantillas rápidas: "Lienzo en blanco", "Infografía de Resumen (3 bloques)" y "Portada / Lámina de Exposición", solicitando confirmación si el lienzo ya contiene elementos.
- **FR-006**: El lienzo DEBE permitir seleccionar uno o varios elementos (`Shift+clic` o recuadro de selección), mover la selección mediante arrastre y, cuando haya un único elemento seleccionado, redimensionarlo desde esquinas/bordes y rotarlo mediante un manejador visual dedicado. En elementos de texto, los bordes laterales ajustan el ancho del cuadro (reacomodando saltos de línea) y las esquinas escalan proporcionalmente el tamaño de fuente sincronizado con el inspector.
- **FR-007**: El lienzo DEBE permitir editar el contenido de cualquier elemento de texto directamente sobre el lienzo mediante doble clic (o doble toque), aislando los atajos de borrado mientras la edición inline está activa.
- **FR-008**: El editor DEBE soportar atajos de teclado sobre el elemento o selección múltiple activa (cuando no se edita texto): `Supr`/`Backspace` para eliminar, `Ctrl+D` para duplicar, `Ctrl+Z` / `Ctrl+Y` para deshacer/rehacer y teclas de flecha para desplazar con precisión.
- **FR-009**: El lienzo DEBE mostrar guías visuales suaves (y ajuste opcional) al acercar un elemento al centro horizontal o vertical de la mesa de trabajo.
- **FR-010**: El panel derecho DEBE mostrar la configuración de la mesa de trabajo cuando no hay ningún elemento seleccionado (preajuste, dimensiones manuales y color/transparencia de fondo).
- **FR-011**: Cuando hay un único elemento seleccionado, el panel derecho DEBE mostrar:
  - Propiedades generales: posición (`X`, `Y`), tamaño (`ancho`, `alto`), rotación, opacidad (`0%` a `100%`), acciones de orden de capas (Traer al frente, Subir una capa, Bajar una capa, Enviar al fondo), bloqueo/desbloqueo, duplicación y eliminación.
  - Propiedades de texto: contenido, selector de al menos 5 familias tipográficas limpias (Sans, Serif, Mono, Display, Cursiva), tamaño de fuente, negrita, cursiva, alineación y color.
  - Propiedades de formas, líneas y flechas: color de relleno, color de borde, grosor de borde y radio de esquina (para rectángulos).
  - Propiedades de imágenes: ajuste de proporción, radio de bordes redondeados y color/grosor de marco opcional.
  - Cuando haya múltiples elementos seleccionados, el panel derecho DEBE ocultar las propiedades individuales y mostrar únicamente acciones en lote (duplicar selección, eliminar selección y alinear/deseleccionar).
- **FR-012**: El panel derecho (o su pestaña "Capas") DEBE incluir una lista compacta de capas que permita seleccionar, ocultar/mostrar y reordenar elementos del lienzo.
- **FR-013**: Al exportar (PNG, JPG, JPEG, PDF o HTML), el sistema DEBE capturar únicamente el área exacta de la mesa de trabajo a su resolución real multiplicada por la escala elegida (`1x`, `2x` o `3x`), ocultando automáticamente manejadores de selección, guías y el fondo gris exterior del espacio de trabajo.

### Key Entities *(include if feature involves data)*

- **Mesa de Trabajo (`Artboard`)**: Define el área exportable del proyecto libre (`width`, `height`, `presetId`, `backgroundColor`, `transparentBackground`).
- **Elemento de Lienzo (`CanvasElement`)**: Representa cada objeto visual ubicado en la mesa de trabajo; posee atributos comunes (`id`, `type`, `x`, `y`, `width`, `height`, `rotation`, `opacity`, `visible`, `locked`, `zIndex`) y atributos específicos según su categoría (`text`, `shape`, `line`/`arrow`, `image`).
- **Activo de Imagen (`ProjectAsset`)**: Archivo de imagen subido por el usuario, asociado al proyecto en el almacenamiento local y referenciado por su identificador desde los elementos de imagen y la galería reutilizable.
- **Plantilla Rápida (`CanvaTemplate`)**: Estructura predefinida con dimensiones de mesa de trabajo y colección inicial de elementos listos para instanciar en el lienzo.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Un usuario puede abrir un proyecto `canva`, insertar un título, una forma y una imagen, y verlos persistidos tras recargar el navegador en menos de 60 segundos desde el inicio de la sesión.
- **SC-002**: El 100% de los preajustes de mesa de trabajo (16:9, Infografía, A4, Cuadrado) y las dimensiones personalizadas actualizan el área exportable y se reflejan con exactitud en los archivos exportados a escalas `1x`, `2x` y `3x`.
- **SC-003**: Las exportaciones en PNG, JPG, JPEG, PDF y HTML muestran el 100% del contenido visible dentro de la mesa de trabajo con 0% de artefactos de interfaz (sin manejadores de selección, guías ni fondo gris exterior).
- **SC-004**: Las operaciones de edición sobre el lienzo (mover, redimensionar, rotar, editar texto, cambiar propiedades, reordenar capas y deshacer/rehacer) responden de forma fluida sin pérdida de estado al usar historial de al menos 50 pasos.

## Assumptions

- El almacenamiento local del navegador y el servicio de gestión de imágenes del proyecto ya existentes de entregas anteriores se reutilizarán para guardar el estado serializado del proyecto `canva` y los archivos de imagen subidos.
- La barra superior del editor y el motor universal de exportación (PNG, JPG, JPEG, PDF, HTML) ya están disponibles en el proyecto y aceptan un proveedor de captura limpio para el tipo `canva`.
- Toda la interfaz de usuario, etiquetas, tooltips, mensajes de confirmación y nombres de plantillas/preajustes estarán en español.
- El historial de Deshacer/Rehacer se limita a la sesión activa en memoria (por ejemplo, hasta 50 estados recientes), mientras que el estado final del diseño se persiste automáticamente en el almacenamiento local.
