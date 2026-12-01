# Quickstart & Validation Guide: Feature 1

**Feature**: `001-dashboard-editor-shell` | **Date**: 2026-12-01

## Prerequisites

- Node.js `24.x` and npm `11.x`
- Project dependencies installed (`npm install`)

## Verification Commands

```bash
npm run lint
npm run build
npm run dev
```

Open `http://localhost:3000` in a modern browser.

## End-to-End Validation Scenarios

### 1. Navigation & `/prompts` Placeholder (US1)
1. Open `/`: verify the top bar displays "Mis Proyectos", "Guía de Prompts", and the highlighted "Nuevo Proyecto" button in Spanish.
2. Click "Guía de Prompts" → verify `/prompts` renders a clean Spanish placeholder ready for Feature 7.
3. Click "Mis Proyectos" → return to `/`.

### 2. Empty State & Project Creation (US1, US2)
1. With an empty IndexedDB, verify `/` shows the friendly empty state with quick-create actions.
2. Click "Nuevo Proyecto", try submitting empty title → verify Spanish validation message blocks submission.
3. Enter a title (e.g., `"Arquitectura Web"`), select a diagram type (e.g., `Mapa Conceptual`), and confirm → verify automatic redirect to `/editor/concept-map/<id>`.

### 3. Dashboard Search, Filter & Actions (US2)
1. Create at least 2 projects of different types (e.g., `Mapa Conceptual` and `Ishikawa`).
2. Search by title and filter by type → verify immediate list filtering.
3. Test project menu actions:
   - **Renombrar**: update title and verify persistence after page reload.
   - **Duplicar**: verify a copy appears with a distinct ID.
   - **Exportar respaldo (.json)**: verify `.json` file downloads.
   - **Eliminar**: verify confirmation dialog appears and project is removed after confirming.
4. Click "Importar proyecto (.json)":
   - Import the downloaded `.json` → verify it is added as a new project without overwriting existing ones.
   - Attempt to import an invalid `.json` file → verify Spanish error message and no data corruption.

### 4. Responsive Editor Shell & Error Handling (US3)
1. On desktop (`>= 1024px`), open `/editor/[type]/[id]` → verify top bar + 3-column layout (Elements left, Canvas center, Inspector right).
2. Edit the title inline → verify `"Guardando..."` transitions to `"Guardado"`, then reload the page to confirm persistence.
3. Click "Exportar" → verify the Spanish placeholder modal for Feature 2 opens.
4. Resize viewport to mobile (`375px`) → verify full-screen canvas and bottom floating bar with buttons that open Elements and Inspector drawers.
5. Navigate to `/editor/concept-map/nonexistent-id` and `/editor/invalid-type/123` → verify Spanish error screen ("Proyecto no encontrado o tipo inválido") with button back to `/`.
