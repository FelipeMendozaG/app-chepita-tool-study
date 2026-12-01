# Implementation Plan: Base de la Aplicación, Dashboard de Proyectos, Almacenamiento Local y Editor Shell Responsivo

**Branch**: `001-dashboard-editor-shell` | **Date**: 2026-12-01 | **Spec**: [spec.md](file:///e:/chepita-dev/app-study-chepita/specs/001-dashboard-editor-shell/spec.md)

**Input**: Feature specification from `/specs/001-dashboard-editor-shell/spec.md`

## Summary

Construir la base 100% frontend de `app-study-chepita` en español utilizando Next.js 16 (App Router, `src/`), TypeScript estricto y Tailwind CSS v4, con persistencia local exclusiva en IndexedDB mediante Dexie.js (`dexie` + `dexie-react-hooks`). La entrega incluye la navegación superior compartida (`/` y `/prompts`), el Dashboard de proyectos con búsqueda, filtro por los 6 tipos de diagrama, estado vacío, modal de creación, acciones CRUD y respaldo/importación `.json`, además del cascarón responsivo del editor (`/editor/[type]/[id]`) con barra superior dedicada, guardado automático con debounce del título, layout de 3 columnas en escritorio (`lg+`), lienzo a pantalla completa con drawers inferiores en móvil/tablet (`< lg`) y fronteras `'use client'` + `next/dynamic({ ssr: false })`.

## Technical Context

**Language/Version**: TypeScript `^5` (`strict: true`), React `19.3.0`, Next.js `16.4.6` (App Router)  
**Primary Dependencies**: `dexie`, `dexie-react-hooks`, `lucide-react`, `shadcn/ui` primitives (`@radix-ui/react-dialog`, `@radix-ui/react-alert-dialog`, `@radix-ui/react-dropdown-menu`, `class-variance-authority`, `clsx`, `tailwind-merge`)  
**Storage**: Browser IndexedDB via Dexie.js (`app-study-chepita-db`, tabla `projects`)  
**Testing**: Verificación estática (`npm run lint`, `npx tsc --noEmit`, `npm run build`) + escenarios E2E manuales documentados en `quickstart.md`  
**Target Platform**: Navegadores modernos en escritorio (`>= 1024px`), tablet y móvil (`375px+`)  
**Project Type**: Aplicación web 100% frontend (sin backend ni rutas API)  
**Performance Goals**: Filtrado y búsqueda local instantánea (< 100 ms percibidos), autoguardado con debounce (`450ms`) sin bloqueo de escritura  
**Constraints**: 100% client-only para APIs de navegador (`'use client'` + `next/dynamic(..., { ssr: false })`), idioma español en toda la UI, sin llamadas de red externas  
**Scale/Scope**: 3 rutas (`/`, `/prompts`, `/editor/[type]/[id]`), 6 tipos de diagrama, decenas/cientos de proyectos locales en IndexedDB

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- **I. 100% Frontend Architecture (No Backend)**: PASS — Sin `src/app/api/`, sin servidor externo, Next.js App Router + TypeScript estricto + Tailwind CSS.
- **II. Local-Only Browser Persistence (IndexedDB / Dexie.js)**: PASS — Toda la persistencia de proyectos y respaldos locales pasa por Dexie.js (`src/lib/db/`).
- **III. Mobile-First Responsive Workspace Layout**: PASS — Escritorio (`lg+`) en 3 columnas (elementos, lienzo, inspector); móvil/tablet (`< lg`) lienzo a pantalla completa + barra flotante inferior con drawers (`Sheet`).
- **IV. Client-Only Browser API Boundaries**: PASS — Todo componente que usa IndexedDB, `window`, `Blob` o el Editor Shell lleva `'use client'` y se carga desde loaders `'use client'` mediante `next/dynamic(..., { ssr: false })`.
- **V. Consistent Spanish UI (`shadcn/ui` & `lucide-react`)**: PASS — Primitivas `shadcn/ui` en `src/components/ui/`, íconos de `lucide-react` y textos 100% en español.
- **VI. Debounced Auto-Save & Local Multi-Format Export**: PASS — Guardado automático con debounce (`450ms` + flush en `blur`/`Enter`) en el editor y modal placeholder de Exportar listo para Feature 2 (además de respaldo `.json` en Dashboard).

*Post-Design Re-check*: PASS — `data-model.md`, `contracts/local-storage-and-routes.md` y `research.md` mantienen todas las fronteras client-only y sin violaciones.

## Project Structure

### Documentation (this feature)

```text
specs/001-dashboard-editor-shell/
├── plan.md              # Este archivo (/speckit-plan)
├── research.md          # Decisiones técnicas (Phase 0)
├── data-model.md        # Entidades, esquema Dexie y contrato JSON (Phase 1)
├── quickstart.md        # Guía de validación end-to-end (Phase 1)
└── contracts/
    └── local-storage-and-routes.md
```

### Source Code (repository root)

```text
src/
├── app/
│   ├── globals.css
│   ├── layout.tsx                        # Lang="es", metadata en español, Toaster/Provider si aplica
│   ├── page.tsx                          # Entrada Dashboard -> DashboardClientLoader
│   ├── prompts/
│   │   └── page.tsx                      # Ruta /prompts placeholder para Feature 7
│   └── editor/
│       └── [type]/
│           └── [id]/
│               └── page.tsx              # Entrada Editor -> EditorClientLoader
├── components/
│   ├── ui/                               # Primitivas shadcn/ui (button, badge, card, dialog, alert-dialog, dropdown-menu, input, sheet)
│   ├── layout/
│   │   └── main-navbar.tsx               # Barra superior limpia ("Mis Proyectos", "Guía de Prompts", "Nuevo Proyecto")
│   ├── dashboard/
│   │   ├── dashboard-client-loader.tsx   # 'use client' + next/dynamic({ ssr: false })
│   │   ├── dashboard-view.tsx            # Buscador, filtro por 6 tipos, grilla responsiva, importar .json
│   │   ├── project-card.tsx              # Tarjeta de proyecto con badge, fecha y menú de acciones
│   │   ├── empty-state.tsx               # Estado vacío amigable con accesos rápidos
│   │   ├── new-project-modal.tsx         # Modal "Nuevo Proyecto" (título + 6 tipos + redirect)
│   │   ├── rename-project-dialog.tsx     # Diálogo para renombrar proyecto
│   │   └── delete-project-dialog.tsx     # Confirmación de eliminación
│   └── editor/
│       ├── editor-client-loader.tsx      # 'use client' + next/dynamic({ ssr: false })
│       ├── editor-shell.tsx              # Cascarón 3 columnas (lg+) y pantalla completa + drawers (<lg)
│       ├── editor-top-bar.tsx            # Volver, título inline con debounce, estado Guardado/Guardando..., Undo/Redo, Exportar
│       ├── export-placeholder-modal.tsx  # Modal placeholder para Feature 2
│       └── editor-not-found.tsx          # Pantalla de error cuando ID no existe o type inválido
├── lib/
│   ├── utils.ts                          # Helper cn() (clsx + tailwind-merge)
│   ├── diagram-types.ts                  # Catálogo de los 6 tipos de diagrama (slug, nombre, color, ícono)
│   └── db/
│       ├── dexie-db.ts                   # Instancia StudyChepitaDB (Dexie v1)
│       ├── projects-repository.ts        # CRUD local + exportProjectBackup + importProjectBackup
│       └── backup-schema.ts              # Validación estricta de archivos .json importados
└── hooks/
    └── use-debounced-save.ts             # Hook reutilizable de autoguardado con debounce y flush
```

**Structure Decision**: Estructura única de aplicación frontend bajo `src/` alineada con Next.js 16 App Router, separando claramente las rutas (`src/app/`), primitivas `shadcn/ui` (`src/components/ui/`), módulos de dominio (`dashboard/`, `editor/`, `layout/`) y capa de persistencia local (`src/lib/db/`).

## Complexity Tracking

> Sin violaciones a la Constitución; no se requieren justificaciones adicionales.
