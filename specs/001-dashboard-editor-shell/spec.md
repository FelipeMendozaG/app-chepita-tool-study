# Feature Specification: Base de la Aplicación, Dashboard de Proyectos, Almacenamiento Local y Editor Shell Responsivo

**Feature Branch**: `001-dashboard-editor-shell`

**Created**: 2026-12-01

**Status**: Draft

**Input**: User description: "Feature 1: Base de la aplicación, Dashboard de proyectos, Almacenamiento Local y Editor Shell responsivo."

## Clarifications

### Session 2026-12-01

- Q: ¿Cómo debe presentarse la navegación principal ("Mis Proyectos", "Guía de Prompts" y "Nuevo Proyecto") en la aplicación? → A: Barra superior limpia en Dashboard y `/prompts` (el editor usa su propia barra superior dedicada).
- Q: ¿Qué debe ocurrir si un usuario abre `/editor/[type]/[id]` cuando el `id` existe, pero el `[type]` de la URL no coincide con el tipo real del proyecto? → A: Mostrar la pantalla de error ("Proyecto no encontrado o tipo inválido") con botón para volver al Dashboard.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Navegación Principal y Creación de Proyectos (Priority: P1)

Un estudiante o usuario abre la aplicación y ve una barra de navegación principal limpia en español con acceso directo a "Mis Proyectos" (Dashboard), "Guía de Prompts" (`/prompts`, con una pantalla informativa lista para futuras funcionalidades) y un botón destacado para "Nuevo Proyecto". Desde el modal "Nuevo Proyecto", el usuario ingresa un título y selecciona uno de los 6 tipos de diagrama disponibles (Mapa Conceptual, Ishikawa, Diagrama de Flujo, Diagrama de Proceso, Canva o Modelo de Negocio (BMC)) y es redirigido automáticamente al espacio de trabajo del editor correspondiente (`/editor/[type]/[id]`).

**Why this priority**: Es el punto de entrada obligatorio de toda la aplicación; sin navegación ni creación de proyectos el usuario no puede iniciar ningún flujo de trabajo.

**Independent Test**: Se puede probar de forma independiente abriendo la aplicación, navegando entre "Mis Proyectos" y "Guía de Prompts", abriendo el modal "Nuevo Proyecto", creando un proyecto con título y tipo, y verificando que se guarda localmente y redirige a `/editor/[type]/[id]`.

**Acceptance Scenarios**:

1. **Given** el usuario está en la aplicación, **When** observa la barra de navegación principal, **Then** ve los enlaces "Mis Proyectos" y "Guía de Prompts" (`/prompts`), además del botón destacado "Nuevo Proyecto", todo en español.
2. **Given** el usuario hace clic en "Guía de Prompts", **When** navega a `/prompts`, **Then** visualiza una pantalla placeholder clara en español preparada para la futura Feature 7, pudiendo volver fácilmente a "Mis Proyectos".
3. **Given** el usuario abre el modal "Nuevo Proyecto", **When** ingresa un título válido, elige uno de los 6 tipos de diagrama y confirma la creación, **Then** el proyecto se persiste localmente en el navegador y la aplicación redirige automáticamente a `/editor/[type]/[id]`.
4. **Given** el usuario intenta confirmar el modal "Nuevo Proyecto" sin título o con solo espacios, **When** envía el formulario, **Then** el sistema muestra una validación clara en español e impide crear un proyecto sin nombre.

---

### User Story 2 - Dashboard de Proyectos, Búsqueda, Filtros y Gestión Local (Priority: P1)

En la ruta principal (`/`), el usuario visualiza una grilla o lista responsiva de todos sus proyectos guardados localmente, con título, tipo de herramienta (badge con color e ícono distintivo), fecha de última modificación y un menú de acciones. Si no existen proyectos aún, ve un estado vacío amigable con accesos rápidos para crear el primero. Además, puede buscar por título, filtrar por tipo de herramienta (Todos, Mapa Conceptual, Ishikawa, Diagrama de Flujo, Diagrama de Proceso, Canva, Modelo de Negocio (BMC)), ejecutar acciones sobre cada proyecto (Abrir, Renombrar, Duplicar, Eliminar con confirmación, Exportar respaldo `.json`) e importar proyectos desde un archivo `.json` válido.

**Why this priority**: Permite al usuario organizar, recuperar, respaldar y administrar sus diagramas sin depender de servidores externos.

**Independent Test**: Se puede probar creando varios proyectos de distintos tipos, filtrando por tipo y buscando por título, renombrando, duplicando, exportando un respaldo `.json`, eliminando con confirmación y volviendo a importar el archivo `.json`.

**Acceptance Scenarios**:

1. **Given** no hay proyectos guardados localmente, **When** el usuario visita `/`, **Then** visualiza un estado vacío amigable en español con accesos rápidos para crear su primer proyecto.
2. **Given** existen múltiples proyectos guardados, **When** el usuario visita `/`, **Then** ve cada proyecto con su título, badge de color e ícono del tipo de herramienta, fecha de última modificación y menú de acciones.
3. **Given** existen proyectos de distintos tipos en el Dashboard, **When** el usuario escribe en el buscador por título o selecciona un filtro de tipo, **Then** la lista se actualiza en tiempo real mostrando solo los proyectos que coinciden con ambos criterios.
4. **Given** el usuario abre el menú de acciones de un proyecto, **When** selecciona "Renombrar", "Duplicar" o "Eliminar" (confirmando el diálogo), **Then** el cambio se refleja inmediatamente en la vista y persiste tras recargar la página.
5. **Given** el usuario exporta un proyecto como respaldo `.json` y luego usa "Importar proyecto (.json)", **When** selecciona un archivo `.json` válido, **Then** el sistema valida la estructura del archivo, lo agrega al almacenamiento local (evitando colisiones de ID) y lo muestra en el Dashboard.
6. **Given** el usuario intenta importar un archivo `.json` malformado o con estructura inválida, **When** lo selecciona en el importador, **Then** el sistema rechaza el archivo y muestra un mensaje de error claro en español sin corromper los datos existentes.

---

### User Story 3 - Cascarón Compartido del Editor Responsivo y Manejo de Errores (Priority: P1)

Al abrir un proyecto en `/editor/[type]/[id]`, el usuario accede a un espacio de trabajo adaptado al tamaño de su pantalla. La barra superior incluye botón para volver al Dashboard, título editable en línea, indicador de estado de guardado ("Guardado" / "Guardando..."), botones de deshacer/rehacer (en estado base) y botón "Exportar" (que abre un modal placeholder para la futura Feature 2). En pantallas de escritorio (`lg+`), se muestra un layout de 3 columnas (panel izquierdo de elementos/herramientas, área central de lienzo con un placeholder indicando el tipo de diagrama cargado, y panel derecho de inspector de propiedades). En tablet y móvil (`< lg`), el lienzo ocupa toda la pantalla y una barra flotante inferior permite abrir el panel de elementos y el inspector de propiedades como drawers desplegables. Si el ID del proyecto no existe en el almacenamiento local, se muestra una pantalla de error clara con un botón para volver al Dashboard.

**Why this priority**: Establece el contenedor responsivo común sobre el cual se construirán todos los editores de diagramas especializados en features posteriores.

**Independent Test**: Se puede probar abriendo un proyecto existente en escritorio y móvil/tablet, editando el título en línea (observando la transición "Guardando..." → "Guardado" y su persistencia al recargar), abriendo el modal de "Exportar", abriendo los drawers en vista móvil, y navegando a un ID inexistente para verificar la pantalla de error.

**Acceptance Scenarios**:

1. **Given** el usuario abre un proyecto existente en `/editor/[type]/[id]` en escritorio (`lg+`), **When** carga la vista, **Then** visualiza la barra superior y un layout de 3 columnas: panel izquierdo de elementos/herramientas, área central de lienzo (indicando el tipo de diagrama cargado) y panel derecho de inspector de propiedades.
2. **Given** el usuario abre el editor en móvil o tablet (`< lg`), **When** carga la vista, **Then** el lienzo ocupa toda la pantalla y se muestra una barra flotante inferior con botones para desplegar los paneles de elementos e inspector como drawers.
3. **Given** el usuario edita el título en línea en la barra superior del editor, **When** modifica el texto, **Then** el indicador muestra "Guardando..." durante el guardado diferido y cambia a "Guardado" al persistirse en el almacenamiento local.
4. **Given** el usuario hace clic en "Exportar" en la barra superior, **When** se activa la acción, **Then** se abre un modal placeholder en español indicando que las opciones completas de exportación estarán disponibles próximamente.
5. **Given** el usuario navega a `/editor/[type]/[id]` con un `id` inexistente en el almacenamiento local (o un `type` no válido), **When** la página intenta cargar el proyecto, **Then** muestra un mensaje de error claro en español con un botón para volver al Dashboard (`/`).

---

### Edge Cases

- ¿Qué ocurre si el usuario ingresa a `/editor/[type]/[id]` donde el `id` existe pero el `[type]` de la URL no coincide con el tipo real del proyecto guardado (o el `type` es inválido)? El sistema muestra la pantalla de error ("Proyecto no encontrado o tipo inválido") con botón para volver al Dashboard.
- ¿Qué ocurre si se importa un proyecto `.json` cuyo ID ya existe en el almacenamiento local? El sistema debe generar un nuevo identificador único al importarlo para no sobrescribir accidentalmente el proyecto existente.
- ¿Qué ocurre si el usuario cierra o recarga la pestaña inmediatamente después de renombrar un proyecto en línea? El guardado automático con debounce debe ejecutarse en un tiempo breve y también dispararse al perder el foco (`onBlur`) o confirmar con `Enter` para evitar pérdida de cambios.
- ¿Qué ocurre si el almacenamiento local del navegador no está disponible (por ejemplo, modo privado restrictivo o cuota excedida)? El sistema debe mostrar una notificación comprensible en español en lugar de fallar silenciosamente.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: El sistema MUST proveer una barra de navegación superior limpia en el Dashboard (`/`) y en `/prompts` con enlaces en español a "Mis Proyectos" (`/`), "Guía de Prompts" (`/prompts`) y un botón destacado para abrir el flujo de "Nuevo Proyecto"; la vista del editor (`/editor/[type]/[id]`) MUST usar su propia barra superior dedicada sin duplicar la navegación principal.
- **FR-002**: La ruta `/prompts` MUST renderizar una pantalla placeholder limpia en español preparada para la futura Feature 7.
- **FR-003**: El Dashboard (`/`) MUST mostrar todos los proyectos almacenados localmente en el navegador en una grilla o lista responsiva, presentando para cada proyecto: título, tipo de herramienta (badge con color e ícono distintivo), fecha de última modificación y menú de acciones.
- **FR-004**: El Dashboard MUST incluir un buscador por título y un filtro por tipo de herramienta con las opciones: Todos, Mapa Conceptual, Ishikawa, Diagrama de Flujo, Diagrama de Proceso, Canva y Modelo de Negocio (BMC).
- **FR-005**: Cuando no existan proyectos guardados (o cuando una búsqueda/filtro no arroje resultados), el Dashboard MUST mostrar un estado vacío amigable en español; cuando no haya proyectos creados, debe incluir accesos rápidos para crear el primero.
- **FR-006**: El modal "Nuevo Proyecto" MUST permitir ingresar un título (validando que no esté vacío) y elegir exactamente uno de los 6 tipos de diagrama soportados, persistiendo el proyecto localmente y redirigiendo a `/editor/[type]/[id]`.
- **FR-007**: Cada proyecto en el Dashboard MUST ofrecer las acciones: Abrir, Renombrar, Duplicar, Eliminar (previa confirmación mediante diálogo) y Exportar respaldo (`.json`).
- **FR-008**: El Dashboard MUST incluir un botón "Importar proyecto (.json)" que lea un archivo local, valide su esquema y contenido requerido, y lo agregue al almacenamiento local con un identificador único sin sobrescribir proyectos existentes.
- **FR-009**: Toda la persistencia de proyectos y metadatos MUST realizarse exclusivamente de forma local en el navegador sin llamadas a servidores externos.
- **FR-010**: La ruta `/editor/[type]/[id]` MUST renderizar una barra superior con: botón de retorno al Dashboard, título editable en línea con guardado automático con debounce, indicador de estado de guardado ("Guardado" / "Guardando..."), botones de deshacer/rehacer en estado base y botón "Exportar" que abra un modal placeholder para la Feature 2.
- **FR-011**: En pantallas de escritorio (`lg+`), el editor MUST presentar un layout de 3 columnas: panel izquierdo de elementos/herramientas, área central de lienzo (con placeholder indicando el tipo de diagrama cargado) y panel derecho de inspector de propiedades.
- **FR-012**: En tablet y móvil (`< lg`), el editor MUST mostrar el área central del lienzo a pantalla completa e incluir una barra flotante inferior con controles para abrir el panel de elementos y el inspector de propiedades como drawers desplegables.
- **FR-013**: Si el identificador del proyecto en `/editor/[type]/[id]` no existe en el almacenamiento local, o si el `[type]` de la URL es inválido o no coincide con el tipo guardado del proyecto, el editor MUST mostrar una pantalla de error clara en español ("Proyecto no encontrado o tipo inválido") con un botón para volver al Dashboard (`/`).
- **FR-014**: Toda la interfaz visible (etiquetas, botones, placeholders, diálogos, mensajes de validación y errores) MUST estar redactada en español.

### Key Entities *(include if feature involves data)*

- **Project (Proyecto)**: Representa un diagrama guardado localmente. Atributos clave: identificador único (`id`), título (`title`), tipo de diagrama (`type`: `concept-map`, `ishikawa`, `flowchart`, `process`, `canva`, `bmc`), fecha de creación (`createdAt`), fecha de última modificación (`updatedAt`) y contenido serializable del diagrama (`data` / versión de esquema).
- **DiagramType (Tipo de Diagrama)**: Catálogo cerrado de las 6 herramientas soportadas, cada una con identificador de ruta, nombre visible en español, ícono asociado y color de badge.
- **ProjectBackup (Respaldo JSON)**: Estructura de exportación/importación local que encapsula la versión de formato y los datos completos del proyecto para validación segura al importar.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Un usuario puede crear un nuevo proyecto desde el Dashboard y llegar al editor cargado en menos de 3 interacciones (clic en "Nuevo Proyecto", ingreso de título/selección de tipo, confirmación).
- **SC-002**: El 100% de los proyectos creados, renombrados, duplicados o importados permanecen disponibles tras recargar completamente el navegador sin conexión a red.
- **SC-003**: La búsqueda por título y el filtrado por tipo en el Dashboard actualizan los resultados visibles de forma inmediata (menos de 100 ms percibidos para listas locales típicas).
- **SC-004**: El editor es completamente usable sin desbordamiento horizontal tanto en escritorio (`>= 1024px`, 3 columnas) como en móvil (`375px`, lienzo completo + drawers inferiores).
- **SC-005**: El 100% de los archivos de respaldo `.json` exportados desde el Dashboard pueden reimportarse exitosamente como nuevos proyectos válidos, y el 100% de los archivos inválidos son rechazados con mensaje en español sin pérdida de datos.

## Assumptions

- Los tipos de diagrama se identifican en las rutas mediante slugs consistentes en inglés o español (por ejemplo: `concept-map`, `ishikawa`, `flowchart`, `process`, `canva`, `bmc`), mientras que todas las etiquetas visibles al usuario se muestran en español.
- El guardado automático con debounce en el editor aplica inicialmente al título editable en línea (y deja preparado el contrato de estado para que las Features 3–6 conecten los nodos, aristas y propiedades del lienzo).
- Los botones de deshacer/rehacer en el cascarón del editor se muestran en estado base (deshabilitados o con historial vacío) hasta que los lienzos de las Features 3–6 registren acciones.
- La pantalla `/prompts` y el modal "Exportar" del editor son placeholders funcionales limpios que serán completados en las Features 7 y 2 respectivamente.
