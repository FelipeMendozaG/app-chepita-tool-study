"use client";

import * as React from "react";
import type Konva from "konva";
import {
  Arrow,
  Ellipse,
  Group,
  Image as KonvaImage,
  Line,
  Rect,
  RegularPolygon,
  Star,
  Text,
} from "react-konva";
import { useCanvaAssetImage } from "@/components/editor/canva-engine/use-canva-asset-image";
import {
  CANVA_FONT_FAMILIES,
  type CanvaElement,
  type CanvaImageElement,
} from "@/types/canva";

interface CanvaElementNodeProps {
  element: CanvaElement;
  isEditingText: boolean;
  canDrag: boolean;
  onSelect: (e: Konva.KonvaEventObject<MouseEvent | TouchEvent>) => void;
  onDragStartNode: (id: string, x: number, y: number) => void;
  onDragMoveNode: (
    id: string,
    node: Konva.Node,
  ) => { snappedX?: number; snappedY?: number } | void;
  onDragEndNode: (id: string, x: number, y: number) => void;
  onTransformEndNode: (
    element: CanvaElement,
    node: Konva.Node,
    activeAnchor: string | null,
  ) => void;
  onDoubleClickText: (id: string) => void;
}

function CanvaImageContent({
  element,
}: {
  element: CanvaImageElement;
}) {
  const { image } = useCanvaAssetImage(element.assetId);

  let drawX = 0;
  let drawY = 0;
  let drawW = element.width;
  let drawH = element.height;

  if (image && image.naturalWidth > 0 && image.naturalHeight > 0) {
    if (element.imageFit === "contain") {
      const scale = Math.min(
        element.width / image.naturalWidth,
        element.height / image.naturalHeight,
      );
      drawW = image.naturalWidth * scale;
      drawH = image.naturalHeight * scale;
      drawX = (element.width - drawW) / 2;
      drawY = (element.height - drawH) / 2;
    } else if (element.imageFit === "cover") {
      const scale = Math.max(
        element.width / image.naturalWidth,
        element.height / image.naturalHeight,
      );
      drawW = image.naturalWidth * scale;
      drawH = image.naturalHeight * scale;
      drawX = (element.width - drawW) / 2;
      drawY = (element.height - drawH) / 2;
    }
  }

  const radius = Math.min(
    element.cornerRadius,
    element.width / 2,
    element.height / 2,
  );

  return (
    <>
      <Group
        clipFunc={(ctx) => {
          if (radius <= 0) {
            ctx.rect(0, 0, element.width, element.height);
          } else {
            ctx.beginPath();
            ctx.roundRect(0, 0, element.width, element.height, radius);
            ctx.closePath();
          }
        }}
      >
        {image ? (
          <KonvaImage
            x={drawX}
            y={drawY}
            width={drawW}
            height={drawH}
            image={image}
          />
        ) : (
          <Rect
            x={0}
            y={0}
            width={element.width}
            height={element.height}
            fill="#e2e8f0"
          />
        )}
      </Group>
      {element.strokeWidth > 0 && element.stroke !== "transparent" ? (
        <Rect
          x={0}
          y={0}
          width={element.width}
          height={element.height}
          stroke={element.stroke}
          strokeWidth={element.strokeWidth}
          cornerRadius={radius}
          listening={false}
        />
      ) : null}
    </>
  );
}

export function CanvaElementNode({
  element,
  isEditingText,
  canDrag,
  onSelect,
  onDragStartNode,
  onDragMoveNode,
  onDragEndNode,
  onTransformEndNode,
  onDoubleClickText,
}: CanvaElementNodeProps) {
  if (!element.visible) return null;

  const draggable = canDrag && !element.locked && !isEditingText;

  const commonGroupProps = {
    id: element.id,
    name: "canva-element",
    x: element.x,
    y: element.y,
    width: element.width,
    height: element.height,
    rotation: element.rotation,
    opacity: isEditingText ? 0 : element.opacity,
    draggable,
    onMouseDown: onSelect,
    onTouchStart: onSelect,
    onDragStart: (e: Konva.KonvaEventObject<DragEvent>) => {
      onDragStartNode(element.id, e.target.x(), e.target.y());
    },
    onDragMove: (e: Konva.KonvaEventObject<DragEvent>) => {
      const snap = onDragMoveNode(element.id, e.target);
      if (snap?.snappedX !== undefined) e.target.x(snap.snappedX);
      if (snap?.snappedY !== undefined) e.target.y(snap.snappedY);
    },
    onDragEnd: (e: Konva.KonvaEventObject<DragEvent>) => {
      onDragEndNode(element.id, e.target.x(), e.target.y());
    },
    onTransformEnd: (e: Konva.KonvaEventObject<Event>) => {
      const tr = e.target.getStage()?.findOne("Transformer") as
        | Konva.Transformer
        | undefined;
      const anchor = tr?.getActiveAnchor() ?? null;
      onTransformEndNode(element, e.target, anchor);
    },
  };

  if (element.type === "text") {
    const fontStyle =
      [
        element.fontStyle === "italic" ? "italic" : "",
        element.fontWeight === "bold" ? "bold" : "",
      ]
        .filter(Boolean)
        .join(" ") || "normal";

    return (
      <Text
        {...commonGroupProps}
        text={element.text}
        fontFamily={CANVA_FONT_FAMILIES[element.fontFamily].cssFamily}
        fontSize={element.fontSize}
        fontStyle={fontStyle}
        align={element.align}
        fill={element.fill}
        lineHeight={1.25}
        onDblClick={() => {
          if (!element.locked) onDoubleClickText(element.id);
        }}
        onDblTap={() => {
          if (!element.locked) onDoubleClickText(element.id);
        }}
      />
    );
  }

  if (element.type === "shape") {
    const stroke = element.strokeWidth > 0 ? element.stroke : undefined;
    return (
      <Group {...commonGroupProps}>
        {element.shapeKind === "rect" ||
        element.shapeKind === "rounded-rect" ? (
          <Rect
            x={0}
            y={0}
            width={element.width}
            height={element.height}
            fill={element.fill}
            stroke={stroke}
            strokeWidth={element.strokeWidth}
            cornerRadius={element.cornerRadius}
          />
        ) : null}

        {element.shapeKind === "circle" ? (
          <Ellipse
            x={element.width / 2}
            y={element.height / 2}
            radiusX={element.width / 2}
            radiusY={element.height / 2}
            fill={element.fill}
            stroke={stroke}
            strokeWidth={element.strokeWidth}
          />
        ) : null}

        {element.shapeKind === "triangle" ? (
          <RegularPolygon
            x={element.width / 2}
            y={element.height / 2}
            sides={3}
            radius={Math.min(element.width, element.height) / 2}
            scaleX={
              element.width / Math.max(1, Math.min(element.width, element.height))
            }
            scaleY={
              element.height /
              Math.max(1, Math.min(element.width, element.height))
            }
            fill={element.fill}
            stroke={stroke}
            strokeWidth={element.strokeWidth}
          />
        ) : null}

        {element.shapeKind === "star" ? (
          <Star
            x={element.width / 2}
            y={element.height / 2}
            numPoints={5}
            innerRadius={(Math.min(element.width, element.height) / 2) * 0.45}
            outerRadius={Math.min(element.width, element.height) / 2}
            scaleX={
              element.width / Math.max(1, Math.min(element.width, element.height))
            }
            scaleY={
              element.height /
              Math.max(1, Math.min(element.width, element.height))
            }
            fill={element.fill}
            stroke={stroke}
            strokeWidth={element.strokeWidth}
          />
        ) : null}
      </Group>
    );
  }

  if (element.type === "line") {
    const midY = element.height / 2;
    return (
      <Group {...commonGroupProps}>
        <Rect
          x={0}
          y={0}
          width={element.width}
          height={element.height}
          fill="transparent"
        />
        {element.lineKind === "arrow" ? (
          <Arrow
            points={[0, midY, element.width, midY]}
            stroke={element.stroke}
            fill={element.stroke}
            strokeWidth={element.strokeWidth}
            pointerLength={Math.max(10, element.strokeWidth * 3)}
            pointerWidth={Math.max(10, element.strokeWidth * 3)}
            hitStrokeWidth={16}
          />
        ) : (
          <Line
            points={[0, midY, element.width, midY]}
            stroke={element.stroke}
            strokeWidth={element.strokeWidth}
            lineCap="round"
            hitStrokeWidth={16}
          />
        )}
      </Group>
    );
  }

  return (
    <Group {...commonGroupProps}>
      <CanvaImageContent element={element} />
    </Group>
  );
}
