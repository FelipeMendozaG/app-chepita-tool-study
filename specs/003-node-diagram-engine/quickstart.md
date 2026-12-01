# Quickstart & Validation Guide: Feature 3

**Feature**: `003-node-diagram-engine` | **Date**: 2026-12-01

## Verification Commands

```bash
npm run lint
npx tsc --noEmit
npm run build
npm run dev
```

## End-to-End Validation Scenarios

1. **Concept Map & Quick Template (US1)**:
   - Create/open a **Mapa Conceptual** (`concept-map`) project.
   - Click **"Insertar estructura inicial de tema"** → verify 1 central node + 3 connected branches appear.
   - Drag or click a *Subconcepto* from the left palette, connect handles, double-click a node and an edge to edit text/link words.
   - Test `Ctrl+Z` / `Ctrl+Y` and top-bar Undo/Redo buttons; reload page (`F5`) and verify persistence.
2. **Flowchart & Shortcuts (US1)**:
   - Create/open a **Diagrama de Flujo** (`flowchart`) project.
   - Insert *Inicio/Fin*, *Proceso*, *Decisión* (diamond), *Entrada/Salida*, *Conector*.
   - Resize a node, duplicate with `Ctrl+D`, delete with `Delete`/`Backspace`.
3. **Contextual Inspector (US2)**:
   - Deselect all → toggle grid and snap-to-grid, change default edge style.
   - Select 1 node → change shape, fill color, border color/width, text color, font size, alignment.
   - Select 1 edge → change label, path type (`bezier`/`step`/`straight`), solid/dashed, arrow direction (`none`/`end`/`both`), color, thickness.
4. **Clean Export & Empty Canvas Guard (US3)**:
   - With a node selected, open **Exportar** → verify preview frames all nodes cleanly without zoom controls, minimap, resize handles, or selection rings; download PNG/PDF/HTML.
   - On an empty diagram (0 nodes), open **Exportar** → verify Spanish notice requiring at least 1 node.
5. **Responsive Mobile (`375px`)**:
   - Open Elements and Inspector drawers from the bottom bar and tap items to insert at visible center.
