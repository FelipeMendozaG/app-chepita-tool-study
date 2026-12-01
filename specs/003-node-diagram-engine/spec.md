# Feature Specification: Motor de Nodos Interactivo para Mapas Conceptuales y Diagramas de Flujo

**Feature Branch**: `003-node-diagram-engine`

**Created**: 2026-12-01

**Status**: Draft

**Input**: User description: "Feature 3: Motor de Nodos interactivo para Mapas Conceptuales y Diagramas de Flujo."

## Clarifications

### Session 2026-12-01

- Q: ¿Qué debe ocurrir si el usuario intenta exportar un Mapa Conceptual o Diagrama de Flujo que no tiene ningún nodo en el lienzo? → A: Mostrar un aviso en español indicando que debe haber al menos un nodo para exportar.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Creación, Conexión y Edición en el Lienzo con Autoguardado e Historial (Priority: P1)

Al abrir un proyecto de **Mapa Conceptual** o **Diagrama de Flujo** en el editor, el lienzo de muestra se reemplaza por un espacio de trabajo interactivo de nodos y conectores. En el panel izquierdo (o drawer de Elementos en móvil), el usuario ve las formas correspondientes al tipo de diagrama: para Mapa Conceptual (*Concepto Principal*, *Concepto Secundario*, *Subconcepto*, *Nota/Ejemplo*, más la opción *"Insertar estructura inicial de tema"*); para Diagrama de Flujo (*Inicio/Fin*, *Proceso*, *Decisión*, *Entrada/Salida*, *Conector/Referencia*, *Nota*). Puede arrastrar y soltar elementos al lienzo o tocarlos/hacer clic para insertarlos en el centro visible. Dentro del lienzo puede mover, redimensionar, seleccionar uno o varios nodos, conectar sus 4 lados, editar texto con doble clic en nodos y conectores, duplicar (`Ctrl+D`), eliminar (`Supr`/`Backspace`), usar Deshacer/Rehacer (`Ctrl+Z` / `Ctrl+Y` o `Cmd+Z` / `Cmd+Shift+Z`) y observar el autoguardado con debounce (`"Guardando..."` → `"Guardado"`).

**Why this priority**: Es la funcionalidad central que convierte el cascarón del editor en una herramienta real de estudio y diagramación persistente.

**Independent Test**: Abrir un proyecto de Mapa Conceptual y uno de Diagrama de Flujo, insertar nodos por clic y arrastrando, conectar dos nodos, editar texto con doble clic en nodo y arista, usar Deshacer/Rehacer, recargar la página y comprobar que el diagrama completo persiste localmente.

**Acceptance Scenarios**:

1. **Given** el usuario abre un proyecto de tipo Mapa Conceptual o Diagrama de Flujo, **When** carga el editor, **Then** el lienzo muestra el motor interactivo de nodos con la paleta específica de su tipo en el panel izquierdo, controles de zoom (+, -, ajustar vista), cuadrícula y minimapa en escritorio.
2. **Given** el usuario está en escritorio o móvil, **When** arrastra un elemento de la paleta al lienzo o hace clic/toca sobre él, **Then** el nodo se inserta en la posición soltada o en el centro visible del lienzo.
3. **Given** el usuario está en un Mapa Conceptual, **When** pulsa *"Insertar estructura inicial de tema"*, **Then** se agrega automáticamente un concepto central con 3 ramas conectadas listas para editar.
4. **Given** hay nodos en el lienzo, **When** el usuario arrastra desde cualquiera de los 4 puntos de conexión de un nodo hacia otro, **Then** se crea una conexión entre ambos nodos.
5. **Given** existe un nodo o una conexión en el lienzo, **When** el usuario hace doble clic sobre el nodo o sobre el conector, **Then** puede editar su texto o palabra de enlace directamente en línea.
6. **Given** el usuario realiza cambios en el diagrama (mover, crear, editar, conectar, eliminar o duplicar con `Ctrl+D`), **When** usa los botones Deshacer/Rehacer o los atajos de teclado, **Then** el estado del diagrama retrocede o avanza paso a paso y se guarda automáticamente en el almacenamiento local tras un breve debounce (~500 ms).

---

### User Story 2 - Inspector de Propiedades Contextual (Lienzo, Nodo y Conexión) (Priority: P1)

El panel derecho (o drawer de Inspector en móvil/tablet) se adapta dinámicamente a lo que el usuario tenga seleccionado. Sin selección, permite configurar el lienzo (mostrar/ocultar cuadrícula, activar/desactivar ajuste magnético a la cuadrícula y estilo de línea por defecto). Con un nodo seleccionado, permite editar texto/contenido, cambiar su forma/tipo, color de relleno (paleta rápida + selector libre), color y grosor de borde, color de texto, tamaño de fuente y alineación. Con una conexión seleccionada, permite editar su etiqueta (palabra de enlace), tipo de trazo (curva bezier, ortogonal/paso o recta), línea sólida o punteada, dirección de flecha (sin flecha, al final o bidireccional), color y grosor.

**Why this priority**: Permite personalizar la jerarquía visual, simbología y legibilidad tanto en mapas conceptuales como en diagramas de flujo sin abandonar el editor.

**Independent Test**: Sin selección, alternar cuadrícula y snap-to-grid; seleccionar un nodo y cambiar forma, relleno, borde y tipografía; seleccionar una arista y cambiar etiqueta, trazo, punteado y dirección de flecha, verificando que todos los cambios se reflejen en el lienzo y se guarden automáticamente.

**Acceptance Scenarios**:

1. **Given** no hay ningún elemento seleccionado en el lienzo, **When** el usuario abre el Inspector, **Then** ve las opciones del lienzo: mostrar/ocultar cuadrícula, activar/desactivar ajuste magnético (*snap-to-grid*) y estilo de línea por defecto para nuevas conexiones.
2. **Given** el usuario selecciona un nodo, **When** modifica el texto, la forma/tipo, el color de relleno, el borde, el color/tamaño de texto o la alineación desde el Inspector, **Then** el nodo actualiza su apariencia en tiempo real y registra el cambio en el historial y autoguardado.
3. **Given** el usuario selecciona una conexión, **When** cambia su etiqueta, tipo de trazo (bezier, ortogonal, recta), estilo (sólida o punteada), dirección de flecha (ninguna, al final, bidireccional), color o grosor, **Then** la arista se actualiza inmediatamente en el lienzo.

---

### User Story 3 - Exportación Limpia Encuadrada Automáticamente (Priority: P1)

Al hacer clic en "Exportar" en la barra superior desde un Mapa Conceptual o Diagrama de Flujo, el motor se integra con el sistema de exportación universal existente (Feature 2). El diagrama exportado en PNG, JPG, JPEG, PDF o HTML autocontenido se encuadra automáticamente alrededor de todos los nodos existentes, excluyendo controles de zoom, minimapa, manijas de redimensión y bordes de selección activos.

**Why this priority**: Garantiza que el resultado descargado tenga calidad de entrega profesional sin ruido visual de la interfaz de edición.

**Independent Test**: Crear un diagrama con varios nodos y conexiones, dejar un nodo seleccionado con controles visibles en pantalla, abrir el Modal de Exportación y verificar en la vista previa y en los archivos descargados que el diagrama aparece centrado/encuadrado sin UI del editor.

**Acceptance Scenarios**:

1. **Given** el usuario tiene nodos distribuidos en el lienzo y deja un nodo seleccionado, **When** abre el Modal de Exportación, **Then** la vista previa muestra el diagrama completo encuadrado automáticamente alrededor de todos los nodos, sin controles de zoom, minimapa ni selecciones activas.
2. **Given** el usuario exporta en PNG, JPG, JPEG, PDF o HTML, **When** descarga y abre el archivo generado, **Then** todos los nodos, formas, textos, colores y conectores con sus etiquetas aparecen nítidos y completos.

---

### Edge Cases

- ¿Qué ocurre si el usuario presiona `Supr`/`Backspace` o `Ctrl+D` mientras está escribiendo dentro de un campo de texto del Inspector, del título de la barra superior o en la edición rápida de un nodo/arista? Los atajos del lienzo NO deben interceptar la edición de texto ni eliminar nodos por accidente.
- ¿Qué ocurre si el usuario intenta exportar un lienzo vacío (0 nodos)? El sistema muestra un aviso claro en español indicando que debe agregar al menos un nodo antes de exportar, evitando generar archivos en blanco.
- ¿Qué ocurre si el usuario inserta la *"estructura inicial de tema"* cuando ya existen otros nodos en el lienzo? La plantilla debe agregarse en el área visible o desplazada sin sobrescribir ni borrar los nodos ya existentes, y debe poder deshacerse con un solo `Deshacer` (`Ctrl+Z`).
- ¿Qué ocurre si el usuario cambia entre nodos seleccionados rápidamente mientras edita en el Inspector? Los cambios deben aplicarse exclusivamente al nodo correspondiente y sincronizarse con el historial sin mezclar propiedades entre nodos.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Cuando el proyecto abierto en `/editor/[type]/[id]` sea de tipo Mapa Conceptual o Diagrama de Flujo, el sistema MUST cargar el Motor de Nodos interactivo en lugar del lienzo placeholder de muestra.
- **FR-002**: El motor MUST conectar los botones Deshacer/Rehacer de la barra superior y los atajos `Ctrl+Z` / `Ctrl+Y` (y `Cmd+Z` / `Cmd+Shift+Z`) al historial real de acciones del diagrama, sin interferir cuando el foco esté dentro de campos de edición de texto.
- **FR-003**: Toda modificación del diagrama (nodos, aristas, estilos y configuración del lienzo) MUST persistirse automáticamente en el almacenamiento local del navegador con debounce (~500 ms), reflejando los estados `"Guardando..."` y `"Guardado"` en la barra superior.
- **FR-004**: El panel izquierdo (y su drawer en móvil/tablet) MUST permitir insertar elementos al lienzo tanto por arrastrar y soltar (*drag & drop*) como por clic/toque directo (insertando en el centro visible del lienzo).
- **FR-005**: Para **Mapa Conceptual**, la paleta MUST incluir los tipos de nodo: *Concepto Principal*, *Concepto Secundario*, *Subconcepto* y *Nota/Ejemplo*, además de la acción rápida *"Insertar estructura inicial de tema"* (1 concepto central + 3 ramas conectadas).
- **FR-006**: Para **Diagrama de Flujo**, la paleta MUST incluir los tipos de nodo con simbología estándar: *Inicio/Fin* (óvalo/estadio), *Proceso* (rectángulo), *Decisión* (rombo), *Entrada/Salida* (paralelogramo), *Conector/Referencia* (círculo) y *Nota*.
- **FR-007**: El lienzo MUST permitir mover nodos, redimensionar nodos libremente, seleccionar uno o múltiples nodos, eliminar elementos seleccionados (`Supr`/`Backspace`) y duplicar nodos seleccionados (`Ctrl+D`).
- **FR-008**: Todo nodo MUST exponer puntos de conexión en sus 4 lados (arriba, derecha, abajo, izquierda) para crear conexiones arrastrando hacia otro nodo.
- **FR-009**: El usuario MUST poder editar texto rápidamente mediante doble clic sobre cualquier nodo o sobre cualquier conexión/arista (palabras de enlace o etiquetas de decisión como `"Sí"` / `"No"`).
- **FR-010**: El lienzo MUST ofrecer controles de zoom (`+`, `-`, ajustar vista a pantalla), cuadrícula de fondo con ajuste magnético opcional (*snap-to-grid*) y minimapa visible en escritorio (`lg+`).
- **FR-011**: El Inspector (panel derecho / drawer móvil) MUST mostrar:
  - Sin selección: configuración del lienzo (mostrar/ocultar cuadrícula, activar/desactivar *snap-to-grid*, estilo de línea por defecto).
  - Con un nodo seleccionado: edición de texto/contenido, forma/tipo, color de relleno (paleta rápida + selector libre), color y grosor de borde, color de texto, tamaño de fuente y alineación.
  - Con una conexión seleccionada: etiqueta, tipo de trazo (bezier, ortogonal/paso, recta), línea sólida o punteada, dirección de flecha (sin flecha, al final, bidireccional), color y grosor.
- **FR-012**: El motor MUST registrarse en el sistema de exportación universal (Feature 2) para exportar el diagrama completo encuadrado automáticamente alrededor de todos los nodos en PNG, JPG, JPEG, PDF y HTML, excluyendo controles de zoom, minimapa, handles y selecciones activas; si el lienzo tiene 0 nodos, MUST mostrar un aviso en español indicando que se requiere al menos un nodo para exportar.
- **FR-013**: Toda la UI del motor (paleta, inspector, controles, atajos/tooltips y mensajes) MUST estar redactada en español y respetar las fronteras client-only sin renderizado en servidor.

### Key Entities *(include if feature involves data)*

- **DiagramNode (Nodo)**: Elemento visual del diagrama con identificador, tipo/forma, posición `(x, y)`, dimensiones `(width, height)`, texto/etiqueta y propiedades de estilo (relleno, borde, grosor de borde, color de texto, tamaño de fuente, alineación).
- **DiagramEdge (Conexión / Arista)**: Enlace entre dos nodos (`source`, `target`, puntos de conexión opcionales) con etiqueta opcional, tipo de trazo (`bezier | step | straight`), patrón (`solid | dashed`), dirección de flecha (`none | end | both`), color y grosor.
- **CanvasSettings (Configuración del Lienzo)**: Preferencias persistidas del proyecto (`showGrid`, `snapToGrid`, `defaultEdgeType`).
- **NodeDiagramData (Contenido Serializado)**: Estructura almacenada en `ProjectRecord.data` que agrupa nodos, aristas y configuración del lienzo.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Un usuario puede construir un mapa conceptual de 4 nodos conectados usando *"Insertar estructura inicial de tema"* o inserción directa, editar sus textos y palabras de enlace, y verlo guardado localmente en menos de 1 minuto.
- **SC-002**: El 100% de los cambios (posición, tamaño, texto, estilos, aristas y configuración del lienzo) persisten tras recargar completamente la página sin conexión a internet.
- **SC-003**: Deshacer y Rehacer restauran exactamente los estados anteriores y posteriores en el 100% de las operaciones de creación, movimiento, edición, estilo, conexión y eliminación.
- **SC-004**: El 100% de las exportaciones (PNG, JPG, JPEG, PDF y HTML) generadas desde el motor muestran únicamente el diagrama encuadrado, sin controles de zoom, minimapa ni selecciones activas.
- **SC-005**: El editor de nodos es completamente operable tanto con ratón/teclado en escritorio (`>= 1024px`) como mediante toque/drawers en móvil (`375px`).

## Assumptions

- En la aplicación existente (Feature 1), Mapa Conceptual y Diagrama de Flujo utilizan los slugs de ruta cerrados `concept-map` y `flowchart` (referidos en la descripción de la feature como `'conceptual'` y `'flujo'`).
- Cuando un proyecto de tipo `concept-map` o `flowchart` tiene `ProjectRecord.data` vacío (`{}`), el motor inicializa un lienzo limpio con valores por defecto para `nodes: []`, `edges: []` y `canvasSettings` (`showGrid: true`, `snapToGrid: false`, `defaultEdgeType: "bezier"` para Mapa Conceptual o `"step"` para Diagrama de Flujo).
- La edición de múltiples nodos seleccionados simultáneamente permite moverlos, eliminarlos (`Supr`/`Backspace`) y duplicarlos (`Ctrl+D`), mientras que el Inspector detallado de propiedades se muestra cuando hay exactamente un nodo o una conexión seleccionada.
