function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

interface SelfContainedHtmlParams {
  title: string;
  exportedAtLabel: string;
  dataUrl: string;
  width: number;
  height: number;
  backgroundColor: string | null;
}

/**
 * Genera un archivo HTML5 100% autocontenido (sin internet ni recursos externos)
 * con título, fecha de exportación, controles básicos de zoom y botón de impresión.
 */
export function buildSelfContainedHtml({
  title,
  exportedAtLabel,
  dataUrl,
  width,
  height,
  backgroundColor,
}: SelfContainedHtmlParams): string {
  const safeTitle = escapeHtml(title);
  const safeDate = escapeHtml(exportedAtLabel);
  const canvasBg = backgroundColor ?? "transparent";
  const pageBg = backgroundColor ?? "#f8fafc";

  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${safeTitle} — Exportación</title>
  <style>
    :root {
      color-scheme: light;
      --border: #e2e8f0;
      --text: #0f172a;
      --muted: #64748b;
      --surface: #ffffff;
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background: ${pageBg};
      color: var(--text);
      min-height: 100vh;
      display: flex;
      flex-direction: column;
    }
    header {
      position: sticky;
      top: 0;
      z-index: 10;
      background: rgba(255, 255, 255, 0.95);
      border-bottom: 1px solid var(--border);
      padding: 12px 20px;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      backdrop-filter: blur(6px);
    }
    .meta h1 {
      margin: 0;
      font-size: 1.05rem;
      font-weight: 700;
    }
    .meta p {
      margin: 2px 0 0;
      font-size: 0.78rem;
      color: var(--muted);
    }
    .controls {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }
    button {
      appearance: none;
      border: 1px solid var(--border);
      background: var(--surface);
      color: var(--text);
      border-radius: 8px;
      padding: 6px 11px;
      font-size: 0.82rem;
      font-weight: 600;
      cursor: pointer;
    }
    button:hover { background: #f1f5f9; }
    button.primary {
      background: #2563eb;
      border-color: #2563eb;
      color: #ffffff;
    }
    button.primary:hover { background: #1d4ed8; }
    .zoom-label {
      min-width: 48px;
      text-align: center;
      font-size: 0.82rem;
      font-weight: 600;
      color: var(--muted);
    }
    main {
      flex: 1;
      overflow: auto;
      padding: 24px;
      display: flex;
      align-items: flex-start;
      justify-content: center;
    }
    .stage {
      background: ${canvasBg};
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 12px;
      box-shadow: 0 4px 20px rgba(15, 23, 42, 0.06);
      transform-origin: top center;
      transition: transform 0.15s ease;
    }
    .stage img {
      display: block;
      max-width: 100%;
      width: ${Math.max(1, Math.round(width))}px;
      height: auto;
      aspect-ratio: ${Math.max(1, width)} / ${Math.max(1, height)};
    }
    @media print {
      header { display: none !important; }
      body { background: #ffffff !important; }
      main { padding: 0; overflow: visible; }
      .stage {
        border: none;
        box-shadow: none;
        transform: none !important;
        padding: 0;
      }
      .stage img { width: 100%; max-width: 100%; }
    }
  </style>
</head>
<body>
  <header>
    <div class="meta">
      <h1>${safeTitle}</h1>
      <p>Exportado el ${safeDate}</p>
    </div>
    <div class="controls">
      <button type="button" id="zoom-out" aria-label="Alejar">-</button>
      <span class="zoom-label" id="zoom-value">100%</span>
      <button type="button" id="zoom-in" aria-label="Acercar">+</button>
      <button type="button" id="zoom-reset">Restablecer</button>
      <button type="button" class="primary" id="print-btn">Imprimir</button>
    </div>
  </header>
  <main>
    <div class="stage" id="stage">
      <img src="${dataUrl}" alt="${safeTitle}" />
    </div>
  </main>
  <script>
    (function () {
      var zoom = 1;
      var stage = document.getElementById("stage");
      var label = document.getElementById("zoom-value");
      function applyZoom() {
        stage.style.transform = "scale(" + zoom + ")";
        label.textContent = Math.round(zoom * 100) + "%";
      }
      document.getElementById("zoom-in").addEventListener("click", function () {
        zoom = Math.min(2.5, Math.round((zoom + 0.15) * 100) / 100);
        applyZoom();
      });
      document.getElementById("zoom-out").addEventListener("click", function () {
        zoom = Math.max(0.4, Math.round((zoom - 0.15) * 100) / 100);
        applyZoom();
      });
      document.getElementById("zoom-reset").addEventListener("click", function () {
        zoom = 1;
        applyZoom();
      });
      document.getElementById("print-btn").addEventListener("click", function () {
        window.print();
      });
    })();
  </script>
</body>
</html>`;
}
