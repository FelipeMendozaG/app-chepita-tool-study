# Data Model: Editor Libre tipo Canva

## 1. Tipos principales (`src/types/canva.ts`)

### `ArtboardPresetId` y `ArtboardConfig`
```typescript
export type ArtboardPresetId =
  | "presentation-16-9"
  | "infographic-vertical"
  | "a4-vertical"
  | "square-post"
  | "custom";

export interface ArtboardConfig {
  presetId: ArtboardPresetId;
  width: number;               // Acotado a [100, 4000] px; default 1280
  height: number;              // Acotado a [100, 4000] px; default 720
  backgroundColor: string;     // Hex color, default "#ffffff"
  transparentBackground: boolean; // Default false
}
```

### `CanvaElement` (Unión discriminada)

Campos base compartidos (`CanvaElementBase`):
- `id: string`
- `name: string` (etiqueta legible para la lista de capas, ej. `"Título"`, `"Rectángulo"`, `"Imagen"`)
- `x: number`
- `y: number`
- `width: number` (mínimo `12` px)
- `height: number` (mínimo `12` px)
- `rotation: number` (grados `-360..360`, default `0`)
- `opacity: number` (`0..1`, mapeado en UI como `0%..100%`, default `1`)
- `visible: boolean` (default `true`)
- `locked: boolean` (default `false`)

Variantes específicas:

1. **Texto (`type: "text"`)**:
   - `text: string`
   - `fontFamily: "sans" | "serif" | "mono" | "display" | "cursive"`
   - `fontSize: number` (`8..240`, default según variante Título/Subtítulo/Cuerpo)
   - `fontWeight: "normal" | "bold"`
   - `fontStyle: "normal" | "italic"`
   - `align: "left" | "center" | "right"`
   - `fill: string` (color hex)

2. **Forma (`type: "shape"`)**:
   - `shapeKind: "rect" | "rounded-rect" | "circle" | "triangle" | "star"`
   - `fill: string`
   - `stroke: string`
   - `strokeWidth: number` (`0..32`)
   - `cornerRadius: number` (`0..200`, aplica a `rect` y `rounded-rect`)

3. **Línea / Flecha (`type: "line"`)**:
   - `lineKind: "line" | "arrow"`
   - `stroke: string`
   - `strokeWidth: number` (`1..32`)
   - Nota de geometría: el trazo se dibuja horizontalmente de `(0, height/2)` a `(width, height/2)` dentro de su caja `(x, y, width, height, rotation)` para soportar rotación y redimensionamiento uniforme con `Transformer`.

4. **Imagen (`type: "image"`)**:
   - `assetId: string`
   - `imageFit: "contain" | "cover" | "fill"` (default `"contain"`)
   - `cornerRadius: number` (`0..200`, default `0`)
   - `stroke: string` (color de marco opcional, default `"transparent"`)
   - `strokeWidth: number` (`0..32`, default `0`)

### `CanvaDiagramData`
```typescript
export interface CanvaDiagramData {
  artboard: ArtboardConfig;
  elements: CanvaElement[]; // El orden del arreglo define el z-index (0 = fondo, último = frente)
}
```

## 2. Catálogo de Presets y Plantillas

- **Presets (`ARTBOARD_PRESETS`)**:
  - `presentation-16-9`: `"Presentación / Diapositiva 16:9"` (`1280 × 720 px`) — **por defecto**
  - `infographic-vertical`: `"Infografía vertical"` (`800 × 1400 px`)
  - `a4-vertical`: `"Hoja A4 Vertical"` (`794 × 1123 px`)
  - `square-post`: `"Cuadrado / Post"` (`1080 × 1080 px`)
  - `custom`: `"Tamaño personalizado"`
- **Plantillas (`CANVA_TEMPLATES` en `src/lib/templates/canva-templates.ts`)**:
  - `blank`: `"Lienzo en blanco"` (`1280 × 720`, sin elementos)
  - `summary-infographic`: `"Infografía de Resumen (3 bloques)"` (`800 × 1400`, encabezado + 3 tarjetas numeradas con títulos y cuerpos de texto)
  - `presentation-cover`: `"Portada / Lámina de Exposición"` (`1280 × 720`, acentos geométricos, título principal, subtítulo y bloque de autor/curso)

## 3. Reglas de Validación y Estado

- Dimensiones personalizadas de `artboard`: `clamp(Math.round(val), 100, 4000)`.
- Opacidad: `clamp(val, 0, 1)`.
- Orden de capas: `elements[0]` es la capa inferior y `elements[elements.length - 1]` es la capa superior. Operaciones `bringToFront`, `bringForward`, `sendBackward`, `sendToBack` y `reorderElement(fromIndex, toIndex)` mutan el orden del arreglo dentro del historial Undo/Redo (`zundo`, `limit: 50`).
- Selección (`selectedIds: string[]`), herramienta activa (`toolMode: "select" | "pan"`), `editingTextId: string | null`, y `zoom`/`pan` viven fuera del historial temporal de `zundo`.
