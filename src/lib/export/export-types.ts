export const EXPORT_FORMAT_IDS = [
  "png",
  "jpg",
  "jpeg",
  "pdf",
  "html",
] as const;

export type ExportFormatId = (typeof EXPORT_FORMAT_IDS)[number];
export type ExportScale = 1 | 2 | 3;
export type BackgroundMode = "white" | "transparent" | "custom";
export type PdfPageSize = "fit" | "a4" | "letter";
export type PdfOrientation = "auto" | "landscape" | "portrait";

export interface ExportFormatMeta {
  id: ExportFormatId;
  label: string;
  extension: string;
  description: string;
  supportsTransparency: boolean;
  supportsQuality: boolean;
  supportsPdfOptions: boolean;
}

export const EXPORT_FORMAT_CATALOG: Record<ExportFormatId, ExportFormatMeta> = {
  png: {
    id: "png",
    label: "PNG",
    extension: "png",
    description: "Imagen sin pérdida, ideal con fondo transparente.",
    supportsTransparency: true,
    supportsQuality: false,
    supportsPdfOptions: false,
  },
  jpg: {
    id: "jpg",
    label: "JPG",
    extension: "jpg",
    description: "Imagen ligera con compresión ajustable.",
    supportsTransparency: false,
    supportsQuality: true,
    supportsPdfOptions: false,
  },
  jpeg: {
    id: "jpeg",
    label: "JPEG",
    extension: "jpeg",
    description: "Compresión ajustable con extensión .jpeg explícita.",
    supportsTransparency: false,
    supportsQuality: true,
    supportsPdfOptions: false,
  },
  pdf: {
    id: "pdf",
    label: "PDF",
    extension: "pdf",
    description: "Documento listo para imprimir o entregar.",
    supportsTransparency: false,
    supportsQuality: false,
    supportsPdfOptions: true,
  },
  html: {
    id: "html",
    label: "HTML",
    extension: "html",
    description: "Archivo web autocontenido con zoom e impresión.",
    supportsTransparency: true,
    supportsQuality: false,
    supportsPdfOptions: false,
  },
};

export const EXPORT_FORMAT_LIST: ExportFormatMeta[] = EXPORT_FORMAT_IDS.map(
  (id) => EXPORT_FORMAT_CATALOG[id],
);

export interface ExportOptions {
  format: ExportFormatId;
  fileName: string;
  scale: ExportScale;
  backgroundMode: BackgroundMode;
  customBackgroundColor: string;
  jpegQuality: number;
  pdfPageSize: PdfPageSize;
  pdfOrientation: PdfOrientation;
}

export interface GeneratedImageResult {
  dataUrl: string;
  width: number;
  height: number;
}

export type ExportTarget =
  | {
      kind: "dom";
      element: HTMLElement;
    }
  | {
      kind: "image-generator";
      generateImage: (options: {
        scale: ExportScale;
        backgroundColor: string | null;
      }) => Promise<GeneratedImageResult>;
    };
