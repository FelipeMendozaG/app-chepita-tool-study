# Contract: Motor y Persistencia del Constructor de Prompts

## 1. Motor puro (`src/lib/promptEngine.ts`)

- `assemblePrompt(blocks: PromptBlocks, styleMode: PromptStyleMode): string`
  - En modo `"markdown"`, antepone encabezados `### Rol`, `### Contexto`, `### Tarea`, `### Restricciones`, `### Tono y Estilo`, `### Formato de Salida`, `### Ejemplos` separados por línea en blanco.
  - En modo `"plain"`, antepone etiquetas `ROL:`, `CONTEXTO:`, `TAREA:`, `RESTRICCIONES:`, `TONO Y ESTILO:`, `FORMATO DE SALIDA:`, `EJEMPLOS:` con salto de línea simple.
  - Omite cualquier bloque cuyo contenido recortado (`trim()`) esté vacío.

- `evaluatePromptQuality(blocks: PromptBlocks, assembledText?: string): PromptQualityResult`
  - Devuelve `score` (`0..100`), `level` (`"Básico" | "Bueno" | "Óptimo"`), `suggestions` (máx. 4 recomendaciones concretas en español), `filledBlocksCount`, `wordCount` y `charCount`.

- `exportPromptFile(title: string, content: string, extension: "txt" | "md"): void`
  - Sanitiza `title` para nombre de archivo seguro (`prompt-estudio.txt` / `.md` por defecto), crea un `Blob` UTF-8 y dispara la descarga local.

## 2. Servicio Dexie (`src/lib/promptService.ts`)

- `listSavedPrompts(): Promise<SavedPromptRecord[]>` — ordenados por `updatedAt` descendente.
- `savePrompt(data: { title: string; description?: string; category: PromptCategory; blocks: PromptBlocks }): Promise<SavedPromptRecord>`
- `updatePrompt(id: string, data: Partial<Omit<SavedPromptRecord, "id" | "createdAt">>): Promise<SavedPromptRecord>`
- `duplicatePrompt(id: string): Promise<SavedPromptRecord>`
- `deletePrompt(id: string): Promise<void>`

## 3. Catálogo base (`src/lib/templates/promptTemplates.ts`)

- Exporta `PROMPT_TEMPLATES: readonly PromptTemplate[]` con al menos 7 plantillas académicas y de agentes IA en español usando marcadores `[...]` para personalización rápida.
