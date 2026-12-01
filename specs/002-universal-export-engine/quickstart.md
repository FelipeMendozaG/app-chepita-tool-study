# Quickstart & Validation Guide: Feature 2

**Feature**: `002-universal-export-engine` | **Date**: 2026-12-01

## Verification Commands

```bash
npm run lint
npx tsc --noEmit
npm run build
npm run dev
```

## End-to-End Validation Scenarios

1. **Sample Exportable Canvas & Preview (US3, FR-010, FR-013)**:
   - Open any project at `/editor/[type]/[id]`.
   - Verify the center canvas renders the rich sample diagram (project title, colored nodes, SVG connectors).
   - Click **Exportar** in the top bar → verify the Export Modal opens with a live preview of the sample diagram.
2. **Image Formats & Transparency Auto-Reset (US1, FR-002–FR-007)**:
   - Select **PNG**, choose **Transparente** background, and export → verify `.png` file downloads.
   - Switch format to **JPG** → verify background automatically switches to **Blanco**, **Transparente** is disabled, and the quality slider (`60%–100%`) appears. Export and verify `.jpg` extension.
   - Switch format to **JPEG** and export → verify `.jpeg` extension.
   - Clear the filename input and click export → verify Spanish validation message blocks export.
3. **PDF & Self-Contained HTML Export (US2, FR-008, FR-009)**:
   - Select **PDF**, test `"Ajustar al diagrama"`, `"A4"`, and `"Carta"` with orientation options, export and open the `.pdf` file.
   - Select **HTML** and export → open the downloaded `.html` file offline in a browser and verify title, export date, high-res diagram, zoom controls (`-`, `100%`, `+`), and **Imprimir** button.
4. **Responsive Modal & Toast Feedback (FR-001, FR-011)**:
   - Test on desktop (`>= 1024px`) and mobile (`375px`) viewports; confirm `"Exportando..."` loading state and Spanish success toast.
