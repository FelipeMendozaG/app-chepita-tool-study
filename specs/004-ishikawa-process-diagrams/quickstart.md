# Quickstart & Validation Guide: Feature 4

**Feature**: `004-ishikawa-process-diagrams` | **Date**: 2026-12-01

## Verification Commands

```bash
npm run lint
npx tsc --noEmit
npm run build
npm run dev
```

## End-to-End Validation Scenarios

1. **Ishikawa Auto-6M, + Categoría & 4P (US1)**:
   - Create a new **Ishikawa** project → verify 6M fishbone structure loads automatically with "Cabeza del Problema / Efecto" on the right.
   - Edit titles, colors, spine thickness; click **"+ Agregar categoría"** multiple times and verify top/bottom alternating placement.
   - Click **"Estructura 4P / Servicios"** → verify confirmation dialog appears; confirm and verify 4P layout + `Ctrl+Z` undo.
2. **Process Symbols, Swimlanes & 3-Stage Flow (US2)**:
   - Create a new **Diagrama de Proceso** project → insert a *Contenedor de Fase / Carril* and drag *Actividad*, *Subproceso*, *Documento*, *Base de Datos*, *Espera/Demora*, *Operación Manual* over it; verify all nodes remain visible and interactive above the lane.
   - Click **"Insertar flujo de proceso base (3 etapas)"** → verify 3-stage flow renders cleanly.
3. **Swimlane Inspector, Persistence & Export (US3)**:
   - Select a Swimlane → customize phase title, header color, soft background color, and border in the Inspector.
   - Reload (`F5`) to confirm IndexedDB persistence, and export in PNG/PDF/HTML to confirm clean rendering.
