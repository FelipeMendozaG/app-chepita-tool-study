"use client";

import * as React from "react";
import type Konva from "konva";
import { Hand, Maximize2, Minus, Plus } from "lucide-react";
import { Layer, Line, Rect, Stage, Transformer, Group } from "react-konva";
import { Button } from "@/components/ui/button";
import { CanvaElementNode } from "@/components/editor/canva-engine/canva-element-node";
import { useCanvaStore } from "@/store/use-canva-store";
import {
  CANVA_FONT_FAMILIES,
  createCanvaImageElement,
  createCanvaLineElement,
  createCanvaShapeElement,
  createCanvaTextElement,
  type CanvaElement,
  type CanvaLineKind,
  type CanvaShapeKind,
  type CanvaTextElement,
  type CanvaTextPresetKind,
} from "@/types/canva";

interface InlineTextEditorProps {
  element: CanvaTextElement;
  zoom: number;
  pan: { x: number; y: number };
  onCommit: (nextText: string) => void;
}

function InlineTextEditor({
  element,
  zoom,
  pan,
  onCommit,
}: InlineTextEditorProps) {
  const [draft, setDraft] = React.useState(element.text);
  const textareaRef = React.useRef<HTMLTextAreaElement | null>(null);

  React.useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.focus();
    el.select();
  }, []);

  return (
    <textarea
      ref={textareaRef}
      value={draft}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={() => onCommit(draft)}
      onKeyDown={(e) => {
        if (e.key === "Escape" || (e.key === "Enter" && e.ctrlKey)) {
          e.preventDefault();
          onCommit(draft);
        }
      }}
      style={{
        position: "absolute",
        left: `${element.x * zoom + pan.x}px`,
        top: `${element.y * zoom + pan.y}px`,
        width: `${Math.max(40, element.width * zoom)}px`,
        minHeight: `${Math.max(32, element.height * zoom)}px`,
        fontFamily: CANVA_FONT_FAMILIES[element.fontFamily].cssFamily,
        fontSize: `${element.fontSize * zoom}px`,
        fontWeight: element.fontWeight,
        fontStyle: element.fontStyle,
        textAlign: element.align,
        color: element.fill,
        lineHeight: 1.25,
        transform: `rotate(${element.rotation}deg)`,
        transformOrigin: "top left",
        background: "rgba(255,255,255,0.12)",
        outline: "2px solid #2563eb",
        borderRadius: "2px",
        padding: 0,
        margin: 0,
        border: "none",
        resize: "none",
        overflow: "hidden",
        zIndex: 30,
      }}
    />
  );
}

export interface CanvaPaletteDragPayload {
  kind: "text" | "shape" | "line" | "image";
  textPreset?: CanvaTextPresetKind;
  shapeKind?: CanvaShapeKind;
  lineKind?: CanvaLineKind;
  assetId?: string;
  assetName?: string;
}

interface CanvaStageCanvasProps {
  isSpacePanning: boolean;
}

function getTouchDistance(t1: Touch, t2: Touch) {
  const dx = t1.clientX - t2.clientX;
  const dy = t1.clientY - t2.clientY;
  return Math.hypot(dx, dy);
}

function getTouchCenter(t1: Touch, t2: Touch) {
  return {
    x: (t1.clientX + t2.clientX) / 2,
    y: (t1.clientY + t2.clientY) / 2,
  };
}

export function CanvaStageCanvas({ isSpacePanning }: CanvaStageCanvasProps) {
  const data = useCanvaStore((s) => s.data);
  const selectedIds = useCanvaStore((s) => s.selectedIds);
  const editingTextId = useCanvaStore((s) => s.editingTextId);
  const toolMode = useCanvaStore((s) => s.toolMode);
  const zoom = useCanvaStore((s) => s.zoom);
  const pan = useCanvaStore((s) => s.pan);

  const setSelectedIds = useCanvaStore((s) => s.setSelectedIds);
  const toggleSelection = useCanvaStore((s) => s.toggleSelection);
  const clearSelection = useCanvaStore((s) => s.clearSelection);
  const setEditingTextId = useCanvaStore((s) => s.setEditingTextId);
  const setToolMode = useCanvaStore((s) => s.setToolMode);
  const setViewport = useCanvaStore((s) => s.setViewport);
  const addElement = useCanvaStore((s) => s.addElement);
  const updateElement = useCanvaStore((s) => s.updateElement);
  const moveElementsBy = useCanvaStore((s) => s.moveElementsBy);

  const containerRef = React.useRef<HTMLDivElement | null>(null);
  const stageRef = React.useRef<Konva.Stage | null>(null);
  const transformerRef = React.useRef<Konva.Transformer | null>(null);

  const [viewportSize, setViewportSize] = React.useState({
    width: 900,
    height: 600,
  });
  const hasFittedInitialRef = React.useRef(false);

  const [guideLines, setGuideLines] = React.useState<{
    x: boolean;
    y: boolean;
  }>({ x: false, y: false });

  const [marquee, setMarquee] = React.useState<{
    x: number;
    y: number;
    width: number;
    height: number;
  } | null>(null);
  const marqueeStartRef = React.useRef<{ x: number; y: number } | null>(null);

  const isPanningRef = React.useRef(false);
  const panStartRef = React.useRef<{
    clientX: number;
    clientY: number;
    panX: number;
    panY: number;
  } | null>(null);

  const twoFingerRef = React.useRef<{
    lastDist: number;
    lastCenter: { x: number; y: number };
  } | null>(null);

  const multiDragStartRef = React.useRef<{
    anchorId: string;
    startX: number;
    startY: number;
  } | null>(null);

  // Patrón damero para fondo transparente
  const checkerPatternImage = React.useMemo(() => {
    if (typeof document === "undefined") return undefined;
    const canvas = document.createElement("canvas");
    canvas.width = 20;
    canvas.height = 20;
    const ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, 20, 20);
      ctx.fillStyle = "#e2e8f0";
      ctx.fillRect(0, 0, 10, 10);
      ctx.fillRect(10, 10, 10, 10);
    }
    return canvas;
  }, []);

  const fitToScreen = React.useCallback(
    (
      containerW = viewportSize.width,
      containerH = viewportSize.height,
    ) => {
      const padding = 48;
      const availW = Math.max(120, containerW - padding * 2);
      const availH = Math.max(120, containerH - padding * 2);
      const scale = Math.min(
        availW / data.artboard.width,
        availH / data.artboard.height,
        1.25,
      );
      const nextZoom = Math.max(0.15, Math.min(2.5, Number(scale.toFixed(2))));
      const nextPanX = Math.round(
        (containerW - data.artboard.width * nextZoom) / 2,
      );
      const nextPanY = Math.round(
        (containerH - data.artboard.height * nextZoom) / 2,
      );
      setViewport(nextZoom, { x: nextPanX, y: nextPanY });
    },
    [
      data.artboard.height,
      data.artboard.width,
      setViewport,
      viewportSize.height,
      viewportSize.width,
    ],
  );

  // Medir contenedor con ResizeObserver
  React.useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      const w = Math.max(200, Math.round(entry.contentRect.width));
      const h = Math.max(200, Math.round(entry.contentRect.height));
      setViewportSize({ width: w, height: h });
      if (!hasFittedInitialRef.current) {
        hasFittedInitialRef.current = true;
        fitToScreen(w, h);
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [fitToScreen]);

  const effectivePanMode = toolMode === "pan" || isSpacePanning;

  const singleSelectedElement = React.useMemo(() => {
    if (selectedIds.length !== 1) return null;
    return data.elements.find((el) => el.id === selectedIds[0]) ?? null;
  }, [data.elements, selectedIds]);

  const editingTextElement = React.useMemo(() => {
    if (!editingTextId) return null;
    const found = data.elements.find((el) => el.id === editingTextId);
    return found?.type === "text" ? found : null;
  }, [data.elements, editingTextId]);

  // Sincronizar Transformer con elemento único seleccionado (si no está bloqueado ni editándose)
  React.useEffect(() => {
    const tr = transformerRef.current;
    const stage = stageRef.current;
    if (!tr || !stage) return;

    if (
      singleSelectedElement &&
      !singleSelectedElement.locked &&
      singleSelectedElement.visible &&
      editingTextId !== singleSelectedElement.id
    ) {
      const node = stage.findOne(`#${singleSelectedElement.id}`);
      if (node) {
        tr.nodes([node]);
        tr.getLayer()?.batchDraw();
        return;
      }
    }
    tr.nodes([]);
    tr.getLayer()?.batchDraw();
  }, [
    singleSelectedElement,
    editingTextId,
    data.elements,
    zoom,
    pan,
  ]);

  const commitInlineText = React.useCallback(
    (nextText: string) => {
      if (!editingTextElement) return;
      updateElement(editingTextElement.id, { text: nextText });
      setEditingTextId(null);
    },
    [editingTextElement, setEditingTextId, updateElement],
  );

  const clientToArtboard = React.useCallback(
    (clientX: number, clientY: number) => {
      const el = containerRef.current;
      if (!el) return { x: 0, y: 0 };
      const rect = el.getBoundingClientRect();
      return {
        x: (clientX - rect.left - pan.x) / zoom,
        y: (clientY - rect.top - pan.y) / zoom,
      };
    },
    [pan.x, pan.y, zoom],
  );

  const handleWheel = (e: Konva.KonvaEventObject<WheelEvent>) => {
    e.evt.preventDefault();
    const stage = stageRef.current;
    if (!stage) return;
    const pointer = stage.getPointerPosition();
    if (!pointer) return;

    const scaleBy = 1.08;
    const oldZoom = zoom;
    const nextZoom = Math.max(
      0.15,
      Math.min(3, e.evt.deltaY < 0 ? oldZoom * scaleBy : oldZoom / scaleBy),
    );
    const mousePointTo = {
      x: (pointer.x - pan.x) / oldZoom,
      y: (pointer.y - pan.y) / oldZoom,
    };
    setViewport(nextZoom, {
      x: pointer.x - mousePointTo.x * nextZoom,
      y: pointer.y - mousePointTo.y * nextZoom,
    });
  };

  const handleStageMouseDown = (
    e: Konva.KonvaEventObject<MouseEvent | TouchEvent>,
  ) => {
    if (editingTextElement) {
      setEditingTextId(null);
    }

    const evt = e.evt;
    const isMiddleClick = "button" in evt && evt.button === 1;

    // Gestos táctiles de dos dedos
    if ("touches" in evt && evt.touches.length === 2) {
      const dist = getTouchDistance(evt.touches[0], evt.touches[1]);
      const center = getTouchCenter(evt.touches[0], evt.touches[1]);
      twoFingerRef.current = { lastDist: dist, lastCenter: center };
      return;
    }

    if (effectivePanMode || isMiddleClick) {
      const clientX =
        "touches" in evt ? evt.touches[0].clientX : evt.clientX;
      const clientY =
        "touches" in evt ? evt.touches[0].clientY : evt.clientY;
      isPanningRef.current = true;
      panStartRef.current = {
        clientX,
        clientY,
        panX: pan.x,
        panY: pan.y,
      };
      return;
    }

    // Clic sobre fondo vacío o artboard -> iniciar marquee
    const targetName = e.target.name();
    const clickedOnEmpty =
      e.target === e.target.getStage() || targetName === "artboard-bg";

    if (clickedOnEmpty) {
      if (!("shiftKey" in evt && evt.shiftKey)) {
        clearSelection();
      }
      const stage = stageRef.current;
      const pointer = stage?.getPointerPosition();
      if (pointer) {
        const artPos = {
          x: (pointer.x - pan.x) / zoom,
          y: (pointer.y - pan.y) / zoom,
        };
        marqueeStartRef.current = artPos;
        setMarquee({ x: artPos.x, y: artPos.y, width: 0, height: 0 });
      }
    }
  };

  const handleStageMouseMove = (
    e: Konva.KonvaEventObject<MouseEvent | TouchEvent>,
  ) => {
    const evt = e.evt;

    // Pellizco y pan con dos dedos
    if ("touches" in evt && evt.touches.length === 2 && twoFingerRef.current) {
      evt.preventDefault();
      const dist = getTouchDistance(evt.touches[0], evt.touches[1]);
      const center = getTouchCenter(evt.touches[0], evt.touches[1]);
      const scaleFactor = dist / Math.max(1, twoFingerRef.current.lastDist);
      const nextZoom = Math.max(0.15, Math.min(3, zoom * scaleFactor));
      const dx = center.x - twoFingerRef.current.lastCenter.x;
      const dy = center.y - twoFingerRef.current.lastCenter.y;
      setViewport(nextZoom, { x: pan.x + dx, y: pan.y + dy });
      twoFingerRef.current = { lastDist: dist, lastCenter: center };
      return;
    }

    if (isPanningRef.current && panStartRef.current) {
      const clientX =
        "touches" in evt ? evt.touches[0].clientX : evt.clientX;
      const clientY =
        "touches" in evt ? evt.touches[0].clientY : evt.clientY;
      setViewport(zoom, {
        x: panStartRef.current.panX + (clientX - panStartRef.current.clientX),
        y: panStartRef.current.panY + (clientY - panStartRef.current.clientY),
      });
      return;
    }

    if (marqueeStartRef.current) {
      const stage = stageRef.current;
      const pointer = stage?.getPointerPosition();
      if (!pointer) return;
      const curX = (pointer.x - pan.x) / zoom;
      const curY = (pointer.y - pan.y) / zoom;
      const start = marqueeStartRef.current;
      setMarquee({
        x: Math.min(start.x, curX),
        y: Math.min(start.y, curY),
        width: Math.abs(curX - start.x),
        height: Math.abs(curY - start.y),
      });
    }
  };

  const handleStageMouseUp = () => {
    twoFingerRef.current = null;
    isPanningRef.current = false;
    panStartRef.current = null;

    if (marqueeStartRef.current && marquee) {
      if (marquee.width > 4 || marquee.height > 4) {
        const hitIds = data.elements
          .filter((el) => {
            if (!el.visible || el.locked) return false;
            return !(
              el.x + el.width < marquee.x ||
              el.x > marquee.x + marquee.width ||
              el.y + el.height < marquee.y ||
              el.y > marquee.y + marquee.height
            );
          })
          .map((el) => el.id);
        setSelectedIds(hitIds);
      }
      marqueeStartRef.current = null;
      setMarquee(null);
    } else {
      marqueeStartRef.current = null;
      setMarquee(null);
    }
  };

  const handleSelectElement = (
    id: string,
    e: Konva.KonvaEventObject<MouseEvent | TouchEvent>,
  ) => {
    if (effectivePanMode) return;
    e.cancelBubble = true;
    const isShift = "shiftKey" in e.evt && e.evt.shiftKey;
    if (isShift) {
      toggleSelection(id);
    } else if (!selectedIds.includes(id)) {
      setSelectedIds([id]);
    }
  };

  const handleDragStartNode = (id: string, x: number, y: number) => {
    if (selectedIds.length > 1 && selectedIds.includes(id)) {
      multiDragStartRef.current = { anchorId: id, startX: x, startY: y };
    } else {
      multiDragStartRef.current = null;
    }
  };

  const handleDragMoveNode = (id: string, node: Konva.Node) => {
    const el = data.elements.find((item) => item.id === id);
    if (!el || selectedIds.length > 1) {
      setGuideLines({ x: false, y: false });
      return;
    }

    const artCenterX = data.artboard.width / 2;
    const artCenterY = data.artboard.height / 2;
    const elCenterX = node.x() + el.width / 2;
    const elCenterY = node.y() + el.height / 2;

    const snapThreshold = 6;
    let snappedX: number | undefined;
    let snappedY: number | undefined;
    let showX = false;
    let showY = false;

    if (Math.abs(elCenterX - artCenterX) <= snapThreshold) {
      snappedX = Math.round(artCenterX - el.width / 2);
      showX = true;
    }
    if (Math.abs(elCenterY - artCenterY) <= snapThreshold) {
      snappedY = Math.round(artCenterY - el.height / 2);
      showY = true;
    }

    setGuideLines({ x: showX, y: showY });
    return { snappedX, snappedY };
  };

  const handleDragEndNode = (id: string, x: number, y: number) => {
    setGuideLines({ x: false, y: false });
    if (
      multiDragStartRef.current &&
      multiDragStartRef.current.anchorId === id &&
      selectedIds.length > 1
    ) {
      const dx = Math.round(x - multiDragStartRef.current.startX);
      const dy = Math.round(y - multiDragStartRef.current.startY);
      multiDragStartRef.current = null;
      if (dx !== 0 || dy !== 0) {
        moveElementsBy(selectedIds, dx, dy);
      }
      return;
    }
    updateElement(id, { x: Math.round(x), y: Math.round(y) });
  };

  const handleTransformEndNode = (
    el: CanvaElement,
    node: Konva.Node,
    activeAnchor: string | null,
  ) => {
    const scaleX = node.scaleX();
    const scaleY = node.scaleY();
    node.scaleX(1);
    node.scaleY(1);

    const nextX = Math.round(node.x());
    const nextY = Math.round(node.y());
    const nextRotation = Math.round(node.rotation());

    if (el.type === "text") {
      const isSideAnchor =
        activeAnchor === "middle-left" || activeAnchor === "middle-right";
      const nextWidth = Math.max(40, Math.round(node.width() * scaleX));
      if (isSideAnchor) {
        updateElement(el.id, {
          x: nextX,
          y: nextY,
          width: nextWidth,
          rotation: nextRotation,
        });
      } else {
        const nextFontSize = Math.round(
          Math.max(8, Math.min(240, el.fontSize * scaleY)),
        );
        updateElement(el.id, {
          x: nextX,
          y: nextY,
          width: nextWidth,
          fontSize: nextFontSize,
          rotation: nextRotation,
        });
      }
      return;
    }

    updateElement(el.id, {
      x: nextX,
      y: nextY,
      width: Math.max(12, Math.round(el.width * scaleX)),
      height: Math.max(12, Math.round(el.height * scaleY)),
      rotation: nextRotation,
    });
  };

  const handleDropFromPalette = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const raw = e.dataTransfer.getData("application/x-chepita-canva-item");
    if (!raw) return;
    try {
      const payload = JSON.parse(raw) as CanvaPaletteDragPayload;
      const pos = clientToArtboard(e.clientX, e.clientY);
      if (payload.kind === "text" && payload.textPreset) {
        addElement(
          createCanvaTextElement(payload.textPreset, data.artboard, pos),
        );
      } else if (payload.kind === "shape" && payload.shapeKind) {
        addElement(
          createCanvaShapeElement(payload.shapeKind, data.artboard, pos),
        );
      } else if (payload.kind === "line" && payload.lineKind) {
        addElement(
          createCanvaLineElement(payload.lineKind, data.artboard, pos),
        );
      } else if (payload.kind === "image" && payload.assetId) {
        addElement(
          createCanvaImageElement(
            payload.assetId,
            payload.assetName ?? "Imagen",
            data.artboard,
            undefined,
            pos,
          ),
        );
      }
    } catch {
      // Ignorar payload inválido
    }
  };

  const transformerAnchors =
    singleSelectedElement?.type === "text"
      ? [
          "top-left",
          "top-right",
          "bottom-left",
          "bottom-right",
          "middle-left",
          "middle-right",
        ]
      : [
          "top-left",
          "top-center",
          "top-right",
          "middle-right",
          "bottom-right",
          "bottom-center",
          "bottom-left",
          "middle-left",
        ];

  return (
    <div
      ref={containerRef}
      onDragOver={(e) => e.preventDefault()}
      onDrop={handleDropFromPalette}
      className="relative h-full w-full overflow-hidden bg-slate-200/80 dark:bg-slate-900/70 select-none"
      style={{
        cursor: effectivePanMode ? "grab" : "default",
        touchAction: "none",
      }}
    >
      <Stage
        ref={stageRef}
        width={viewportSize.width}
        height={viewportSize.height}
        scaleX={zoom}
        scaleY={zoom}
        x={pan.x}
        y={pan.y}
        onWheel={handleWheel}
        onMouseDown={handleStageMouseDown}
        onTouchStart={handleStageMouseDown}
        onMouseMove={handleStageMouseMove}
        onTouchMove={handleStageMouseMove}
        onMouseUp={handleStageMouseUp}
        onTouchEnd={handleStageMouseUp}
      >
        <Layer>
          {/* Sombra y fondo de la mesa de trabajo */}
          <Rect
            name="artboard-bg"
            x={0}
            y={0}
            width={data.artboard.width}
            height={data.artboard.height}
            fill={
              data.artboard.transparentBackground
                ? undefined
                : data.artboard.backgroundColor
            }
            fillPatternImage={
              data.artboard.transparentBackground
                ? (checkerPatternImage as unknown as HTMLImageElement)
                : undefined
            }
            shadowColor="rgba(15, 23, 42, 0.2)"
            shadowBlur={24}
            shadowOffset={{ x: 0, y: 8 }}
          />

          {/* Contenido recortado al borde exacto de la mesa de trabajo (WYSIWYG) */}
          <Group
            x={0}
            y={0}
            width={data.artboard.width}
            height={data.artboard.height}
            clip={{
              x: 0,
              y: 0,
              width: data.artboard.width,
              height: data.artboard.height,
            }}
          >
            {data.elements.map((el) => (
              <CanvaElementNode
                key={el.id}
                element={el}
                isEditingText={editingTextId === el.id}
                canDrag={!effectivePanMode}
                onSelect={(e) => handleSelectElement(el.id, e)}
                onDragStartNode={handleDragStartNode}
                onDragMoveNode={handleDragMoveNode}
                onDragEndNode={handleDragEndNode}
                onTransformEndNode={handleTransformEndNode}
                onDoubleClickText={(id) => setEditingTextId(id)}
              />
            ))}
          </Group>

          {/* Contornos de selección múltiple (>1 elemento) */}
          {selectedIds.length > 1
            ? data.elements
                .filter((el) => selectedIds.includes(el.id) && el.visible)
                .map((el) => (
                  <Rect
                    key={`sel-${el.id}`}
                    x={el.x}
                    y={el.y}
                    width={el.width}
                    height={el.height}
                    rotation={el.rotation}
                    stroke="#2563eb"
                    strokeWidth={1.5 / zoom}
                    dash={[6 / zoom, 4 / zoom]}
                    listening={false}
                  />
                ))
            : null}

          {/* Guías visuales suaves al centro */}
          {guideLines.x ? (
            <Line
              points={[
                data.artboard.width / 2,
                0,
                data.artboard.width / 2,
                data.artboard.height,
              ]}
              stroke="#06b6d4"
              strokeWidth={1.5 / zoom}
              dash={[6 / zoom, 4 / zoom]}
              listening={false}
            />
          ) : null}
          {guideLines.y ? (
            <Line
              points={[
                0,
                data.artboard.height / 2,
                data.artboard.width,
                data.artboard.height / 2,
              ]}
              stroke="#06b6d4"
              strokeWidth={1.5 / zoom}
              dash={[6 / zoom, 4 / zoom]}
              listening={false}
            />
          ) : null}

          {/* Rectángulo de selección múltiple (marquee) */}
          {marquee ? (
            <Rect
              x={marquee.x}
              y={marquee.y}
              width={marquee.width}
              height={marquee.height}
              fill="rgba(37, 99, 235, 0.12)"
              stroke="#2563eb"
              strokeWidth={1 / zoom}
              listening={false}
            />
          ) : null}

          {/* Transformer para elemento único */}
          <Transformer
            ref={transformerRef}
            enabledAnchors={transformerAnchors}
            keepRatio={singleSelectedElement?.type === "text"}
            rotateEnabled
            anchorSize={9}
            borderStroke="#2563eb"
            anchorStroke="#2563eb"
            anchorFill="#ffffff"
            boundBoxFunc={(oldBox, newBox) => {
              if (newBox.width < 12 || newBox.height < 12) return oldBox;
              return newBox;
            }}
          />
        </Layer>
      </Stage>

      {/* Editor inline de texto sobre el lienzo */}
      {editingTextElement ? (
        <InlineTextEditor
          key={editingTextElement.id}
          element={editingTextElement}
          zoom={zoom}
          pan={pan}
          onCommit={commitInlineText}
        />
      ) : null}

      {/* Barra flotante de Zoom y Modo Mano */}
      <div className="pointer-events-auto absolute bottom-4 left-1/2 z-20 flex -translate-x-1/2 items-center gap-1 rounded-full border border-border bg-card/95 px-2 py-1 shadow-md backdrop-blur">
        <Button
          type="button"
          size="icon"
          variant={toolMode === "pan" ? "default" : "ghost"}
          className="h-7 w-7 rounded-full"
          title="Modo Mano (mover lienzo)"
          onClick={() =>
            setToolMode(toolMode === "pan" ? "select" : "pan")
          }
        >
          <Hand className="h-3.5 w-3.5" />
        </Button>
        <div className="mx-0.5 h-4 w-px bg-border" />
        <Button
          type="button"
          size="icon"
          variant="ghost"
          className="h-7 w-7 rounded-full"
          title="Alejar zoom"
          onClick={() => setViewport(zoom - 0.15, pan)}
        >
          <Minus className="h-3.5 w-3.5" />
        </Button>
        <button
          type="button"
          onClick={() => fitToScreen()}
          title="Ajustar mesa de trabajo a la pantalla"
          className="min-w-[3.25rem] rounded-full px-2 py-0.5 text-center text-xs font-medium text-foreground hover:bg-muted"
        >
          {Math.round(zoom * 100)}%
        </button>
        <Button
          type="button"
          size="icon"
          variant="ghost"
          className="h-7 w-7 rounded-full"
          title="Acercar zoom"
          onClick={() => setViewport(zoom + 0.15, pan)}
        >
          <Plus className="h-3.5 w-3.5" />
        </Button>
        <Button
          type="button"
          size="icon"
          variant="ghost"
          className="h-7 w-7 rounded-full"
          title="Ajustar a pantalla"
          onClick={() => fitToScreen()}
        >
          <Maximize2 className="h-3.5 w-3.5" />
        </Button>
      </div>
    </div>
  );
}
