<!--
Sync Impact Report
- Version change: 1.0.0 -> 2.0.0 (MAJOR: redefined core architecture from Server-First to 100% Frontend Local-First and established 6 mandatory project principles)
- Modified principles:
  - I. App Router & Server-First Architecture -> I. 100% Frontend Architecture (No Backend)
  - II. Strict TypeScript & Module Boundaries -> II. Local-Only Browser Persistence (IndexedDB / Dexie.js)
  - III. Spec-Driven & Verifiable Quality -> III. Mobile-First Responsive Workspace Layout
  - IV. Tailwind CSS & Accessible UI Discipline -> IV. Client-Only Browser API Boundaries
  - V. Simplicity & YAGNI -> V. Consistent Spanish UI (shadcn/ui & lucide-react)
- Added principles:
  - VI. Debounced Auto-Save & Local Multi-Format Export
- Added sections: None (updated Technology Stack & Architecture Constraints and Development Workflow & Quality Gates)
- Removed sections: None
- Follow-up TODOs: None
-->
# app-study-chepita Constitution

## Core Principles

### I. 100% Frontend Architecture (No Backend)
The application MUST be 100% frontend with zero backend services, zero server-side API routes, and zero external database dependencies. It MUST be built with Next.js (App Router) under `src/app/`, strict TypeScript (`strict: true`, `@/*` mapped to `src/*`), and Tailwind CSS.

### II. Local-Only Browser Persistence (IndexedDB / Dexie.js)
All application data—including projects, prompts, and images stored as `Blob`—MUST be persisted exclusively in the browser using IndexedDB via Dexie.js. No user content, project state, or binary assets may be transmitted to or stored on a remote server.

### III. Mobile-First Responsive Workspace Layout
The interface MUST follow a mobile-first responsive design:
- **Desktop**: A 3-panel layout comprising the Elements panel (left), Canvas (center), and Inspector panel (right).
- **Mobile & Tablet**: A full-screen canvas with collapsible drawers for Elements and Inspector controls.

### IV. Client-Only Browser API Boundaries
Every component that accesses browser-only APIs—including HTML5 Canvas, React Flow, Konva, IndexedDB/Dexie, and client-side export utilities—MUST declare `'use client'` at the top of the file and MUST be loaded dynamically via `next/dynamic(..., { ssr: false })` from server or parent boundaries to prevent SSR hydration or runtime errors.

### V. Consistent Spanish UI (shadcn/ui & lucide-react)
All user interface components MUST maintain a clean, consistent visual language built on `shadcn/ui` primitives and `lucide-react` icons, styled with Tailwind CSS. All visible UI copy, labels, tooltips, dialogs, and error messages MUST be in Spanish.

### VI. Debounced Auto-Save & Local Multi-Format Export
Every diagram MUST support automatic local saving to IndexedDB with a debounce delay to avoid excessive writes during active editing. Every diagram MUST also support 100% local, client-side export to PDF, PNG, JPG, JPEG, and self-contained HTML (embedding styles and assets with no external runtime dependencies).

## Technology Stack & Architecture Constraints

- **Framework**: Next.js `16.4.6` (App Router, `src/` directory, `@/*` import alias, client-only dynamic loading for browser-dependent modules).
- **Runtime & Language**: React `19.3.0`, TypeScript `^5` (`strict: true`), Node.js tooling only for build/dev.
- **Styling & UI**: Tailwind CSS `4.3.3` (`@tailwindcss/turbopack`), `shadcn/ui`, `lucide-react`.
- **Local Persistence**: IndexedDB via Dexie.js (projects, prompts, and image `Blob` records).
- **Canvas & Export**: Browser-only diagramming (e.g., React Flow, Konva, Canvas) and local export pipelines (PDF, PNG, JPG, JPEG, self-contained HTML) loaded with `next/dynamic(..., { ssr: false })`.
- **Framework Guidance**: All Next.js usage MUST align with `AGENTS.md` and `node_modules/next/dist/docs/`.

## Development Workflow & Quality Gates

- **Specification First**: New capabilities start with `/speckit-specify` and MUST explicitly verify compliance with all six Core Principles before planning.
- **Planning & Tasking**: Technical design is captured via `/speckit-plan` and broken into ordered tasks via `/speckit-tasks`.
- **Verification Gate**: Before finalizing any implementation task, run `npm run lint` and verify `npm run build` succeeds cleanly without TypeScript, SSR, or Next.js errors.

## Governance

This constitution supersedes all ad-hoc development practices in `app-study-chepita`. Amendments MUST be made through `/speckit-constitution` with semantic versioning:
- **MAJOR**: Removal or backward-incompatible redefinition of an existing principle.
- **MINOR**: Addition of a new principle, section, or material expansion of existing guidance.
- **PATCH**: Clarifications, wording improvements, or non-semantic fixes.

All specifications, implementation plans, and code changes MUST be reviewed against these six principles for compliance.

**Version**: 2.0.0 | **Ratified**: 2026-12-01 | **Last Amended**: 2026-12-01
