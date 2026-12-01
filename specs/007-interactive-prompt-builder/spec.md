# Especificación de Feature: Constructor y Guía Interactiva de Prompts

**Feature Branch**: `007-interactive-prompt-builder`  
**Created**: 2026-12-01  
**Status**: Draft  
**Input**: User description: "Feature 7: Constructor y Guía Interactiva de Prompts bajo estándares recomendados (Req. 8)."

## Clarifications

### Session 2026-12-01

- Q: En escritorio (`>= 1024 px`), ¿cómo debe presentarse el acceso ágil a la Biblioteca de plantillas recomendadas y prompts guardados respecto a la vista dividida de 2 columnas? → A: A — Pestañas superiores (`Constructor` | `Biblioteca`) + botón rápido en el Constructor para abrir un cajón lateral (`Drawer`) de plantillas/guardados.
- Q: ¿Qué criterio debe usar el medidor de calidad del prompt para clasificar entre `Básico`, `Bueno` y `Óptimo`? → A: A — Por bloques clave: `Básico` (sin `Tarea` o <3 bloques), `Bueno` (`Tarea` + 2–3 bloques), `Óptimo` (`Rol`, `Contexto`, `Tarea`, `Restricciones` y `Tono` o `Formato`).
- Q: Cuando el usuario carga un prompt desde "Mis Prompts Guardados" para editarlo y luego pulsa "Guardar como plantilla propia", ¿cómo debe manejarse el guardado? → A: A — El diálogo permite elegir entre "Actualizar prompt actual" o "Guardar como nuevo" cuando se está editando un prompt guardado.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Construir un prompt paso a paso con guía educativa y vista previa en vivo (Priority: P1)

Como estudiante, quiero acceder a la sección de Prompts y completar un formulario guiado por bloques estándar de ingeniería de prompts, con explicaciones prácticas, chips de sugerencias rápidas y vista previa ensamblada en tiempo real, para redactar instrucciones efectivas para cualquier modelo o agente de IA.

**Why this priority**: Es el núcleo del valor educativo y funcional de la feature: reemplaza el marcador de posición actual y permite crear prompts bien estructurados desde cero.

**Independent Test**: Se puede probar abriendo `/prompts`, completando los bloques de Rol, Contexto, Tarea, Restricciones, Tono, Formato de Salida y Ejemplos usando guías colapsables y chips de sugerencias, y verificando que la vista previa en vivo ensambla únicamente los bloques con contenido bajo encabezados estructurados (`### Rol`, `### Contexto`, etc.), actualiza el medidor de calidad y permite copiar o exportar el resultado en `.txt` o `.md`.

**Acceptance Scenarios**:

1. **Given** un usuario que navega a `/prompts`, **When** carga la página, **Then** visualiza la barra de navegación principal de la aplicación y el espacio completo del Constructor de Prompts (sin el marcador de posición anterior), con vista dividida en dos columnas en escritorio y pestañas ("Constructor", "Vista Previa", "Biblioteca") en móvil/tablet.
2. **Given** el formulario guiado en el Constructor, **When** el usuario recorre los 7 bloques estándar (`Rol / Persona`, `Contexto y Audiencia`, `Tarea / Objetivo específico`, `Restricciones y Reglas`, `Tono y Estilo`, `Formato de Salida` y `Ejemplos / Few-Shot` opcional), **Then** cada bloque ofrece una guía descriptiva colapsable ("¿Para qué sirve?" y "Buen ejemplo vs. Mal ejemplo") y chips de sugerencias rápidas que al activarse rellenan o complementan el campo correspondiente.
3. **Given** uno o más bloques completados en el formulario, **When** el usuario escribe o selecciona opciones rápidas (como tonos Académico, Didáctico/Sencillo, Crítico, Técnico, Creativo, o formatos como Tabla comparativa, Lista paso a paso, Ensayo, Flashcards, Código, Markdown, JSON), **Then** la vista previa se actualiza al instante ensamblando únicamente los bloques no vacíos, muestra el conteo aproximado de palabras y caracteres, y calcula el nivel de calidad (`Básico`, `Bueno`, `Óptimo`) junto con recomendaciones concretas en vivo.
4. **Given** un prompt generado en la vista previa, **When** el usuario pulsa "Copiar", "Exportar .txt", "Exportar .md" o "Limpiar formulario", **Then** el sistema copia el texto al portapapeles mostrando una notificación visual de confirmación, descarga el archivo en el formato elegido o limpia los campos tras confirmación si corresponde.

---

### User Story 2 - Usar la biblioteca de plantillas recomendadas y gestionar prompts guardados (Priority: P1)

Como estudiante, quiero explorar plantillas académicas recomendadas listas para adaptar y guardar mis propios prompts en una biblioteca personal persistente con búsqueda, filtros y acciones de edición, duplicación y eliminación, para reutilizar mis mejores flujos de estudio.

**Why this priority**: Multiplica la utilidad diaria de la herramienta al permitir partir de ejemplos probados y conservar una biblioteca personal local sin perder el trabajo al recargar.

**Independent Test**: Se puede probar abriendo la Biblioteca, cargando una de las 6 plantillas recomendadas (por ejemplo, "Tutor Socrático de Estudio") sin modificar la plantilla base, personalizando su contenido, guardándolo con título y categoría en "Mis Prompts Guardados", recargando la página, buscando/filtrando por categoría, duplicando, editando y eliminando un prompt guardado con confirmación.

**Acceptance Scenarios**:

1. **Given** la pestaña o sección de Biblioteca, **When** el usuario revisa "Plantillas Recomendadas (Base)", **Then** encuentra al menos 6 plantillas académicas predefinidas ("Tutor Socrático de Estudio", "Resumidor de Papers / Lecturas", "Generador de Flashcards y Preguntas de Examen", "Corrector de Ensayos y Redacción", "Asistente de Programación y Depuración", "Planificador de Proyecto o Tesis") y al seleccionar cualquiera se carga una copia editable en el Constructor sin alterar la plantilla original.
2. **Given** un prompt armado en el Constructor, **When** el usuario pulsa "Guardar como plantilla propia", ingresa un título y selecciona o asigna una categoría, **Then** el prompt queda persistido en el almacenamiento local del navegador dentro de "Mis Prompts Guardados".
3. **Given** uno o más prompts en "Mis Prompts Guardados", **When** el usuario utiliza el buscador por texto, filtra por categoría, edita un prompt guardado, lo duplica o lo elimina (confirmando previamente la eliminación), **Then** la lista refleja los cambios en tiempo real y conserva la información tras recargar el navegador.

---

### User Story 3 - Experiencia fluida en escritorio, tablet y móvil (Priority: P2)

Como estudiante que consulta o redacta prompts desde distintos dispositivos, quiero que la interfaz se adapte automáticamente entre escritorio y pantallas pequeñas sin desplazamientos incómodos ni pérdida de acceso entre el formulario, la vista previa y la biblioteca.

**Why this priority**: Garantiza accesibilidad y comodidad de uso en teléfonos y tablets conforme al diseño responsivo de la aplicación.

**Independent Test**: Se puede probar en un ancho de escritorio (`>= 1024 px`) verificando las 2 columnas (izquierda formulario, derecha fija/sticky con vista previa, medidor y acciones) más acceso ágil a la biblioteca, y luego en un viewport móvil (`375 px`) verificando la navegación por pestañas ("Constructor", "Vista Previa", "Biblioteca") sin desbordamientos horizontales.

**Acceptance Scenarios**:

1. **Given** una pantalla de escritorio (`>= 1024 px`), **When** el usuario trabaja en `/prompts`, **Then** visualiza el formulario guiado a la izquierda y la vista previa fija/sticky con el medidor de calidad y acciones rápidas a la derecha, además de un acceso directo ágil a la biblioteca de plantillas y guardados.
2. **Given** una pantalla móvil o tablet (`< 1024 px`), **When** el usuario trabaja en `/prompts`, **Then** cambia limpiamente entre las pestañas "Constructor", "Vista Previa" y "Biblioteca" conservando el estado actual del formulario al alternar entre ellas.

---

### Edge Cases

- ¿Qué ocurre si todos los bloques del formulario están vacíos? La vista previa debe mostrar un estado guía vacío invitando a completar al menos la Tarea o elegir una plantilla, el medidor de calidad debe mostrar `Básico` con sugerencias iniciales, y los botones de copiar/exportar/guardar deben deshabilitarse o advertir de forma clara sin generar archivos vacíos.
- ¿Qué ocurre si el usuario edita un prompt guardado y luego cambia el texto sin guardar cambios? Al guardar sobre un prompt existente debe ofrecer actualizar el existente o guardar como nuevo, evitando sobrescrituras accidentales de otros prompts.
- ¿Qué ocurre si el usuario hace clic en un chip de sugerencia rápida cuando el campo ya tiene texto? El sistema debe complementar de forma limpia el contenido existente (evitando duplicar exactamente la misma sugerencia) o rellenarlo si estaba vacío.
- ¿Qué ocurre si el usuario intenta guardar un prompt propio sin título? El sistema debe requerir un título válido (no vacío) antes de confirmar el guardado.
- ¿Qué ocurre si el usuario carga una plantilla recomendada o un prompt guardado cuando ya hay texto escrito en el Constructor? Si el formulario tiene contenido sin guardar, debe solicitar confirmación rápida o permitir deshacer/confirmar el reemplazo para evitar pérdida accidental de texto.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: El sistema DEBE reemplazar la pantalla provisional en `/prompts` por el Constructor y Guía Interactiva de Prompts, manteniendo la barra de navegación principal de la aplicación.
- **FR-002**: El Constructor DEBE guiar al usuario mediante los 7 bloques estándar de ingeniería de prompts:
  1. `Rol / Persona`
  2. `Contexto y Audiencia`
  3. `Tarea / Objetivo específico`
  4. `Restricciones y Reglas`
  5. `Tono y Estilo` (con selector rápido de opciones como Académico, Didáctico/Sencillo, Crítico, Técnico y Creativo, más entrada de texto libre)
  6. `Formato de Salida` (con opciones rápidas como Tabla comparativa, Lista paso a paso, Ensayo, Flashcards, Código, Markdown y JSON, más texto libre)
  7. `Ejemplos / Few-Shot` (opcional)
- **FR-003**: Cada uno de los 7 bloques DEBE incluir una guía educativa colapsable o información contextual ("¿Para qué sirve?" y "Buen ejemplo vs. Mal ejemplo") y chips de sugerencias rápidas que al activarse rellenen o complementen el bloque correspondiente.
- **FR-004**: El sistema DEBE ensamblar en tiempo real una vista previa bien estructurada del prompt final usando encabezados claros (`### Rol`, `### Contexto`, `### Tarea`, `### Restricciones`, `### Tono y Estilo`, `### Formato de Salida`, `### Ejemplos`), omitiendo automáticamente los bloques que estén vacíos.
- **FR-005**: La vista previa DEBE incluir un medidor visual de completitud/calidad (`Básico`: sin `Tarea` o menos de 3 bloques; `Bueno`: `Tarea` + 2–3 bloques adicionales; `Óptimo`: `Rol`, `Contexto`, `Tarea`, `Restricciones` y al menos `Tono` o `Formato de Salida`) acompañado de recomendaciones concretas en vivo sobre qué falta para mejorar el prompt, además de un contador aproximado de palabras y caracteres.
- **FR-006**: El sistema DEBE ofrecer acciones rápidas sobre el prompt generado: copiar al portapapeles en un clic (con notificación visual de confirmación), guardar como plantilla propia con título y categoría, exportar como archivo `.txt` o `.md` (Markdown) y limpiar el formulario.
- **FR-007**: El sistema DEBE incluir una Biblioteca con dos secciones diferenciadas:
  - `Plantillas Recomendadas (Base)`: al menos 6 plantillas académicas listas para usar y adaptar ("Tutor Socrático de Estudio", "Resumidor de Papers / Lecturas", "Generador de Flashcards y Preguntas de Examen", "Corrector de Ensayos y Redacción", "Asistente de Programación y Depuración" y "Planificador de Proyecto o Tesis"), cargando una copia editable en el Constructor sin sobrescribir la plantilla original.
  - `Mis Prompts Guardados`: lista persistida en el almacenamiento local del navegador con buscador por texto, filtro por categoría y acciones para cargar/editar (permitiendo elegir en el diálogo de guardado entre "Actualizar prompt actual" o "Guardar como nuevo"), duplicar y eliminar (con confirmación previa).
- **FR-008**: La interfaz DEBE ser responsiva y totalmente en español: en escritorio (`>= 1024 px`) debe ofrecer pestañas superiores (`Constructor` | `Biblioteca`) donde `Constructor` muestra la vista dividida en 2 columnas (formulario guiado a la izquierda; vista previa, medidor y acciones fijos/sticky a la derecha) más un botón rápido para abrir la biblioteca en un cajón lateral; en móvil y tablet (`< 1024 px`) debe organizarse mediante pestañas claras ("Constructor", "Vista Previa" y "Biblioteca").

### Key Entities *(include if feature involves data)*

- **Borrador de Prompt (`PromptBlocks`)**: Estructura con los 7 campos del marco estándar (`role`, `context`, `task`, `constraints`, `tone`, `outputFormat`, `examples`).
- **Evaluación de Calidad (`PromptQualityResult`)**: Resultado calculado en tiempo real con nivel (`Básico` | `Bueno` | `Óptimo`), puntaje/completitud, lista de recomendaciones accionables y conteo de palabras/caracteres.
- **Plantilla Recomendada (`BasePromptTemplate`)**: Plantilla académica inmutable de solo lectura con `id`, `title`, `category`, `description` y sus `PromptBlocks` prellenados.
- **Prompt Guardado (`SavedPromptRecord`)**: Registro persistido localmente por el usuario con `id`, `title`, `category`, `blocks` (`PromptBlocks`), `createdAt` y `updatedAt`.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Un estudiante puede construir un prompt completo desde cero o desde una plantilla recomendada, obtener nivel `Óptimo` y copiarlo o exportarlo en `.txt`/`.md` en menos de 90 segundos.
- **SC-002**: El 100% de los bloques vacíos se omiten automáticamente en la vista previa ensamblada y en los archivos `.txt`/`.md` exportados, sin encabezados huérfanos.
- **SC-003**: El 100% de las operaciones sobre "Mis Prompts Guardados" (crear, buscar, filtrar por categoría, editar, duplicar y eliminar con confirmación) persisten correctamente tras recargar el navegador.
- **SC-004**: La página `/prompts` es utilizable sin desbordamiento horizontal tanto en escritorio (`1280 px`) como en móvil (`375 px`), manteniendo acceso completo al Constructor, Vista Previa y Biblioteca.

## Assumptions

- Los prompts guardados por el usuario se almacenarán localmente en el navegador reutilizando la base de datos local existente del proyecto (agregando la tabla o almacén correspondiente sin requerir backend ni cuentas de usuario).
- Toda la interfaz, guías educativas, ejemplos, chips de sugerencias, plantillas base y mensajes de notificación estarán redactados en español.
- La evaluación de calidad del prompt (`Básico` / `Bueno` / `Óptimo`) se calcula de manera determinista y local en el navegador en función de la presencia y riqueza de los bloques clave (sin llamadas a APIs externas de IA).
