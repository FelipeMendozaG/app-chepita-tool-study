"use client";

import Konva from "konva";
import { assetService } from "@/lib/db/asset-service";
import type { ExportScale, GeneratedImageResult } from "@/lib/export/export-types";
import {
  CANVA_FONT_FAMILIES,
  type CanvaDiagramData,
  type CanvaElement,
  type CanvaImageElement,
} from "@/types/canva";

async function loadImageFromDataUrl(
  dataUrl: string,
): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new window.Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = dataUrl;
  });
}

function drawImageElementToGroup(
  group: Konva.Group,
  el: CanvaImageElement,
  img: HTMLImageElement | null,
) {
  const container = new Konva.Group({
    x: el.x,
    y: el.y,
    width: el.width,
    height: el.height,
    rotation: el.rotation,
    opacity: el.opacity,
    clipFunc: (ctx) => {
      const r = Math.min(el.cornerRadius, el.width / 2, el.height / 2);
      if (r <= 0) {
        ctx.rect(0, 0, el.width, el.height);
      } else {
        ctx.beginPath();
        ctx.roundRect(0, 0, el.width, el.height, r);
        ctx.closePath();
      }
    },
  });

  if (img && img.naturalWidth > 0 && img.naturalHeight > 0) {
    let drawX = 0;
    let drawY = 0;
    let drawW = el.width;
    let drawH = el.height;

    if (el.imageFit === "contain") {
      const scale = Math.min(
        el.width / img.naturalWidth,
        el.height / img.naturalHeight,
      );
      drawW = img.naturalWidth * scale;
      drawH = img.naturalHeight * scale;
      drawX = (el.width - drawW) / 2;
      drawY = (el.height - drawH) / 2;
    } else if (el.imageFit === "cover") {
      const scale = Math.max(
        el.width / img.naturalWidth,
        el.height / img.naturalHeight,
      );
      drawW = img.naturalWidth * scale;
      drawH = img.naturalHeight * scale;
      drawX = (el.width - drawW) / 2;
      drawY = (el.height - drawH) / 2;
    }

    container.add(
      new Konva.Image({
        x: drawX,
        y: drawY,
        width: drawW,
        height: drawH,
        image: img,
      }),
    );
  } else {
    container.add(
      new Konva.Rect({
        x: 0,
        y: 0,
        width: el.width,
        height: el.height,
        fill: "#e2e8f0",
      }),
    );
  }

  group.add(container);

  if (el.strokeWidth > 0 && el.stroke !== "transparent") {
    group.add(
      new Konva.Rect({
        x: el.x,
        y: el.y,
        width: el.width,
        height: el.height,
        rotation: el.rotation,
        opacity: el.opacity,
        stroke: el.stroke,
        strokeWidth: el.strokeWidth,
        cornerRadius: Math.min(el.cornerRadius, el.width / 2, el.height / 2),
        listening: false,
      }),
    );
  }
}

function drawElementToGroup(
  group: Konva.Group,
  el: CanvaElement,
  imagesMap: Map<string, HTMLImageElement | null>,
) {
  if (!el.visible) return;

  if (el.type === "text") {
    const fontStyle = [
      el.fontStyle === "italic" ? "italic" : "",
      el.fontWeight === "bold" ? "bold" : "",
    ]
      .filter(Boolean)
      .join(" ") || "normal";

    group.add(
      new Konva.Text({
        x: el.x,
        y: el.y,
        width: el.width,
        rotation: el.rotation,
        opacity: el.opacity,
        text: el.text,
        fontFamily: CANVA_FONT_FAMILIES[el.fontFamily].cssFamily,
        fontSize: el.fontSize,
        fontStyle,
        align: el.align,
        fill: el.fill,
        lineHeight: 1.25,
      }),
    );
    return;
  }

  if (el.type === "shape") {
    const stroke = el.strokeWidth > 0 ? el.stroke : undefined;
    if (el.shapeKind === "rect" || el.shapeKind === "rounded-rect") {
      group.add(
        new Konva.Rect({
          x: el.x,
          y: el.y,
          width: el.width,
          height: el.height,
          rotation: el.rotation,
          opacity: el.opacity,
          fill: el.fill,
          stroke,
          strokeWidth: el.strokeWidth,
          cornerRadius: el.cornerRadius,
        }),
      );
    } else if (el.shapeKind === "circle") {
      group.add(
        new Konva.Ellipse({
          x: el.x + el.width / 2,
          y: el.y + el.height / 2,
          radiusX: el.width / 2,
          radiusY: el.height / 2,
          rotation: el.rotation,
          opacity: el.opacity,
          fill: el.fill,
          stroke,
          strokeWidth: el.strokeWidth,
        }),
      );
    } else if (el.shapeKind === "triangle") {
      const radius = Math.min(el.width, el.height) / 2;
      group.add(
        new Konva.RegularPolygon({
          x: el.x + el.width / 2,
          y: el.y + el.height / 2,
          sides: 3,
          radius,
          scaleX: el.width / (radius * 2),
          scaleY: el.height / (radius * 2),
          rotation: el.rotation,
          opacity: el.opacity,
          fill: el.fill,
          stroke,
          strokeWidth: el.strokeWidth,
        }),
      );
    } else if (el.shapeKind === "star") {
      const outerRadius = Math.min(el.width, el.height) / 2;
      group.add(
        new Konva.Star({
          x: el.x + el.width / 2,
          y: el.y + el.height / 2,
          numPoints: 5,
          innerRadius: outerRadius * 0.45,
          outerRadius,
          scaleX: el.width / (outerRadius * 2),
          scaleY: el.height / (outerRadius * 2),
          rotation: el.rotation,
          opacity: el.opacity,
          fill: el.fill,
          stroke,
          strokeWidth: el.strokeWidth,
        }),
      );
    }
    return;
  }

  if (el.type === "line") {
    const midY = el.height / 2;
    if (el.lineKind === "arrow") {
      group.add(
        new Konva.Arrow({
          x: el.x,
          y: el.y,
          points: [0, midY, el.width, midY],
          rotation: el.rotation,
          opacity: el.opacity,
          stroke: el.stroke,
          fill: el.stroke,
          strokeWidth: el.strokeWidth,
          pointerLength: Math.max(10, el.strokeWidth * 3),
          pointerWidth: Math.max(10, el.strokeWidth * 3),
        }),
      );
    } else {
      group.add(
        new Konva.Line({
          x: el.x,
          y: el.y,
          points: [0, midY, el.width, midY],
          rotation: el.rotation,
          opacity: el.opacity,
          stroke: el.stroke,
          strokeWidth: el.strokeWidth,
          lineCap: "round",
        }),
      );
    }
    return;
  }

  if (el.type === "image") {
    drawImageElementToGroup(group, el, imagesMap.get(el.assetId) ?? null);
  }
}

export async function renderCanvaArtboardToDataUrl(
  data: CanvaDiagramData,
  options: {
    scale: ExportScale;
    backgroundColor: string | null;
  },
): Promise<GeneratedImageResult> {
  const { artboard, elements } = data;

  // Precargar imágenes visibles desde IndexedDB como DataURL base64
  const imageAssetIds = Array.from(
    new Set(
      elements
        .filter(
          (el): el is CanvaImageElement =>
            el.visible && el.type === "image" && Boolean(el.assetId),
        )
        .map((el) => el.assetId),
    ),
  );

  const imagesMap = new Map<string, HTMLImageElement | null>();
  await Promise.all(
    imageAssetIds.map(async (assetId) => {
      const dataUrl = await assetService.getAssetDataUrl(assetId);
      if (!dataUrl) {
        imagesMap.set(assetId, null);
        return;
      }
      const img = await loadImageFromDataUrl(dataUrl);
      imagesMap.set(assetId, img);
    }),
  );

  const container = document.createElement("div");
  const stage = new Konva.Stage({
    container,
    width: artboard.width,
    height: artboard.height,
  });

  try {
    const layer = new Konva.Layer();
    stage.add(layer);

    const artboardGroup = new Konva.Group({
      x: 0,
      y: 0,
      width: artboard.width,
      height: artboard.height,
      clip: {
        x: 0,
        y: 0,
        width: artboard.width,
        height: artboard.height,
      },
    });

    const effectiveBg =
      options.backgroundColor === null
        ? artboard.transparentBackground
          ? null
          : artboard.backgroundColor
        : options.backgroundColor;

    if (effectiveBg) {
      artboardGroup.add(
        new Konva.Rect({
          x: 0,
          y: 0,
          width: artboard.width,
          height: artboard.height,
          fill: effectiveBg,
        }),
      );
    }

    for (const el of elements) {
      drawElementToGroup(artboardGroup, el, imagesMap);
    }

    layer.add(artboardGroup);
    layer.draw();

    const dataUrl = stage.toDataURL({
      x: 0,
      y: 0,
      width: artboard.width,
      height: artboard.height,
      pixelRatio: options.scale,
      mimeType: "image/png",
    });

    return {
      dataUrl,
      width: artboard.width * options.scale,
      height: artboard.height * options.scale,
    };
  } finally {
    stage.destroy();
  }
}
