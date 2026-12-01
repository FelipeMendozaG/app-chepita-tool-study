import type {
  PromptBlockKey,
  PromptBlocks,
  PromptStyleMode,
} from "@/types/prompt";

export type PromptQualityLevel = "Básico" | "Bueno" | "Óptimo";

export interface PromptQualityResult {
  score: number;
  level: PromptQualityLevel;
  suggestions: string[];
  filledBlocksCount: number;
  wordCount: number;
  charCount: number;
}

const BLOCK_ORDER: {
  key: PromptBlockKey;
  markdownHeader: string;
  plainHeader: string;
}[] = [
  { key: "role", markdownHeader: "### Rol", plainHeader: "ROL:" },
  { key: "context", markdownHeader: "### Contexto", plainHeader: "CONTEXTO:" },
  { key: "task", markdownHeader: "### Tarea", plainHeader: "TAREA:" },
  {
    key: "constraints",
    markdownHeader: "### Restricciones",
    plainHeader: "RESTRICCIONES:",
  },
  {
    key: "tone",
    markdownHeader: "### Tono y Estilo",
    plainHeader: "TONO Y ESTILO:",
  },
  {
    key: "format",
    markdownHeader: "### Formato de Salida",
    plainHeader: "FORMATO DE SALIDA:",
  },
  { key: "examples", markdownHeader: "### Ejemplos", plainHeader: "EJEMPLOS:" },
];

export function assemblePrompt(
  blocks: PromptBlocks,
  styleMode: PromptStyleMode = "markdown",
): string {
  const sections: string[] = [];

  for (const item of BLOCK_ORDER) {
    const value = (blocks[item.key] ?? "").trim();
    if (!value) continue;

    if (styleMode === "markdown") {
      sections.push(`${item.markdownHeader}\n${value}`);
    } else {
      sections.push(`${item.plainHeader}\n${value}`);
    }
  }

  return sections.join("\n\n");
}

function isFilled(value: string, minLen = 4): boolean {
  return value.trim().length >= minLen;
}

export function evaluatePromptQuality(
  blocks: PromptBlocks,
  assembledText?: string,
): PromptQualityResult {
  const text = assembledText ?? assemblePrompt(blocks, "markdown");
  const charCount = text.length;
  const wordCount = text.trim()
    ? text.trim().split(/\s+/).filter(Boolean).length
    : 0;

  const hasRole = isFilled(blocks.role, 8);
  const hasContext = isFilled(blocks.context, 10);
  const hasTask = isFilled(blocks.task, 10);
  const hasConstraints = isFilled(blocks.constraints, 8);
  const hasTone = isFilled(blocks.tone, 4);
  const hasFormat = isFilled(blocks.format, 6);
  const hasExamples = isFilled(blocks.examples, 8);

  const filledBlocksCount = BLOCK_ORDER.filter(
    (item) => (blocks[item.key] ?? "").trim().length > 0,
  ).length;

  let score = 0;
  if (hasTask) score += 28;
  else if (blocks.task.trim().length > 0) score += 12;

  if (hasRole) score += 18;
  if (hasContext) score += 18;
  if (hasConstraints) score += 16;
  if (hasFormat) score += 12;
  if (hasTone) score += 5;
  if (hasExamples) score += 3;

  score = Math.min(100, score);

  const suggestions: string[] = [];
  if (!hasTask) {
    suggestions.push(
      "Define una Tarea clara con un verbo de acción específico (ej. explica, compara, resume).",
    );
  }
  if (!hasRole) {
    suggestions.push(
      "Asigna un Rol experto para orientar la profundidad y el vocabulario de la respuesta.",
    );
  }
  if (!hasContext) {
    suggestions.push(
      "Añade Contexto (materia, nivel académico u objetivo) para evitar respuestas genéricas.",
    );
  }
  if (!hasConstraints) {
    suggestions.push(
      "Agrega Restricciones (límite de extensión o regla de no inventar fuentes).",
    );
  }
  if (!hasFormat && !hasTone) {
    suggestions.push(
      "Especifica un Formato de Salida o Tono para obtener una respuesta más ordenada.",
    );
  } else if (!hasFormat) {
    suggestions.push(
      "Agrega un Formato de Salida (tabla, lista paso a paso, flashcards) para facilitar el estudio.",
    );
  }

  let level: PromptQualityLevel = "Básico";
  if (hasTask && filledBlocksCount >= 3) {
    if (
      hasRole &&
      hasContext &&
      hasConstraints &&
      (hasTone || hasFormat)
    ) {
      level = "Óptimo";
    } else {
      level = "Bueno";
    }
  }

  return {
    score,
    level,
    suggestions: suggestions.slice(0, 4),
    filledBlocksCount,
    wordCount,
    charCount,
  };
}

export function exportPromptFile(
  title: string,
  content: string,
  extension: "txt" | "md",
): void {
  const safeBase =
    title
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9áéíóúñü\s_-]/gi, "")
      .replace(/\s+/g, "-")
      .slice(0, 60) || "prompt-estudio";

  const mimeType =
    extension === "md"
      ? "text/markdown;charset=utf-8"
      : "text/plain;charset=utf-8";

  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `${safeBase}.${extension}`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
