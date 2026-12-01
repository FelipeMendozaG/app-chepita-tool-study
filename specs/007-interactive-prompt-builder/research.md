# Phase 0 Research: Constructor y Guía Interactiva de Prompts

## 1. Persistencia local en `src/lib/db/dexie-db.ts`

- **Decision**: Ampliar `StudyChepitaDB` en `src/lib/db/dexie-db.ts` añadiendo `version(3)` con la tabla `prompts: "&id, category, updatedAt, createdAt"` manteniendo intactas `projects` y `assets`.
- **Rationale**: `dexie-db.ts` actualmente solo define `version(1)` y `version(2)` (`projects` y `assets`). Dexie migra automáticamente de v2 a v3 sin pérdida de datos existentes al agregar una nueva tabla.
- **Alternatives considered**: Guardar en `localStorage` — descartado por violar el Principio II (IndexedDB obligatorio) y carecer de índices/reactividad (`useLiveQuery`).

## 2. Generación de IDs sin instalar `uuid`

- **Decision**: Utilizar `crypto.randomUUID()` nativo del navegador (mismo patrón que `projects-repository.ts`, `asset-service.ts` y `use-canva-store.ts`).
- **Rationale**: Evita instalar dependencias adicionales (`uuid`), reduce el tamaño del bundle y es soportado nativamente en todos los navegadores modernos.

## 3. Evaluación determinista de calidad (`evaluatePromptQuality`)

- **Decision**: Calcular puntaje (`0–100`), nivel (`Básico` | `Bueno` | `Óptimo`) y sugerencias accionables combinando la presencia y longitud útil de los bloques clave según lo acordado en `spec.md` (`FR-005`):
  - `Básico`: si falta `task` (o tiene menos de 10 caracteres) o hay menos de 3 bloques completos.
  - `Bueno`: `task` presente + 2 o 3 bloques adicionales completos (`role`, `context`, `constraints`, `tone`, `format`, `examples`).
  - `Óptimo`: `role`, `context`, `task`, `constraints` y al menos uno entre `tone` o `format` completos (y puntaje >= 80).
- **Rationale**: Es 100% determinista, instantáneo y ofrece retroalimentación educativa concreta al estudiante en tiempo real.

## 4. Resaltado visual de marcadores `[...]` y exportación limpia

- **Decision**:
  - En `PromptPreviewPanel.tsx`, dividir el texto ensamblado mediante expresión regular `/(\[[^\]\n]{1,60}\])/g` para renderizar tokens `[EJEMPLO]` con un estilo destacado (badge/resaltado ámbar o primario) que invite al estudiante a reemplazarlos, manteniendo la copia al portapapeles y la descarga `.txt`/`.md` en texto plano limpio.
  - Para `exportPromptFile(title, content, extension)`, generar un `Blob` UTF-8 (`text/plain;charset=utf-8` o `text/markdown;charset=utf-8`), crear un `ObjectURL` temporal, disparar descarga con nombre sanitizado y revocar el URL inmediatamente.
- **Rationale**: Cero dependencias externas, compatible con todos los navegadores y mejora notablemente la reutilización de plantillas.
