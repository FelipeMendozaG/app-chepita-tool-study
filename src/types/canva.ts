export type ArtboardPresetId =
  | "presentation-16-9"
  | "infographic-vertical"
  | "a4-vertical"
  | "square-post"
  | "custom";

export interface ArtboardPreset {
  id: ArtboardPresetId;
  label: string;
  width: number;
  height: number;
}

export const ARTBOARD_PRESETS: ArtboardPreset[] = [
  {
    id: "presentation-16-9",
    label: "Presentación / Diapositiva 16:9",
    width: 1280,
    height: 720,
  },
  {
    id: "infographic-vertical",
    label: "Infografía vertical",
    width: 800,
    height: 1400,
  },
  {
    id: "a4-vertical",
    label: "Hoja A4 Vertical",
    width: 794,
    height: 1123,
  },
  {
    id: "square-post",
    label: "Cuadrado / Post",
    width: 1080,
    height: 1080,
  },
  {
    id: "custom",
    label: "Tamaño personalizado",
    width: 1280,
    height: 720,
  },
];

export const MIN_ARTBOARD_SIZE = 100;
export const MAX_ARTBOARD_SIZE = 4000;

export function clampArtboardDimension(value: number): number {
  if (!Number.isFinite(value)) return 1280;
  return Math.max(MIN_ARTBOARD_SIZE, Math.min(MAX_ARTBOARD_SIZE, Math.round(value)));
}

export interface ArtboardConfig {
  presetId: ArtboardPresetId;
  width: number;
  height: number;
  backgroundColor: string;
  transparentBackground: boolean;
}

export const DEFAULT_ARTBOARD_CONFIG: ArtboardConfig = {
  presetId: "presentation-16-9",
  width: 1280,
  height: 720,
  backgroundColor: "#ffffff",
  transparentBackground: false,
};

export type CanvaFontFamilyKey =
  | "sans"
  | "serif"
  | "mono"
  | "display"
  | "cursive";

export interface CanvaFontOption {
  key: CanvaFontFamilyKey;
  label: string;
  cssFamily: string;
}

export const CANVA_FONT_FAMILIES: Record<CanvaFontFamilyKey, CanvaFontOption> = {
  sans: {
    key: "sans",
    label: "Sans",
    cssFamily: "Inter, ui-sans-serif, system-ui, sans-serif",
  },
  serif: {
    key: "serif",
    label: "Serif",
    cssFamily: 'Georgia, Cambria, "Times New Roman", serif',
  },
  mono: {
    key: "mono",
    label: "Mono",
    cssFamily: '"JetBrains Mono", ui-monospace, SFMono-Regular, monospace',
  },
  display: {
    key: "display",
    label: "Display",
    cssFamily: '"Trebuchet MS", "Arial Black", Impact, sans-serif',
  },
  cursive: {
    key: "cursive",
    label: "Cursiva",
    cssFamily: '"Comic Sans MS", "Brush Script MT", cursive',
  },
};

export interface CanvaElementBase {
  id: string;
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  opacity: number;
  visible: boolean;
  locked: boolean;
}

export interface CanvaTextElement extends CanvaElementBase {
  type: "text";
  text: string;
  fontFamily: CanvaFontFamilyKey;
  fontSize: number;
  fontWeight: "normal" | "bold";
  fontStyle: "normal" | "italic";
  align: "left" | "center" | "right";
  fill: string;
}

export type CanvaShapeKind =
  | "rect"
  | "rounded-rect"
  | "circle"
  | "triangle"
  | "star";

export interface CanvaShapeElement extends CanvaElementBase {
  type: "shape";
  shapeKind: CanvaShapeKind;
  fill: string;
  stroke: string;
  strokeWidth: number;
  cornerRadius: number;
}

export type CanvaLineKind = "line" | "arrow";

export interface CanvaLineElement extends CanvaElementBase {
  type: "line";
  lineKind: CanvaLineKind;
  stroke: string;
  strokeWidth: number;
}

export type CanvaImageFit = "contain" | "cover" | "fill";

export interface CanvaImageElement extends CanvaElementBase {
  type: "image";
  assetId: string;
  imageFit: CanvaImageFit;
  cornerRadius: number;
  stroke: string;
  strokeWidth: number;
}

export type CanvaElement =
  | CanvaTextElement
  | CanvaShapeElement
  | CanvaLineElement
  | CanvaImageElement;

export interface CanvaDiagramData {
  artboard: ArtboardConfig;
  elements: CanvaElement[];
}

export function createDefaultCanvaData(): CanvaDiagramData {
  return {
    artboard: { ...DEFAULT_ARTBOARD_CONFIG },
    elements: [],
  };
}

export function normalizeCanvaData(raw: unknown): CanvaDiagramData {
  if (!raw || typeof raw !== "object") {
    return createDefaultCanvaData();
  }
  const obj = raw as Partial<CanvaDiagramData>;
  const rawArtboard = obj.artboard;
  const artboard: ArtboardConfig = rawArtboard
    ? {
        presetId:
          rawArtboard.presetId &&
          ARTBOARD_PRESETS.some((p) => p.id === rawArtboard.presetId)
            ? rawArtboard.presetId
            : "custom",
        width: clampArtboardDimension(rawArtboard.width ?? 1280),
        height: clampArtboardDimension(rawArtboard.height ?? 720),
        backgroundColor:
          typeof rawArtboard.backgroundColor === "string" &&
          rawArtboard.backgroundColor.trim()
            ? rawArtboard.backgroundColor
            : "#ffffff",
        transparentBackground: Boolean(rawArtboard.transparentBackground),
      }
    : { ...DEFAULT_ARTBOARD_CONFIG };

  const elements = Array.isArray(obj.elements)
    ? obj.elements.filter(
        (item): item is CanvaElement =>
          Boolean(item) &&
          typeof item === "object" &&
          typeof item.id === "string" &&
          typeof item.type === "string",
      )
    : [];

  return { artboard, elements };
}

export type CanvaTextPresetKind = "title" | "subtitle" | "body";

export function createCanvaTextElement(
  kind: CanvaTextPresetKind,
  artboard: ArtboardConfig,
  position?: { x: number; y: number },
): CanvaTextElement {
  const presets: Record<
    CanvaTextPresetKind,
    {
      name: string;
      text: string;
      fontSize: number;
      fontWeight: "normal" | "bold";
      width: number;
      height: number;
      fill: string;
    }
  > = {
    title: {
      name: "Título grande",
      text: "Título principal",
      fontSize: 52,
      fontWeight: "bold",
      width: 520,
      height: 76,
      fill: "#0f172a",
    },
    subtitle: {
      name: "Subtítulo",
      text: "Subtítulo de sección",
      fontSize: 30,
      fontWeight: "bold",
      width: 420,
      height: 48,
      fill: "#334155",
    },
    body: {
      name: "Cuerpo de texto",
      text: "Haz doble clic para editar este párrafo con tus apuntes o ideas.",
      fontSize: 18,
      fontWeight: "normal",
      width: 400,
      height: 72,
      fill: "#475569",
    },
  };

  const cfg = presets[kind];
  const x = position
    ? Math.round(position.x - cfg.width / 2)
    : Math.round((artboard.width - cfg.width) / 2);
  const y = position
    ? Math.round(position.y - cfg.height / 2)
    : Math.round((artboard.height - cfg.height) / 2);

  return {
    id: crypto.randomUUID(),
    type: "text",
    name: cfg.name,
    x,
    y,
    width: cfg.width,
    height: cfg.height,
    rotation: 0,
    opacity: 1,
    visible: true,
    locked: false,
    text: cfg.text,
    fontFamily: "sans",
    fontSize: cfg.fontSize,
    fontWeight: cfg.fontWeight,
    fontStyle: "normal",
    align: "left",
    fill: cfg.fill,
  };
}

export function createCanvaShapeElement(
  shapeKind: CanvaShapeKind,
  artboard: ArtboardConfig,
  position?: { x: number; y: number },
): CanvaShapeElement {
  const labels: Record<CanvaShapeKind, string> = {
    rect: "Rectángulo",
    "rounded-rect": "Rectángulo redondeado",
    circle: "Círculo / Elipse",
    triangle: "Triángulo",
    star: "Estrella",
  };
  const colors: Record<CanvaShapeKind, { fill: string; stroke: string }> = {
    rect: { fill: "#dbeafe", stroke: "#2563eb" },
    "rounded-rect": { fill: "#ede9fe", stroke: "#7c3aed" },
    circle: { fill: "#dcfce7", stroke: "#16a34a" },
    triangle: { fill: "#fef3c7", stroke: "#d97706" },
    star: { fill: "#fce7f3", stroke: "#db2777" },
  };
  const width = shapeKind === "circle" || shapeKind === "star" ? 160 : 200;
  const height = shapeKind === "circle" || shapeKind === "star" ? 160 : 140;
  const x = position
    ? Math.round(position.x - width / 2)
    : Math.round((artboard.width - width) / 2);
  const y = position
    ? Math.round(position.y - height / 2)
    : Math.round((artboard.height - height) / 2);

  return {
    id: crypto.randomUUID(),
    type: "shape",
    name: labels[shapeKind],
    shapeKind,
    x,
    y,
    width,
    height,
    rotation: 0,
    opacity: 1,
    visible: true,
    locked: false,
    fill: colors[shapeKind].fill,
    stroke: colors[shapeKind].stroke,
    strokeWidth: 2,
    cornerRadius: shapeKind === "rounded-rect" ? 18 : 0,
  };
}

export function createCanvaLineElement(
  lineKind: CanvaLineKind,
  artboard: ArtboardConfig,
  position?: { x: number; y: number },
): CanvaLineElement {
  const width = 240;
  const height = 28;
  const x = position
    ? Math.round(position.x - width / 2)
    : Math.round((artboard.width - width) / 2);
  const y = position
    ? Math.round(position.y - height / 2)
    : Math.round((artboard.height - height) / 2);

  return {
    id: crypto.randomUUID(),
    type: "line",
    name: lineKind === "arrow" ? "Flecha" : "Línea",
    lineKind,
    x,
    y,
    width,
    height,
    rotation: 0,
    opacity: 1,
    visible: true,
    locked: false,
    stroke: "#0f172a",
    strokeWidth: 4,
  };
}

export function createCanvaImageElement(
  assetId: string,
  name: string,
  artboard: ArtboardConfig,
  naturalSize?: { width: number; height: number },
  position?: { x: number; y: number },
): CanvaImageElement {
  let width = 320;
  let height = 220;
  if (naturalSize && naturalSize.width > 0 && naturalSize.height > 0) {
    const maxDim = Math.min(380, Math.round(artboard.width * 0.55));
    const ratio = Math.min(
      maxDim / naturalSize.width,
      maxDim / naturalSize.height,
      1,
    );
    width = Math.max(60, Math.round(naturalSize.width * ratio));
    height = Math.max(60, Math.round(naturalSize.height * ratio));
  }

  const x = position
    ? Math.round(position.x - width / 2)
    : Math.round((artboard.width - width) / 2);
  const y = position
    ? Math.round(position.y - height / 2)
    : Math.round((artboard.height - height) / 2);

  return {
    id: crypto.randomUUID(),
    type: "image",
    name: name || "Imagen",
    assetId,
    x,
    y,
    width,
    height,
    rotation: 0,
    opacity: 1,
    visible: true,
    locked: false,
    imageFit: "contain",
    cornerRadius: 0,
    stroke: "#0f172a",
    strokeWidth: 0,
  };
}
