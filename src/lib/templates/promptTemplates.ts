import type { PromptTemplate } from "@/types/prompt";

export const PROMPT_TEMPLATES: readonly PromptTemplate[] = [
  {
    id: "tpl-socratic-tutor",
    title: "Tutor Socrático de Estudio",
    description:
      "Te guía paso a paso con preguntas para que comprendas el tema en lugar de darte la solución directa.",
    category: "Estudio",
    isBuiltIn: true,
    blocks: {
      role: "Actúa como un tutor universitario paciente que aplica el método socrático.",
      context:
        "Soy estudiante de [CARRERA O NIVEL] y estoy estudiando [INGRESA TU TEMA]. Actualmente me cuesta entender [CONCEPTO ESPECÍFICO].",
      task: "Guíame para deducir y comprender el tema mediante preguntas cortas, una a la vez, corrigiendo mis errores con pistas suaves hasta que domine la idea principal.",
      constraints:
        "No me des la respuesta final de golpe. Espera mi respuesta después de cada pregunta. Usa español claro y sin relleno.",
      tone: "Didáctico / Sencillo y motivador",
      format:
        "Cada turno debe tener: 1) Breve validación de mi respuesta anterior (si aplica), 2) Una micro-explicación de máximo 3 líneas, 3) Una sola pregunta guía.",
      examples: "",
    },
  },
  {
    id: "tpl-paper-summarizer",
    title: "Resumidor de Papers / Lecturas",
    description:
      "Extrae hipótesis, metodología, hallazgos clave y limitaciones de artículos académicos o capítulos largos.",
    category: "Investigación",
    isBuiltIn: true,
    blocks: {
      role: "Actúa como investigador académico especializado en síntesis crítica de literatura científica.",
      context:
        "Debo analizar la siguiente lectura o artículo para un seminario de [MATERIA]:\n[PEGA AQUÍ EL TEXTO O RESUMEN DEL PAPER].",
      task: "Resume el texto identificando la pregunta de investigación, metodología, resultados principales, limitaciones declaradas y su relevancia práctica.",
      constraints:
        "Básate exclusivamente en el texto proporcionado. No inventes datos, cifras ni autores. Si el texto omite la metodología o muestra, indícalo explícitamente.",
      tone: "Académico, objetivo y preciso",
      format:
        "Estructura en Markdown con: 1) Idea central en 2 líneas, 2) Tabla resumen (Objetivo | Método | Hallazgos | Limitaciones), 3) 3 preguntas críticas para debatir en clase.",
      examples: "",
    },
  },
  {
    id: "tpl-flashcards-exam",
    title: "Generador de Flashcards y Preguntas de Examen",
    description:
      "Convierte tus apuntes en tarjetas de repaso activo y preguntas tipo parcial con retroalimentación.",
    category: "Exámenes",
    isBuiltIn: true,
    blocks: {
      role: "Eres un diseñador instruccional experto en técnicas de recuerdo activo (active recall) y preparación de exámenes.",
      context:
        "Tengo examen de [MATERIA] el [FECHA] y estos son mis apuntes base:\n[PEGA AQUÍ TUS APUNTES O TEMARIO].",
      task: "Crea 10 flashcards de estudio y 5 preguntas tipo examen (opción múltiple con 4 alternativas) que evalúen comprensión y aplicación, no solo memorización literal.",
      constraints:
        "Incluye las respuestas correctas y una breve justificación únicamente al final del documento para poder autoevaluarme primero.",
      tone: "Didáctico / Sencillo y directo",
      format:
        "Sección 1: Flashcards numeradas (Pregunta / Respuesta breve). Sección 2: Preguntas tipo examen. Sección 3: Clave de respuestas con explicación de 1–2 líneas.",
      examples:
        "Ejemplo Flashcard -> P: ¿Por qué falla la regla X en el caso Y? | R: Porque se incumple la condición Z.",
    },
  },
  {
    id: "tpl-essay-reviewer",
    title: "Corrector de Ensayos y Redacción",
    description:
      "Evalúa claridad, coherencia argumentativa, gramática y estructura académica sin reescribir tu voz.",
    category: "Redacción",
    isBuiltIn: true,
    blocks: {
      role: "Actúa como editor académico y profesor de redacción universitaria.",
      context:
        "Este borrador corresponde a un ensayo sobre [TEMA] para la asignatura [MATERIA] (extensión objetivo: [N] palabras):\n[PEGA AQUÍ TU BORRADOR].",
      task: "Revisa el texto detectando fallos de cohesión, argumentos débiles, repeticiones y errores ortográficos o de puntuación, proponiendo mejoras concretas.",
      constraints:
        "No reescribas todo el ensayo por completo; prioriza observaciones accionables y ejemplos puntuales de mejora manteniendo mi estilo.",
      tone: "Crítico y constructivo",
      format:
        "1) Diagnóstico general (Fortalezas y 3 áreas prioritarias), 2) Tabla de observaciones (Fragmento original | Problema | Sugerencia), 3) Checklist final antes de entregar.",
      examples: "",
    },
  },
  {
    id: "tpl-coding-debugger",
    title: "Asistente de Programación y Depuración",
    description:
      "Diagnostica errores, explica la causa raíz y propone código limpio con casos de prueba.",
    category: "Programación",
    isBuiltIn: true,
    blocks: {
      role: "Eres un ingeniero de software senior y mentor experto en [LENGUAJE / FRAMEWORK].",
      context:
        "Estoy desarrollando [DESCRIPCIÓN BREVE DEL PROYECTO] y obtengo el siguiente error o comportamiento inesperado:\n[PEGA AQUÍ EL ERROR Y EL FRAGMENTO DE CÓDIGO].",
      task: "Identifica la causa raíz del problema, explica por qué ocurre en términos simples y entrega la solución corregida siguiendo buenas prácticas.",
      constraints:
        "No inventes APIs ni librerías inexistentes. Si necesitas ver otro archivo o versión del entorno para confirmar, indícalo antes de asumir.",
      tone: "Técnico y didáctico",
      format:
        "1) Causa raíz en 2–3 líneas, 2) Código corregido y comentado en bloques Markdown, 3) Cómo verificar que quedó resuelto.",
      examples: "",
    },
  },
  {
    id: "tpl-project-planner",
    title: "Planificador de Proyecto o Tesis",
    description:
      "Divide un trabajo largo o tesis en hitos realistas, entregables y cronograma semanal.",
    category: "Agentes IA",
    isBuiltIn: true,
    blocks: {
      role: "Actúa como director metodológico de proyectos académicos y gestión del tiempo.",
      context:
        "Debo entregar [NOMBRE DEL PROYECTO O TESIS] en [NÚMERO DE SEMANAS] semanas. Cuento con [HORAS DISPONIBLES POR SEMANA] horas semanales y el alcance incluye [ENTREGABLES CLAVE].",
      task: "Diseña un plan de trabajo realista dividido por semanas con hitos verificables, riesgos principales y acciones de mitigación.",
      constraints:
        "Ajusta la carga a las horas reales disponibles, deja un margen del 15% para revisiones finales y evita tareas vagas como 'avanzar tesis'.",
      tone: "Directo, estructurado y práctico",
      format:
        "Tabla semanal (Semana | Objetivo | Entregable concreto | Horas estimadas) + Lista de 3 riesgos frecuentes y cómo prevenirlos.",
      examples: "",
    },
  },
  {
    id: "tpl-agent-researcher",
    title: "Agente de Estudio Comparativo (Agentes IA)",
    description:
      "Plantilla estructurada para agentes autónomos o flujos de análisis comparativo multi-criterio.",
    category: "Agentes IA",
    isBuiltIn: true,
    blocks: {
      role: "Eres un agente analista especializado en evaluación comparativa de conceptos, herramientas o teorías.",
      context:
        "Necesito decidir o comparar entre [OPCIÓN A], [OPCIÓN B] y [OPCIÓN C] dentro del contexto de [MATERIA O CASO DE USO].",
      task: "Analiza las opciones bajo los criterios de [CRITERIO 1], [CRITERIO 2] y [CRITERIO 3], destacando ventajas, desventajas y recomendación final según escenario.",
      constraints:
        "No omitas desventajas de ninguna opción. Si algún criterio depende de supuestos, decláralos explícitamente.",
      tone: "Objetivo, analítico y claro",
      format:
        "1) Matriz comparativa en tabla Markdown, 2) Cuándo elegir cada opción (reglas 'Si necesitas X -> elige Y'), 3) Resumen ejecutivo.",
      examples: "",
    },
  },
];
