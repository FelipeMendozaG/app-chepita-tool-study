# Implementation Plan: Constructor y Guía Interactiva de Prompts

**Branch**: `007-interactive-prompt-builder` | **Date**: 2026-12-01 | **Spec**: [spec.md](file:///e:/chepita-dev/app-study-chepita/specs/007-interactive-prompt-builder/spec.md)
**Input**: Feature specification from `/specs/007-interactive-prompt-builder/spec.md`

## Summary

Reemplazar la página provisional `/prompts` por un **Constructor y Guía Interactiva de Prompts** 100% frontend sin dependencias externas nuevas, basado en el marco estándar de 7 bloques (`role`, `context`, `task`, `constraints`, `tone`, `format`, `examples`), guías educativas colapsables, chips de sugerencias rápidas, ensamblador en vivo (`markdown` / `plain`) con resaltado de marcadores `[...]`, medidor determinista de calidad (`Básico` / `Bueno` / `Óptimo`), exportación directa `.txt`/`.md`, catálogo inmutable de 7 plantillas académicas recomendadas y persistencia local de "Mis Prompts Guardados" en IndexedDB (`Dexie` versión 3 en `src/lib/db/dexie-db.ts`).

## Technical Context

**Language/Version**: TypeScript `5.x` (`strict: true`), Next.js `16.4.6` (App Router), React `19.3.0`  
**Primary Dependencies**: `dexie` (`^4.4.7`), `dexie-react-hooks` (`^4.4.0`), `lucide-react` (`^1.84.0`), `clsx`/`tailwind-merge`, componentes locales `shadcn/ui` en `src/components/ui/` (sin librerías externas nuevas; `crypto.randomUUID()` nativo)  
**Storage**: IndexedDB vía Dexie.js (`src/lib/db/dexie-db.ts` versión 3 añadiendo tabla `prompts: "&id, category, updatedAt, createdAt"`)  
**Testing**: Verificación estática (`npx tsc --noEmit`, `npm run lint`, `npm run build`) y escenarios end-to-end de `quickstart.md`  
**Target Platform**: Navegadores modernos de escritorio (`>= 1024 px`) y móviles/tablets (`< 1024 px`)  
**Project Type**: Aplicación web frontend local-first (sin backend)  
**Performance Goals**: Ensamblado y evaluación de calidad instantáneos (< 10 ms por pulsación); consultas reactivas en IndexedDB con `useLiveQuery`  
**Constraints**: Sin llamadas a APIs externas de IA; componentes interactivos con `'use client'`; `src/app/prompts/page.tsx` mantiene `MainNavbar` y renderiza el espacio de trabajo en cliente sin errores de SSR/hidratación; UI 100% en español  
**Scale/Scope**: 1 ruta (`/prompts`), 1 motor puro (`promptEngine.ts`), 1 servicio Dexie (`promptService.ts`), 1 catálogo de plantillas (`promptTemplates.ts`), 5 componentes en `src/components/prompt-builder/`

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

1. **I. 100% Frontend Architecture**: PASS — Ensamblado, evaluación de calidad, exportación `.txt`/`.md` (`Blob`) y biblioteca funcionan 100% en el navegador.
2. **II. Local-Only Persistence (IndexedDB)**: PASS — "Mis Prompts Guardados" persiste en la tabla `prompts` de `app-study-chepita-db` (Dexie v3).
3. **III. Mobile-First Responsive Workspace**: PASS — Escritorio (`lg+`): pestañas superiores (`Constructor` | `Biblioteca`) + 2 columnas (formulario + vista previa sticky) + drawer rápido; móvil/tablet (`< lg`): 3 pestañas (`Constructor`, `Vista Previa`, `Biblioteca`).
4. **IV. Strict Client-Side Rendering Boundaries**: PASS — Todos los componentes del constructor y `promptService` usan `'use client'`; `src/app/prompts/page.tsx` monta `PromptBuilderWorkspace` de forma segura sin acceder a `window`/IndexedDB en SSR.
5. **V. Spanish UI & Component Standards**: PASS — Toda la interfaz, guías, chips, plantillas y notificaciones usan español claro con `shadcn/ui` y `lucide-react`.
6. **VI. Auto-Save & Local Export**: PASS — Guardado explícito e inmediato en IndexedDB para biblioteca personal y exportación local en `.txt` y `.md`.

## Project Structure

### Documentation (this feature)

```text
specs/007-interactive-prompt-builder/
├── plan.md              # Este archivo
├── research.md          # Fase 0: decisiones técnicas y esquema Dexie v3
├── data-model.md        # Fase 1: PromptBlocks, PromptTemplate, QualityResult
├── quickstart.md        # Fase 1: guía de validación end-to-end
├── contracts/           # Fase 1: contratos de promptEngine y promptService
│   └── prompt-builder-contract.md
└── tasks.md             # Fase 2 (/speckit-tasks)
```

### Source Code (repository root)

```text
src/
├── app/
│   └── prompts/
│       └── page.tsx                              # Reemplazar placeholder con MainNavbar + PromptBuilderWorkspace
├── types/
│   └── prompt.ts                                 # PromptBlockKey, PromptCategory, PromptStyleMode, PromptTemplate, PROMPT_BLOCK_GUIDES
├── lib/
│   ├── db/
│   │   └── dexie-db.ts                           # Añadir version(3) con tabla `prompts` y SavedPromptRecord
│   ├── promptEngine.ts                           # assemblePrompt, evaluatePromptQuality, exportPromptFile
│   ├── promptService.ts                          # CRUD Dexie para `prompts`
│   └── templates/
│       └── promptTemplates.ts                    # 7 plantillas académicas y de agentes IA inmutables
└── components/
    └── prompt-builder/
        ├── PromptBuilderWorkspace.tsx            # Contenedor responsivo (2 cols + drawer en lg+; 3 tabs en <lg)
        ├── PromptBlockField.tsx                  # Bloque con guía colapsable, buen vs mal ejemplo, chips y textarea
        ├── PromptPreviewPanel.tsx                # Vista previa resaltando [...], medidor calidad, contador, acciones
        ├── PromptLibrary.tsx                     # Pestañas Plantillas Guía y Mis Prompts (buscar, filtrar, acciones)
        └── SavePromptDialog.tsx                  # Modal guardar nuevo / actualizar existente / guardar como copia
```

**Structure Decision**: Se adopta exactamente la estructura solicitada (`src/types/prompt.ts`, `src/lib/promptEngine.ts`, `src/lib/promptService.ts`, `src/lib/templates/promptTemplates.ts`, `src/components/prompt-builder/*`), adaptando el enlace de base de datos al archivo real existente `src/lib/db/dexie-db.ts`.

## Complexity Tracking

No hay violaciones a la Constitución; no se requieren excepciones.
