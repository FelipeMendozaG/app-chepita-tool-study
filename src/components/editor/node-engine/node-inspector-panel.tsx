"use client";

import * as React from "react";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Copy,
  Trash2,
} from "lucide-react";
import type { DiagramTypeId } from "@/lib/diagram-types";
import {
  CONCEPT_MAP_PALETTE,
  FLOWCHART_PALETTE,
  ISHIKAWA_PALETTE,
  PROCESS_SHAPES_FOR_INSPECTOR,
  QUICK_BORDER_PALETTE,
  QUICK_COLOR_PALETTE,
  SHAPE_PRESETS,
  type AppFlowEdge,
  type AppFlowNode,
  type CanvasSettings,
  type StudyEdgeArrowDirection,
  type StudyEdgeData,
  type StudyEdgeLineStyle,
  type StudyEdgeType,
  type StudyNodeData,
  type StudyNodeShape,
  type StudyTextAlign,
} from "@/lib/node-engine/node-types";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface NodeInspectorPanelProps {
  diagramType: DiagramTypeId;
  selectedNodes: AppFlowNode[];
  selectedEdges: AppFlowEdge[];
  canvasSettings: CanvasSettings;
  onUpdateCanvasSettings: (patch: Partial<CanvasSettings>) => void;
  onUpdateNodeData: (nodeId: string, patch: Partial<StudyNodeData>) => void;
  onUpdateEdgeData: (edgeId: string, patch: Partial<StudyEdgeData>) => void;
  onDuplicateSelected: () => void;
  onDeleteSelected: () => void;
}

export function NodeInspectorPanel({
  diagramType,
  selectedNodes,
  selectedEdges,
  canvasSettings,
  onUpdateCanvasSettings,
  onUpdateNodeData,
  onUpdateEdgeData,
  onDuplicateSelected,
  onDeleteSelected,
}: NodeInspectorPanelProps) {
  const shapeOptions =
    diagramType === "flowchart"
      ? FLOWCHART_PALETTE
      : diagramType === "ishikawa"
        ? ISHIKAWA_PALETTE
        : diagramType === "process"
          ? PROCESS_SHAPES_FOR_INSPECTOR
          : CONCEPT_MAP_PALETTE;

  // Múltiples nodos seleccionados
  if (selectedNodes.length > 1) {
    return (
      <div className="space-y-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Selección múltiple
        </p>
        <div className="rounded-xl border border-border bg-background p-3.5 text-sm">
          <p className="font-semibold text-foreground">
            {selectedNodes.length} nodos seleccionados
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Puedes moverlos en grupo o aplicar una acción rápida:
          </p>
          <div className="mt-3 flex flex-col gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onDuplicateSelected}
              className="justify-start"
            >
              <Copy className="h-3.5 w-3.5" />
              Duplicar seleccionados (Ctrl+D)
            </Button>
            <Button
              type="button"
              variant="destructive"
              size="sm"
              onClick={onDeleteSelected}
              className="justify-start"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Eliminar seleccionados
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // Un solo nodo seleccionado
  if (selectedNodes.length === 1) {
    const node = selectedNodes[0];
    const data = node.data;
    const isSwimlane = data.shape === "swimlane";
    const supportsHeaderColor =
      isSwimlane || data.shape === "ishikawa-head";

    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            {isSwimlane ? "Propiedades de fase / carril" : "Propiedades del nodo"}
          </p>
          <div className="flex items-center gap-1">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              title="Duplicar (Ctrl+D)"
              aria-label="Duplicar nodo"
              onClick={onDuplicateSelected}
              className="h-7 w-7"
            >
              <Copy className="h-3.5 w-3.5" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              title="Eliminar"
              aria-label="Eliminar nodo"
              onClick={onDeleteSelected}
              className="h-7 w-7 text-destructive hover:text-destructive"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>

        {/* Texto / Título */}
        <div className="space-y-1.5">
          <label
            htmlFor="inspector-node-text"
            className="text-xs font-medium text-foreground"
          >
            {isSwimlane ? "Título de la fase" : "Texto / Contenido"}
          </label>
          <textarea
            id="inspector-node-text"
            rows={isSwimlane ? 2 : 3}
            value={data.label}
            onChange={(event) =>
              onUpdateNodeData(node.id, { label: event.target.value })
            }
            className="w-full rounded-lg border border-input bg-card px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>

        {/* Forma / Tipo */}
        {!isSwimlane ? (
          <div className="space-y-1.5">
            <label
              htmlFor="inspector-node-shape"
              className="text-xs font-medium text-foreground"
            >
              Forma / Tipo
            </label>
            <select
              id="inspector-node-shape"
              value={data.shape}
              onChange={(event) =>
                onUpdateNodeData(node.id, {
                  shape: event.target.value as StudyNodeShape,
                })
              }
              className="h-9 w-full rounded-lg border border-input bg-card px-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
            >
              {shapeOptions.map((shape) => (
                <option key={shape} value={shape}>
                  {SHAPE_PRESETS[shape].label}
                </option>
              ))}
            </select>
          </div>
        ) : null}

        {/* Color de cabecera (Swimlane / Cabeza Ishikawa) */}
        {supportsHeaderColor ? (
          <div className="space-y-1.5">
            <span className="text-xs font-medium text-foreground">
              Color de cabecera
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              {QUICK_COLOR_PALETTE.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  aria-label={`Cabecera ${hex}`}
                  onClick={() =>
                    onUpdateNodeData(node.id, { headerColor: hex })
                  }
                  className={cn(
                    "h-6 w-6 rounded-md border cursor-pointer transition-transform hover:scale-110",
                    (data.headerColor ?? "").toLowerCase() === hex
                      ? "ring-2 ring-primary ring-offset-1"
                      : "border-slate-300",
                  )}
                  style={{ backgroundColor: hex }}
                />
              ))}
              <input
                type="color"
                aria-label="Color de cabecera personalizado"
                value={data.headerColor ?? "#e2e8f0"}
                onChange={(event) =>
                  onUpdateNodeData(node.id, {
                    headerColor: event.target.value,
                  })
                }
                className="h-6 w-7 cursor-pointer rounded border border-border bg-card p-0.5"
              />
            </div>
          </div>
        ) : null}

        {/* Color de relleno / fondo suave */}
        <div className="space-y-1.5">
          <span className="text-xs font-medium text-foreground">
            {isSwimlane ? "Color de fondo suave" : "Color de relleno"}
          </span>
          <div className="flex flex-wrap items-center gap-1.5">
            {QUICK_COLOR_PALETTE.map((hex) => (
              <button
                key={hex}
                type="button"
                aria-label={`Relleno ${hex}`}
                onClick={() =>
                  onUpdateNodeData(node.id, { backgroundColor: hex })
                }
                className={cn(
                  "h-6 w-6 rounded-md border cursor-pointer transition-transform hover:scale-110",
                  data.backgroundColor.toLowerCase() === hex
                    ? "ring-2 ring-primary ring-offset-1"
                    : "border-slate-300",
                )}
                style={{ backgroundColor: hex }}
              />
            ))}
            <input
              type="color"
              aria-label="Color de relleno personalizado"
              value={data.backgroundColor}
              onChange={(event) =>
                onUpdateNodeData(node.id, {
                  backgroundColor: event.target.value,
                })
              }
              className="h-6 w-7 cursor-pointer rounded border border-border bg-card p-0.5"
            />
          </div>
        </div>

        {/* Color y grosor de borde */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-foreground">
              Borde ({data.borderWidth}px)
            </span>
            <input
              type="color"
              aria-label="Color de borde personalizado"
              value={data.borderColor}
              onChange={(event) =>
                onUpdateNodeData(node.id, { borderColor: event.target.value })
              }
              className="h-6 w-7 cursor-pointer rounded border border-border bg-card p-0.5"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {QUICK_BORDER_PALETTE.map((hex) => (
              <button
                key={hex}
                type="button"
                aria-label={`Borde ${hex}`}
                onClick={() => onUpdateNodeData(node.id, { borderColor: hex })}
                className={cn(
                  "h-5 w-5 rounded-full border cursor-pointer",
                  data.borderColor.toLowerCase() === hex
                    ? "ring-2 ring-primary ring-offset-1"
                    : "border-slate-300",
                )}
                style={{ backgroundColor: hex }}
              />
            ))}
          </div>
          <input
            type="range"
            min={1}
            max={6}
            value={data.borderWidth}
            onChange={(event) =>
              onUpdateNodeData(node.id, {
                borderWidth: Number(event.target.value),
              })
            }
            className="w-full accent-primary cursor-pointer"
          />
        </div>

        {/* Tipografía y alineación */}
        <div className="space-y-2 border-t border-border pt-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-foreground">
              Texto ({data.fontSize}px)
            </span>
            <input
              type="color"
              aria-label="Color de texto"
              value={data.textColor}
              onChange={(event) =>
                onUpdateNodeData(node.id, { textColor: event.target.value })
              }
              className="h-6 w-7 cursor-pointer rounded border border-border bg-card p-0.5"
            />
          </div>
          <input
            type="range"
            min={11}
            max={28}
            value={data.fontSize}
            onChange={(event) =>
              onUpdateNodeData(node.id, {
                fontSize: Number(event.target.value),
              })
            }
            className="w-full accent-primary cursor-pointer"
          />

          <div className="grid grid-cols-3 gap-1.5 pt-1">
            {(
              [
                { value: "left", label: "Izquierda", icon: AlignLeft },
                { value: "center", label: "Centro", icon: AlignCenter },
                { value: "right", label: "Derecha", icon: AlignRight },
              ] as const
            ).map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.value}
                  type="button"
                  title={item.label}
                  aria-label={`Alinear ${item.label}`}
                  onClick={() =>
                    onUpdateNodeData(node.id, {
                      textAlign: item.value as StudyTextAlign,
                    })
                  }
                  className={cn(
                    "flex items-center justify-center rounded-lg border py-1.5 transition-colors cursor-pointer",
                    data.textAlign === item.value
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-card text-foreground hover:bg-accent",
                  )}
                >
                  <Icon className="h-3.5 w-3.5" />
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // Una conexión / arista seleccionada
  if (selectedEdges.length === 1) {
    const edge = selectedEdges[0];
    const data: StudyEdgeData = edge.data ?? {
      label: "",
      edgeType: canvasSettings.defaultEdgeType,
      lineStyle: "solid",
      arrowDirection: "end",
      color: "#64748b",
      strokeWidth: 2,
    };

    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Propiedades de conexión
          </p>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            title="Eliminar conexión"
            aria-label="Eliminar conexión"
            onClick={onDeleteSelected}
            className="h-7 w-7 text-destructive hover:text-destructive"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </Button>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="inspector-edge-label"
            className="text-xs font-medium text-foreground"
          >
            Etiqueta (palabra de enlace)
          </label>
          <Input
            id="inspector-edge-label"
            value={data.label}
            maxLength={120}
            placeholder="Ej. incluye, Sí, No..."
            onChange={(event) =>
              onUpdateEdgeData(edge.id, { label: event.target.value })
            }
          />
        </div>

        <div className="space-y-1.5">
          <span className="text-xs font-medium text-foreground">
            Tipo de trazo
          </span>
          <div className="grid grid-cols-3 gap-1.5">
            {(
              [
                { value: "bezier", label: "Bezier" },
                { value: "step", label: "Ortogonal" },
                { value: "straight", label: "Recta" },
              ] as const
            ).map((item) => (
              <button
                key={item.value}
                type="button"
                onClick={() =>
                  onUpdateEdgeData(edge.id, {
                    edgeType: item.value as StudyEdgeType,
                  })
                }
                className={cn(
                  "rounded-lg border px-2 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                  data.edgeType === item.value
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-card text-foreground hover:bg-accent",
                )}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <span className="text-xs font-medium text-foreground">
            Estilo de línea
          </span>
          <div className="grid grid-cols-2 gap-1.5">
            {(
              [
                { value: "solid", label: "Sólida" },
                { value: "dashed", label: "Punteada" },
              ] as const
            ).map((item) => (
              <button
                key={item.value}
                type="button"
                onClick={() =>
                  onUpdateEdgeData(edge.id, {
                    lineStyle: item.value as StudyEdgeLineStyle,
                  })
                }
                className={cn(
                  "rounded-lg border px-2 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                  data.lineStyle === item.value
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-card text-foreground hover:bg-accent",
                )}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <span className="text-xs font-medium text-foreground">
            Dirección de flecha
          </span>
          <div className="grid grid-cols-3 gap-1.5">
            {(
              [
                { value: "none", label: "Sin flecha" },
                { value: "end", label: "Al final" },
                { value: "both", label: "Doble" },
              ] as const
            ).map((item) => (
              <button
                key={item.value}
                type="button"
                onClick={() =>
                  onUpdateEdgeData(edge.id, {
                    arrowDirection: item.value as StudyEdgeArrowDirection,
                  })
                }
                className={cn(
                  "rounded-lg border px-2 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                  data.arrowDirection === item.value
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-card text-foreground hover:bg-accent",
                )}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2 border-t border-border pt-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-foreground">
              Color y grosor ({data.strokeWidth}px)
            </span>
            <input
              type="color"
              aria-label="Color de línea"
              value={data.color}
              onChange={(event) =>
                onUpdateEdgeData(edge.id, { color: event.target.value })
              }
              className="h-6 w-7 cursor-pointer rounded border border-border bg-card p-0.5"
            />
          </div>
          <input
            type="range"
            min={1}
            max={6}
            value={data.strokeWidth}
            onChange={(event) =>
              onUpdateEdgeData(edge.id, {
                strokeWidth: Number(event.target.value),
              })
            }
            className="w-full accent-primary cursor-pointer"
          />
        </div>
      </div>
    );
  }

  // Sin selección: configuración del lienzo
  return (
    <div className="space-y-4">
      <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        Configuración del lienzo
      </p>

      <div className="space-y-3 rounded-xl border border-border bg-background p-3.5">
        <label className="flex cursor-pointer items-center justify-between gap-2 text-sm">
          <span className="font-medium text-foreground">Mostrar cuadrícula</span>
          <input
            type="checkbox"
            checked={canvasSettings.showGrid}
            onChange={(event) =>
              onUpdateCanvasSettings({ showGrid: event.target.checked })
            }
            className="h-4 w-4 accent-primary cursor-pointer"
          />
        </label>

        <label className="flex cursor-pointer items-center justify-between gap-2 text-sm">
          <span className="font-medium text-foreground">
            Ajuste magnético (Snap)
          </span>
          <input
            type="checkbox"
            checked={canvasSettings.snapToGrid}
            onChange={(event) =>
              onUpdateCanvasSettings({ snapToGrid: event.target.checked })
            }
            className="h-4 w-4 accent-primary cursor-pointer"
          />
        </label>

        <div className="space-y-1.5 border-t border-border pt-3">
          <span className="text-xs font-medium text-foreground">
            Trazo por defecto
          </span>
          <div className="grid grid-cols-3 gap-1.5">
            {(
              [
                { value: "bezier", label: "Bezier" },
                { value: "step", label: "Ortogonal" },
                { value: "straight", label: "Recta" },
              ] as const
            ).map((item) => (
              <button
                key={item.value}
                type="button"
                onClick={() =>
                  onUpdateCanvasSettings({
                    defaultEdgeType: item.value as StudyEdgeType,
                  })
                }
                className={cn(
                  "rounded-lg border px-2 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                  canvasSettings.defaultEdgeType === item.value
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-card text-foreground hover:bg-accent",
                )}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <p className="text-xs text-muted-foreground">
        Haz clic en un nodo o conexión para editar sus propiedades, o doble clic
        para editar su texto rápidamente.
      </p>
    </div>
  );
}
