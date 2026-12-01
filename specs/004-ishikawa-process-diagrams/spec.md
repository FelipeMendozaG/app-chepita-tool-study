# Feature Specification: Diagramas de Ishikawa Personalizados y Diagramas de Proceso sobre el Motor de Nodos

**Feature Branch**: `004-ishikawa-process-diagrams`

**Created**: 2026-12-01

**Status**: Draft

**Input**: User description: "Feature 4: Diagramas de Ishikawa personalizados y Diagramas de Proceso sobre el Motor de Nodos."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Diagrama de Ishikawa Editable con Plantilla 6M, 4P y Categorías Dinámicas (Priority: P1)

Cuando el usuario abre por primera vez un proyecto vacío de tipo **Ishikawa**, el editor carga automáticamente el motor interactivo con una estructura clásica de Espina de Pescado **6M** (*Método*, *Maquinaria*, *Mano de Obra*, *Materiales*, *Medición* y *Medio Ambiente*) conectada a una espina central horizontal y a la *"Cabeza del Problema / Efecto"* ubicada a la derecha. Cada elemento (títulos, causas, colores, formas, posición, grosor y color de espinas) es 100% editable, eliminable o ampliable. En el panel izquierdo (o drawer móvil), el usuario dispone de elementos arrastrables/clicables (*Cabeza de Problema (Efecto)*, *Categoría / Espina Principal*, *Causa Primaria*, *Subcausa*, *Nota*), plantillas rápidas (*"Estructura 6M (Clásica)"* y *"Estructura 4P / Servicios"* con confirmación si el lienzo ya tiene contenido) y el botón de acción rápida **"+ Agregar categoría"**, que inserta una nueva categoría alternando arriba y abajo conectada a la espina central.

**Why this priority**: Permite a estudiantes y profesionales analizar causas raíz desde el primer segundo con una estructura profesional totalmente personalizable, sin partir desde cero.

**Independent Test**: Crear un proyecto nuevo de tipo Ishikawa, verificar que carga automáticamente la estructura 6M completa, editar textos y estilos de espinas/nodos, pulsar "+ Agregar categoría" para verificar la inserción alternada arriba/abajo, probar el cambio a plantilla 4P con confirmación y confirmar que todo persiste tras recargar y se exporta limpio.

**Acceptance Scenarios**:

1. **Given** el usuario crea o abre por primera vez un proyecto de **Ishikawa** sin contenido previo, **When** carga el editor, **Then** aparece automáticamente la estructura clásica 6M conectada a la espina central horizontal y a la "Cabeza del Problema / Efecto" a la derecha.
2. **Given** el usuario está en un diagrama de Ishikawa, **When** hace doble clic en cualquier nodo/espina o usa el Inspector derecho, **Then** puede editar libremente textos, colores, formas, posición, grosor y estilo de las espinas, así como eliminar o agregar elementos.
3. **Given** el usuario pulsa **"+ Agregar categoría"** en el panel izquierdo, **When** se ejecuta la acción, **Then** se inserta una nueva categoría conectada a la espina central alternando su ubicación arriba y abajo respecto a las anteriores.
4. **Given** el lienzo de Ishikawa ya contiene nodos, **When** el usuario selecciona una plantilla rápida (*"Estructura 6M (Clásica)"* o *"Estructura 4P / Servicios"*), **Then** el sistema solicita confirmación en español antes de reemplazar el diagrama actual; si confirma, la reemplaza y permite deshacerlo con Deshacer (`Ctrl+Z`).

---

### User Story 2 - Diagrama de Proceso con Simbología Especializada, Carriles (Swimlanes) y Flujo Base (Priority: P1)

Al abrir un proyecto de tipo **Diagrama de Proceso**, el motor interactivo carga la paleta especializada en el panel izquierdo (o drawer móvil): *Evento Inicio*, *Evento Fin*, *Actividad / Tarea*, *Subproceso* (doble borde vertical), *Decisión / Compuerta*, *Documento / Entregable*, *Base de Datos / Almacenamiento* (cilindro), *Espera / Demora* (forma D), *Operación Manual* y *Contenedor de Fase / Carril* (Swimlane redimensionable con título editable para agrupar responsables o etapas). También cuenta con la plantilla rápida *"Insertar flujo de proceso base (3 etapas)"*. Los Contenedores de Fase / Carril permanecen siempre en la capa de fondo detrás de los nodos para que el usuario pueda arrastrar actividades y documentos dentro de cada etapa sin ocultarse.

**Why this priority**: Habilita la documentación formal de procesos operativos y flujos por etapas/responsables con simbología estándar y carriles visuales.

**Independent Test**: Abrir un proyecto de Diagrama de Proceso, insertar un Contenedor de Fase / Carril y arrastrar dentro actividades, documentos, subprocesos y bases de datos verificando que los nodos quedan visibles encima del carril; probar la plantilla de 3 etapas y verificar autoguardado y exportación.

**Acceptance Scenarios**:

1. **Given** el usuario abre un proyecto de **Diagrama de Proceso**, **When** inspecciona el panel izquierdo, **Then** encuentra los 10 elementos especializados (incluyendo Subproceso, Documento, Base de Datos, Espera/Demora, Operación Manual y Contenedor de Fase / Carril) y la acción *"Insertar flujo de proceso base (3 etapas)"*.
2. **Given** existe un *Contenedor de Fase / Carril* en el lienzo, **When** el usuario arrastra actividades, documentos o decisiones sobre él, **Then** el carril permanece detrás en la capa de fondo manteniendo los nodos completamente visibles e interactivos encima.
3. **Given** el usuario pulsa *"Insertar flujo de proceso base (3 etapas)"*, **When** confirma la acción (con confirmación si ya hay contenido), **Then** se genera un flujo inicial organizado en 3 etapas conectadas listas para editar.

---

### User Story 3 - Personalización Completa en el Inspector, Historial y Exportación Universal (Priority: P1)

Tanto en **Ishikawa** como en **Diagrama de Proceso**, el usuario reutiliza el Inspector derecho (o drawer móvil), el historial Deshacer/Rehacer, el autoguardado en almacenamiento local y la exportación universal (PNG, JPG, JPEG, PDF y HTML autocontenido). Al seleccionar cualquier nodo o conector puede personalizar texto, título, forma, relleno, borde, tipografía y estilo de línea/flecha. Al seleccionar un *Contenedor de Fase / Carril*, el Inspector permite personalizar específicamente el **título de la fase**, el **color de cabecera**, el **color de fondo suave** y el **borde**.

**Why this priority**: Mantiene una experiencia unificada en toda la aplicación y garantiza que los nuevos diagramas se guarden y exporten con la misma calidad que el resto de herramientas.

**Independent Test**: Seleccionar un Contenedor de Fase / Carril y cambiar su título, color de cabecera, color de fondo suave y borde en el Inspector; deshacer/rehacer cambios; exportar en PNG/PDF/HTML verificando que carriles, espinas y símbolos se renderizan correctamente.

**Acceptance Scenarios**:

1. **Given** el usuario selecciona un *Contenedor de Fase / Carril* en un Diagrama de Proceso, **When** abre el Inspector derecho, **Then** puede editar el título de la fase, el color de la cabecera, el color de fondo suave y el borde (color/grosor), viéndolo reflejado al instante.
2. **Given** el usuario realiza ediciones en un diagrama de Ishikawa o de Proceso, **When** usa Deshacer/Rehacer (`Ctrl+Z`/`Ctrl+Y`) o recarga la página, **Then** el historial y el autoguardado local restauran el estado exacto.
3. **Given** el usuario pulsa **Exportar** en cualquiera de los dos tipos de proyecto, **When** genera PNG, JPG, JPEG, PDF o HTML, **Then** el resultado muestra las espinas, carriles, símbolos y conectores encuadrados limpiamente sin controles de edición.

---

### Edge Cases

- ¿Qué ocurre si el usuario elimina todos los nodos de un proyecto de Ishikawa y luego recarga la página? La plantilla automática 6M debe cargarse únicamente cuando el proyecto es nuevo o nunca ha sido inicializado en el motor, no reinyectarse por la fuerza si el usuario vació intencionalmente un diagrama ya guardado (aunque siempre puede volver a cargarla desde la paleta).
- ¿Qué ocurre si el usuario pulsa *"Estructura 6M (Clásica)"*, *"Estructura 4P / Servicios"* o *"Insertar flujo de proceso base (3 etapas)"* cuando el lienzo ya tiene elementos? Debe mostrarse un diálogo de confirmación en español para evitar pérdida accidental de trabajo.
- ¿Qué ocurre si el usuario mueve o redimensiona un *Contenedor de Fase / Carril* que tiene nodos colocados visualmente encima? El carril debe permanecer en la capa inferior (`z-index` detrás de los nodos) sin bloquear la selección ni el arrastre de los nodos ubicados encima.
- ¿Qué ocurre si en Ishikawa el usuario borra la espina central o la cabeza del problema y luego pulsa **"+ Agregar categoría"**? El sistema debe crear la categoría igual en una posición válida sin fallar ni generar errores, conectándola a la espina central si sigue presente.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Cuando el proyecto abierto en `/editor/[type]/[id]` sea de tipo **Ishikawa** (`ishikawa`) o **Diagrama de Proceso** (`process`), el sistema MUST cargar el Motor de Nodos interactivo conectado al historial Undo/Redo, autoguardado debounced en almacenamiento local y exportación universal (PNG, JPG, JPEG, PDF, HTML).
- **FR-002**: Al abrir por primera vez un proyecto vacío (no inicializado) de tipo **Ishikawa**, el sistema MUST cargar automáticamente una estructura editable de Espina de Pescado **6M** (*Método*, *Maquinaria*, *Mano de Obra*, *Materiales*, *Medición*, *Medio Ambiente*) conectada a una espina central horizontal y a la *"Cabeza del Problema / Efecto"* a la derecha.
- **FR-003**: Todos los elementos del diagrama de Ishikawa (títulos, textos, colores, formas, posición, grosor y color de espinas, categorías y causas) MUST ser editables, agregables y eliminables libremente.
- **FR-004**: La paleta izquierda de **Ishikawa** MUST incluir elementos arrastrables/clicables: *Cabeza de Problema (Efecto)*, *Categoría / Espina Principal*, *Causa Primaria*, *Subcausa* y *Nota*.
- **FR-005**: La paleta de **Ishikawa** MUST incluir las plantillas rápidas *"Estructura 6M (Clásica)"* y *"Estructura 4P / Servicios (Personas, Procesos, Políticas, Planta)"* (con diálogo de confirmación en español si el lienzo ya contiene elementos) y el botón de acción rápida **"+ Agregar categoría"** que inserte una categoría alternando arriba/abajo conectada a la espina central.
- **FR-006**: La paleta izquierda de **Diagrama de Proceso** MUST incluir los elementos arrastrables/clicables: *Evento Inicio*, *Evento Fin*, *Actividad / Tarea*, *Subproceso* (doble borde vertical), *Decisión / Compuerta*, *Documento / Entregable*, *Base de Datos / Almacenamiento* (cilindro), *Espera / Demora* (forma D), *Operación Manual* y *Contenedor de Fase / Carril* (Swimlane redimensionable con título editable).
- **FR-007**: La paleta de **Diagrama de Proceso** MUST incluir la plantilla rápida *"Insertar flujo de proceso base (3 etapas)"* (con confirmación si ya hay elementos en el lienzo).
- **FR-008**: Todo *Contenedor de Fase / Carril* MUST renderizarse siempre en una capa de fondo detrás de los nodos normales y conectores para permitir arrastrar y editar actividades y documentos encima sin quedar ocultos.
- **FR-009**: El Inspector derecho (y drawer móvil) MUST reutilizarse para personalizar texto, título, forma, color de relleno, color y grosor de borde, color/tamaño/alineación de texto y estilos de conectores en ambos tipos de diagrama.
- **FR-010**: Cuando el elemento seleccionado sea un *Contenedor de Fase / Carril*, el Inspector MUST permitir personalizar el título de la fase, color de cabecera, color de fondo suave y color/grosor de borde.
- **FR-011**: Toda la interfaz, plantillas iniciales, confirmaciones y etiquetas MUST estar redactadas en español y ejecutarse 100% en el cliente.

### Key Entities *(include if feature involves data)*

- **IshikawaNodeShapes**: Extensión del catálogo de formas para Ishikawa (*Cabeza de Problema*, *Categoría / Espina Principal*, *Causa Primaria*, *Subcausa*, *Nota* y ancla/espina central).
- **ProcessNodeShapes**: Extensión del catálogo de formas para Procesos (*Evento Inicio*, *Evento Fin*, *Actividad / Tarea*, *Subproceso*, *Decisión / Compuerta*, *Documento / Entregable*, *Base de Datos*, *Espera / Demora*, *Operación Manual*, *Contenedor de Fase / Carril*).
- **SwimlaneStyleData**: Propiedades específicas opcionales del Contenedor de Fase / Carril (`headerColor`, `backgroundColor`, `borderColor`, `borderWidth`, `label`).
- **DiagramInitializationFlag**: Bandera serializada en `NodeDiagramData` (`initialized?: boolean`) que distingue un proyecto recién creado (que dispara la carga automática 6M en Ishikawa) de un proyecto ya editado o vaciado intencionalmente.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Un usuario que crea un nuevo proyecto de Ishikawa visualiza la estructura completa 6M lista para editar en menos de 1 segundo al abrir el editor, sin pasos manuales adicionales.
- **SC-002**: El 100% de las categorías agregadas mediante **"+ Agregar categoría"** se alternan correctamente arriba y abajo de la espina central y quedan conectadas automáticamente.
- **SC-003**: En Diagramas de Proceso, el 100% de los nodos colocados sobre un *Contenedor de Fase / Carril* permanecen visibles y seleccionables por encima del carril tanto durante la edición como en los archivos exportados.
- **SC-004**: El 100% de los cambios de estilo (incluyendo cabecera y fondo suave de carriles, espinas de Ishikawa y símbolos de proceso) persisten tras recargar la página y se exportan fielmente en PNG, JPG, JPEG, PDF y HTML.

## Assumptions

- En la aplicación existente (Feature 1), Ishikawa y Diagrama de Proceso utilizan los slugs de ruta cerrados `ishikawa` y `process` (referido en el requerimiento como `'proceso'`).
- Las plantillas rápidas (*6M*, *4P*, *Flujo de proceso base 3 etapas*) reemplazan el contenido actual cuando el usuario confirma el diálogo (y quedan registradas en el historial Undo/Redo para poder revertirse con `Ctrl+Z`).
- La espina central horizontal de Ishikawa puede modelarse mediante nodos ancla/conectores editables dentro del mismo grafo de nodos y aristas para garantizar compatibilidad total con selección, colores, grosor, historial y exportación limpia.
