export type PromptBlockKey =
  | "role"
  | "context"
  | "task"
  | "constraints"
  | "tone"
  | "format"
  | "examples";

export type PromptCategory =
  | "Estudio"
  | "Investigación"
  | "Redacción"
  | "Programación"
  | "Exámenes"
  | "Agentes IA"
  | "General";

export const PROMPT_CATEGORIES: PromptCategory[] = [
  "Estudio",
  "Investigación",
  "Redacción",
  "Programación",
  "Exámenes",
  "Agentes IA",
  "General",
];

export type PromptStyleMode = "markdown" | "plain";

export type PromptBlocks = Record<PromptBlockKey, string>;

export function createEmptyPromptBlocks(): PromptBlocks {
  return {
    role: "",
    context: "",
    task: "",
    constraints: "",
    tone: "",
    format: "",
    examples: "",
  };
}

export interface PromptTemplate {
  id: string;
  title: string;
  description: string;
  category: PromptCategory;
  blocks: PromptBlocks;
  isBuiltIn?: boolean;
}

export interface SavedPromptRecord {
  id: string;
  title: string;
  description: string;
  category: PromptCategory;
  blocks: PromptBlocks;
  createdAt: number;
  updatedAt: number;
}

export interface PromptBlockGuide {
  key: PromptBlockKey;
  step: number;
  title: string;
  question: string;
  whyItMatters: string;
  goodExample: string;
  badExample: string;
  placeholder: string;
  chips: string[];
  requiredForOptimal: boolean;
}

export const TONE_QUICK_OPTIONS: string[] = [
  "Académico",
  "Didáctico / Sencillo",
  "Crítico",
  "Técnico",
  "Creativo",
];

export const FORMAT_QUICK_OPTIONS: string[] = [
  "Tabla comparativa",
  "Lista paso a paso",
  "Ensayo estructurado",
  "Flashcards (Pregunta / Respuesta)",
  "Código comentado",
  "Markdown con encabezados",
  "JSON válido",
];

export const PROMPT_BLOCK_GUIDES: PromptBlockGuide[] = [
  {
    key: "role",
    step: 1,
    title: "Rol / Persona",
    question: "¿Qué perfil experto debe asumir la IA?",
    whyItMatters:
      "Define el nivel de vocabulario, profundidad y criterio desde el cual responderá el modelo.",
    goodExample:
      "Actúa como profesor universitario de biología celular con 10 años de experiencia preparando estudiantes de medicina.",
    badExample: "Ayúdame con biología.",
    placeholder:
      "Ej. Actúa como profesor universitario de [INGRESA LA MATERIA] experto en explicar conceptos complejos...",
    chips: [
      "Actúa como profesor universitario experto en [MATERIA].",
      "Eres un tutor socrático paciente que guía sin dar la respuesta directa.",
      "Actúa como revisor académico riguroso y corrector de estilo.",
      "Eres un ingeniero de software senior especializado en mentoría.",
    ],
    requiredForOptimal: true,
  },
  {
    key: "context",
    step: 2,
    title: "Contexto y Audiencia",
    question: "¿Cuál es tu materia, nivel académico y objetivo actual?",
    whyItMatters:
      "Evita respuestas demasiado básicas o excesivamente avanzadas al alinear la explicación con tu situación real.",
    goodExample:
      "Estoy cursando segundo año de ingeniería, preparo mi examen parcial de Termodinámica y me cuesta diferenciar entalpía y entropía.",
    badExample: "Es para una tarea.",
    placeholder:
      "Ej. Soy estudiante de [NIVEL/CARRERA], estoy preparando [EXAMEN/PROYECTO] sobre [TEMA]...",
    chips: [
      "Soy estudiante universitario de [CARRERA] preparando un examen parcial.",
      "Necesito comprender este tema desde cero antes de leer bibliografía técnica.",
      "La audiencia final es una exposición oral de 5 minutos frente a clase.",
      "Parto de los siguientes apuntes o código base: [PEGAR AQUÍ].",
    ],
    requiredForOptimal: true,
  },
  {
    key: "task",
    step: 3,
    title: "Tarea / Objetivo específico",
    question: "¿Qué acción exacta debe realizar la IA?",
    whyItMatters:
      "Es el corazón del prompt. Usar verbos de acción claros (compara, resume, depura, diseña) reduce la ambigüedad al mínimo.",
    goodExample:
      "Explica paso a paso la diferencia entre mitosis y meiosis, e incluye 3 ejemplos clínicos donde ocurra cada proceso.",
    badExample: "Háblame de división celular.",
    placeholder:
      "Ej. Explica, compara, resume o genera [OBJETIVO CONCRETO] enfocándote en [ASPECTO CLAVE]...",
    chips: [
      "Explica paso a paso el concepto de [TEMA] usando una analogía cotidiana.",
      "Resume las ideas principales, metodología y conclusiones del siguiente texto.",
      "Compara [CONCEPTO A] vs. [CONCEPTO B] destacando similitudes, diferencias y casos de uso.",
      "Genera un cuestionario de autoevaluación con retroalimentación por cada respuesta.",
    ],
    requiredForOptimal: true,
  },
  {
    key: "constraints",
    step: 4,
    title: "Restricciones y Reglas",
    question: "¿Qué debe evitar, limitar o verificar la respuesta?",
    whyItMatters:
      "Previene alucinaciones, respuestas eternas o información inventada cuando necesitas rigor académico.",
    goodExample:
      "No inventes citas ni autores; si no tienes certeza de un dato indícalo explícitamente. Máximo 350 palabras y en español.",
    badExample: "Que quede bien hecho.",
    placeholder:
      "Ej. No inventes fuentes bibliográficas, máximo [N] palabras, evita tecnicismos sin definir...",
    chips: [
      "No inventes citas, datos ni referencias; si algo es incierto, indícalo.",
      "Limita la respuesta a un máximo de 300 palabras.",
      "Si falta información para responder con precisión, hazme 2 preguntas antes.",
      "Usa terminología académica en español y define cada acrónimo la primera vez.",
    ],
    requiredForOptimal: true,
  },
  {
    key: "tone",
    step: 5,
    title: "Tono y Estilo",
    question: "¿Con qué tono debe comunicarse?",
    whyItMatters:
      "Ajusta la lectura para estudiar rápido, redactar un ensayo formal o recibir crítica constructiva.",
    goodExample:
      "Didáctico, cercano y motivador, pero manteniendo rigor conceptual.",
    badExample: "Normal.",
    placeholder:
      "Ej. Tono académico y objetivo / Didáctico, claro y con ejemplos...",
    chips: [
      "Didáctico y sencillo, ideal para estudiar rápido.",
      "Académico, formal y riguroso.",
      "Crítico y constructivo, señalando debilidades con tacto.",
      "Directo, técnico y sin relleno innecesario.",
    ],
    requiredForOptimal: false,
  },
  {
    key: "format",
    step: 6,
    title: "Formato de Salida",
    question: "¿Cómo quieres estructurada la respuesta?",
    whyItMatters:
      "Transforma un muro de texto difícil de leer en tablas comparativas, listas accionables, flashcards o código listo.",
    goodExample:
      "Entrega primero una tabla comparativa de 4 columnas y debajo 5 preguntas tipo test con su solución oculta al final.",
    badExample: "Escríbelo.",
    placeholder:
      "Ej. Tabla comparativa en Markdown / Lista numerada paso a paso / Flashcards...",
    chips: [
      "Tabla comparativa con columnas: Concepto | Definición | Ejemplo.",
      "Lista numerada paso a paso con negritas en los términos clave.",
      "Pares de Flashcards con formato Pregunta / Respuesta breve.",
      "Secciones claras en Markdown con resumen ejecutivo al inicio.",
    ],
    requiredForOptimal: false,
  },
  {
    key: "examples",
    step: 7,
    title: "Ejemplos / Few-Shot (opcional)",
    question: "¿Tienes 1 o 2 ejemplos del resultado exacto que esperas?",
    whyItMatters:
      "Mostrar un ejemplo concreto (Few-Shot) alinea el formato y nivel de detalle mucho mejor que mil explicaciones.",
    goodExample:
      "Ejemplo esperado -> Pregunta: ¿Qué organelo produce ATP? | Respuesta: La mitocondria, mediante fosforilación oxidativa.",
    badExample: "Hazlo como siempre.",
    placeholder:
      "Ej. Ejemplo de salida esperada:\nEntrada: [X] -> Salida: [Y]",
    chips: [
      "Ejemplo 1 -> Pregunta: [X] | Respuesta breve: [Y].",
      "Sigue exactamente esta estructura: 1) Idea clave, 2) Fórmula/Regla, 3) Ejemplo.",
    ],
    requiredForOptimal: false,
  },
];
