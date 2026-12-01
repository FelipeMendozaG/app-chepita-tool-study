"use client";

import { toJpeg, toPng } from "html-to-image";
import { jsPDF } from "jspdf";
import {
  EXPORT_FORMAT_CATALOG,
  type BackgroundMode,
  type ExportFormatId,
  type ExportOptions,
  type ExportScale,
  type ExportTarget,
} from "@/lib/export/export-types";
import { buildSelfContainedHtml } from "@/lib/export/html-template";

const INVALID_FILENAME_CHARS = /[\\/:*?"<>|]+/g;

/**
 * Sanitiza un título para usarlo como nombre de archivo seguro.
 */
export function sanitizeFileName(raw: string, fallback = "diagrama"): string {
  const cleaned = raw
    .replace(INVALID_FILENAME_CHARS, " ")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);

  return cleaned || fallback;
}

export function resolveBackgroundColor(
  format: ExportFormatId,
  backgroundMode: BackgroundMode,
  customColor: string,
): string | null {
  const supportsTransparency =
    EXPORT_FORMAT_CATALOG[format].supportsTransparency;
  if (backgroundMode === "transparent" && supportsTransparency) {
    return null;
  }
  if (backgroundMode === "custom" && /^#[0-9a-fA-F]{6}$/.test(customColor)) {
    return customColor;
  }
  return "#ffffff";
}

function getDomDimensions(element: HTMLElement): {
  width: number;
  height: number;
} {
  const rect = element.getBoundingClientRect();
  const width = Math.max(1, Math.round(rect.width || element.offsetWidth || 800));
  const height = Math.max(
    1,
    Math.round(rect.height || element.offsetHeight || 500),
  );
  return { width, height };
}

function triggerBlobDownload(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

async function dataUrlToBlob(dataUrl: string): Promise<Blob> {
  const response = await fetch(dataUrl);
  return response.blob();
}

async function renderPngDataUrl(
  target: ExportTarget,
  scale: ExportScale,
  backgroundColor: string | null,
): Promise<{ dataUrl: string; width: number; height: number }> {
  if (target.kind === "image-generator") {
    return target.generateImage({ scale, backgroundColor });
  }

  const { width, height } = getDomDimensions(target.element);
  const dataUrl = await toPng(target.element, {
    pixelRatio: scale,
    backgroundColor: backgroundColor ?? undefined,
    cacheBust: true,
  });

  return { dataUrl, width, height };
}

/**
 * Genera una vista previa ligera (1x) para el Modal de Exportación.
 */
export async function generatePreviewDataUrl(
  target: ExportTarget,
  options: Pick<
    ExportOptions,
    "format" | "backgroundMode" | "customBackgroundColor"
  >,
): Promise<string> {
  const bg = resolveBackgroundColor(
    options.format,
    options.backgroundMode,
    options.customBackgroundColor,
  );
  const result = await renderPngDataUrl(target, 1, bg);
  return result.dataUrl;
}

/**
 * Ejecuta la exportación local en cualquiera de los 5 formatos obligatorios.
 */
export async function exportDiagram(
  target: ExportTarget,
  projectTitle: string,
  options: ExportOptions,
): Promise<{ downloadedFileName: string }> {
  const cleanName = sanitizeFileName(options.fileName, "");
  if (!cleanName) {
    throw new Error("Ingresa un nombre de archivo válido antes de exportar.");
  }

  const formatMeta = EXPORT_FORMAT_CATALOG[options.format];
  const finalFileName = `${cleanName}.${formatMeta.extension}`;
  const bgColor = resolveBackgroundColor(
    options.format,
    options.backgroundMode,
    options.customBackgroundColor,
  );

  if (options.format === "png") {
    const { dataUrl } = await renderPngDataUrl(target, options.scale, bgColor);
    const blob = await dataUrlToBlob(dataUrl);
    triggerBlobDownload(blob, finalFileName);
    return { downloadedFileName: finalFileName };
  }

  if (options.format === "jpg" || options.format === "jpeg") {
    const quality = Math.min(1, Math.max(0.6, options.jpegQuality / 100));
    let dataUrl: string;

    if (target.kind === "dom") {
      dataUrl = await toJpeg(target.element, {
        pixelRatio: options.scale,
        backgroundColor: bgColor ?? "#ffffff",
        quality,
        cacheBust: true,
      });
    } else {
      const png = await renderPngDataUrl(
        target,
        options.scale,
        bgColor ?? "#ffffff",
      );
      dataUrl = png.dataUrl;
    }

    const blob = await dataUrlToBlob(dataUrl);
    triggerBlobDownload(blob, finalFileName);
    return { downloadedFileName: finalFileName };
  }

  if (options.format === "pdf") {
    const solidBg = bgColor ?? "#ffffff";
    const { dataUrl, width, height } = await renderPngDataUrl(
      target,
      options.scale,
      solidBg,
    );

    const orientation: "landscape" | "portrait" =
      options.pdfOrientation === "auto"
        ? width >= height
          ? "landscape"
          : "portrait"
        : options.pdfOrientation;

    if (options.pdfPageSize === "fit") {
      const margin = 24;
      const pdfWidth = width + margin * 2;
      const pdfHeight = height + margin * 2;
      const doc = new jsPDF({
        orientation: pdfWidth >= pdfHeight ? "landscape" : "portrait",
        unit: "pt",
        format: [pdfWidth, pdfHeight],
      });
      doc.setFillColor(solidBg);
      doc.rect(0, 0, pdfWidth, pdfHeight, "F");
      doc.addImage(dataUrl, "PNG", margin, margin, width, height);
      doc.save(finalFileName);
      return { downloadedFileName: finalFileName };
    }

    const doc = new jsPDF({
      orientation,
      unit: "pt",
      format: options.pdfPageSize,
    });

    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 32;
    const availW = pageWidth - margin * 2;
    const availH = pageHeight - margin * 2;
    const ratio = Math.min(availW / width, availH / height);
    const drawW = width * ratio;
    const drawH = height * ratio;
    const offsetX = (pageWidth - drawW) / 2;
    const offsetY = (pageHeight - drawH) / 2;

    doc.setFillColor(solidBg);
    doc.rect(0, 0, pageWidth, pageHeight, "F");
    doc.addImage(dataUrl, "PNG", offsetX, offsetY, drawW, drawH);
    doc.save(finalFileName);
    return { downloadedFileName: finalFileName };
  }

  // Formato HTML autocontenido
  const { dataUrl, width, height } = await renderPngDataUrl(
    target,
    options.scale,
    bgColor,
  );
  const exportedAtLabel = new Intl.DateTimeFormat("es-ES", {
    dateStyle: "long",
    timeStyle: "short",
  }).format(new Date());

  const html = buildSelfContainedHtml({
    title: projectTitle,
    exportedAtLabel,
    dataUrl,
    width,
    height,
    backgroundColor: bgColor,
  });

  const blob = new Blob([html], { type: "text/html;charset=utf-8" });
  triggerBlobDownload(blob, finalFileName);
  return { downloadedFileName: finalFileName };
}
