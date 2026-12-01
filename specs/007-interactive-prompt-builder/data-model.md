# Data Model: Constructor y Guía Interactiva de Prompts

## 1. Tipos de dominio (`src/types/prompt.ts`)

### `PromptBlockKey`, `PromptCategory`, `PromptStyleMode`
```typescript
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

export type PromptStyleMode = "markdown" | "plain";

export type PromptBlocks = Record<PromptBlockKey, string>;
```

### `PromptTemplate` y `SavedPromptRecord`
```typescript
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
```

### `PromptBlockGuide` (`PROMPT_BLOCK_GUIDES`)
```typescript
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
```

### `PromptQualityResult` (`src/lib/promptEngine.ts`)
```typescript
export type PromptQualityLevel = "Básico" | "Bueno" | "Óptimo";

export interface PromptQualityResult {
  score: number;                // 0..100
  level: PromptQualityLevel;
  suggestions: string[];
  filledBlocksCount: number;
  wordCount: number;
  charCount: number;
}
```

## 2. Tabla IndexedDB (`src/lib/db/dexie-db.ts`)

- Versión 3 del esquema `app-study-chepita-db`:
  - `projects: "&id, type, title, updatedAt, createdAt"`
  - `assets: "&id, projectId, createdAt"`
  - `prompts: "&id, category, updatedAt, createdAt"`

## 3. Reglas de validación

- `SavedPromptRecord.title`: obligatorio, `trim().length >= 1` y máximo `120` caracteres.
- `SavedPromptRecord.description`: opcional, máximo `300` caracteres.
- `SavedPromptRecord.category`: debe pertenecer a `PROMPT_CATEGORIES` (default `"General"`).
- `PromptBlocks`: cada bloque es `string` (puede estar vacío `""`; los espacios en blanco solos se consideran vacíos al ensamblar y evaluar).
- `assemblePrompt(blocks, styleMode)`: omite cualquier bloque cuyo `value.trim().length === 0`.
