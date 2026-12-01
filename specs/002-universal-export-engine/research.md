# Research & Technical Decisions: Feature 2

**Feature**: `002-universal-export-engine` | **Date**: 2026-12-01

## 1. Client-Side DOM/SVG to Raster Conversion (`html-to-image`)

- **Decision**: Use `html-to-image` (`toPng`, `toJpeg`) inside a `'use client'` export module (`src/lib/export/export-engine.ts`).
- **Rationale**: `html-to-image` converts any DOM subtree (including inline `<svg>` diagrams, HTML cards, and React Flow containers) directly into PNG or JPEG data URLs in the browser using `pixelRatio` (`1`, `2`, `3`), `backgroundColor` (`undefined` for transparent PNG, `#ffffff` or custom hex for solid backgrounds), and `quality` (`0.60`–`1.00` for JPEG).
- **Alternatives considered**:
  - `html2canvas`: Frequently struggles with modern Tailwind CSS v4 `oklch`/CSS variables and SVG rendering fidelity compared to `html-to-image`.

## 2. Client-Side PDF Generation (`jspdf`)

- **Decision**: Use `jspdf` to embed the high-resolution PNG raster (rendered at the user's chosen `1x`/`2x`/`3x` scale with solid background) into a PDF document.
- **Rationale**: Supports exact custom dimensions (`format: [widthPt, heightPt]`) for `"Ajustar al diagrama"` as well as standard `"a4"` and `"letter"` formats with `"portrait"` / `"landscape"` (or automatic aspect-ratio selection), centering the diagram with clean margins.
- **Alternatives considered**:
  - `window.print()` only: Cannot produce a direct `.pdf` download with user-selected filename and page sizing.

## 3. Explicit `.jpg` vs `.jpeg` Extension & Background Safety

- **Decision**: Both `jpg` and `jpeg` use `image/jpeg` encoding with the user's `quality / 100` slider (`0.60..1.00`) and a mandatory solid background (`#ffffff` or custom hex), while preserving the exact `.jpg` or `.jpeg` extension on download.
- **Rationale**: Satisfies `FR-002`, `FR-005`, `FR-006`, `FR-007`, and `SC-002`. Auto-switching `backgroundMode` from `"transparent"` to `"white"` whenever format changes from `png`/`html` to `jpg`/`jpeg`/`pdf` prevents black-background artifacts.

## 4. Self-Contained Offline HTML5 Export

- **Decision**: Generate a standalone HTML5 string embedding the rendered high-resolution PNG data URL (`1x`/`2x`/`3x`), inline `<style>`, and inline `<script>` for zoom controls (`-`, `100%`, `+`) and `window.print()`, with `@media print` hiding toolbar controls.
- **Rationale**: Zero external CDN/font/script requests (`FR-009`, `SC-003`), works identically for DOM, SVG, React Flow, and Konva engines, and supports transparent, white, or custom backgrounds.

## 5. Lightweight Spanish Toast Notifications

- **Decision**: Implement a minimal client-only `ToastBanner` / `useToast` utility (`src/components/ui/toast.tsx`) styled with Tailwind CSS v4 and `lucide-react` icons.
- **Rationale**: Avoids React 19 peer-dependency friction while providing consistent Spanish success/error toast feedback (`FR-011`).
