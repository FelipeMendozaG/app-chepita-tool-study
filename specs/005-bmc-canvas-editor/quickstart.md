# Quickstart & Validation Guide: Feature 5

**Feature**: `005-bmc-canvas-editor` | **Date**: 2026-12-01

## Verification Commands

```bash
npm run lint
npx tsc --noEmit
npm run build
npm run dev
```

## End-to-End Validation Scenarios

1. **9-Block BMC & Undo/Redo (US1)**:
   - Create a **Modelo de Negocio (BMC)** (`bmc`) project → verify 9 blocks in Spanish with guiding subtitles and editable header.
   - Add sticky notes and highlighted cards, edit inline, drag items between zones, test `Ctrl+Z` / `Ctrl+Y`, and reload (`F5`) to confirm IndexedDB persistence.
2. **Local Images, Library, Templates & Inspector (US2)**:
   - Upload a local image to a zone → verify it renders in the zone and appears in the left **Biblioteca de imágenes**; reuse it in another zone.
   - Select a zone, note/card, and image → verify Inspector controls update live.
   - Click **"Ejemplo Guía (Startup Estudiantil)"** → verify confirmation dialog and populated 9-block example.
3. **Responsive Mobile (`375px`) & Classic Grid Export (US3)**:
   - Resize to `375px` → verify stacked/collapsible zones and zone-selector movement.
   - Click **Exportar** from mobile or desktop → verify preview and downloaded PNG/JPG/JPEG/PDF/HTML render the classic 10-column horizontal 9-block grid with embedded images and zero edit buttons.
4. **JSON Backup with Assets**:
   - From Dashboard (`/`), export the BMC project `.json` and reimport it → verify zones, items, and images are preserved.
