"use client";

import * as React from "react";
import {
  Circle,
  Columns3,
  Database,
  Diamond,
  FileText,
  Fish,
  GripVertical,
  Hourglass,
  Layers,
  LayoutTemplate,
  Plus,
  RectangleHorizontal,
  Sparkles,
  Square,
  StickyNote,
  Wrench,
} from "lucide-react";
import type { DiagramTypeId } from "@/lib/diagram-types";
import {
  CONCEPT_MAP_PALETTE,
  FLOWCHART_PALETTE,
  ISHIKAWA_PALETTE,
  PROCESS_PALETTE_ENTRIES,
  SHAPE_PRESETS,
  type ProcessPaletteEntry,
  type StudyNodeData,
  type StudyNodeShape,
} from "@/lib/node-engine/node-types";
import { Button } from "@/components/ui/button";

export interface PaletteInsertPayload {
  shape: StudyNodeShape;
  overrideLabel?: string;
  overridePatch?: Partial<StudyNodeData>;
}

interface NodePalettePanelProps {
  diagramType: DiagramTypeId;
  onInsertShape: (payload: PaletteInsertPayload) => void;
  onInsertTopicTemplate?: () => void;
  onInsertIshikawa6M?: () => void;
  onInsertIshikawa4P?: () => void;
  onAddIshikawaCategory?: () => void;
  onInsertProcessBase?: () => void;
}

function getShapeIcon(shape: StudyNodeShape) {
  switch (shape) {
    case "flow-decision":
      return Diamond;
    case "flow-connector":
    case "ishikawa-tail":
      return Circle;
    case "flow-start-end":
    case "subconcept":
      return RectangleHorizontal;
    case "note":
      return StickyNote;
    case "ishikawa-head":
      return Fish;
    case "subprocess":
      return Layers;
    case "document":
      return FileText;
    case "database":
      return Database;
    case "delay":
      return Hourglass;
    case "manual-op":
      return Wrench;
    case "swimlane":
      return Columns3;
    default:
      return Square;
  }
}

export function NodePalettePanel({
  diagramType,
  onInsertShape,
  onInsertTopicTemplate,
  onInsertIshikawa6M,
  onInsertIshikawa4P,
  onAddIshikawaCategory,
  onInsertProcessBase,
}: NodePalettePanelProps) {
  function handleDragStart(
    event: React.DragEvent<HTMLButtonElement>,
    payload: PaletteInsertPayload,
  ) {
    event.dataTransfer.setData(
      "application/x-chepita-shape",
      JSON.stringify(payload),
    );
    event.dataTransfer.effectAllowed = "move";
  }

  const sectionTitle =
    diagramType === "flowchart"
      ? "Simbología de Flujo"
      : diagramType === "ishikawa"
        ? "Elementos de Ishikawa"
        : diagramType === "process"
          ? "Simbología de Proceso"
          : "Elementos Conceptuales";

  const entries: Array<{
    key: string;
    shape: StudyNodeShape;
    label: string;
    description: string;
    bg: string;
    border: string;
    text: string;
    overrideLabel?: string;
    overridePatch?: Partial<StudyNodeData>;
  }> =
    diagramType === "process"
      ? PROCESS_PALETTE_ENTRIES.map((entry: ProcessPaletteEntry) => {
          const preset = SHAPE_PRESETS[entry.shape];
          return {
            key: entry.key,
            shape: entry.shape,
            label: entry.label,
            description: entry.description,
            bg: entry.overrideColors?.backgroundColor ?? preset.backgroundColor,
            border: entry.overrideColors?.borderColor ?? preset.borderColor,
            text: entry.overrideColors?.textColor ?? preset.textColor,
            overrideLabel: entry.overrideLabel,
            overridePatch: entry.overrideColors,
          };
        })
      : (diagramType === "flowchart"
          ? FLOWCHART_PALETTE
          : diagramType === "ishikawa"
            ? ISHIKAWA_PALETTE
            : CONCEPT_MAP_PALETTE
        ).map((shape) => {
          const preset = SHAPE_PRESETS[shape];
          return {
            key: shape,
            shape,
            label: preset.label,
            description: preset.description,
            bg: preset.backgroundColor,
            border: preset.borderColor,
            text: preset.textColor,
          };
        });

  return (
    <div className="space-y-4">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          {sectionTitle}
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          Arrastra al lienzo o haz clic para insertar en el centro.
        </p>
      </div>

      {diagramType === "ishikawa" && onAddIshikawaCategory ? (
        <Button
          type="button"
          size="sm"
          onClick={onAddIshikawaCategory}
          className="w-full justify-center gap-1.5"
        >
          <Plus className="h-4 w-4" />
          Agregar categoría
        </Button>
      ) : null}

      <div className="space-y-2">
        {entries.map((item) => {
          const Icon = getShapeIcon(item.shape);
          const payload: PaletteInsertPayload = {
            shape: item.shape,
            overrideLabel: item.overrideLabel,
            overridePatch: item.overridePatch,
          };

          return (
            <button
              key={item.key}
              type="button"
              draggable
              onDragStart={(event) => handleDragStart(event, payload)}
              onClick={() => onInsertShape(payload)}
              className="group flex w-full items-center gap-2.5 rounded-xl border border-border bg-background p-2.5 text-left transition-all hover:border-primary/40 hover:bg-primary/5 cursor-grab active:cursor-grabbing"
            >
              <span
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border"
                style={{
                  backgroundColor: item.bg,
                  borderColor: item.border,
                  color: item.text,
                }}
              >
                <Icon className="h-4 w-4" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-xs font-semibold text-foreground">
                  {item.label}
                </span>
                <span className="block truncate text-[11px] text-muted-foreground">
                  {item.description}
                </span>
              </span>
              <GripVertical className="h-3.5 w-3.5 shrink-0 text-muted-foreground/50 group-hover:text-muted-foreground" />
            </button>
          );
        })}
      </div>

      {diagramType === "concept-map" && onInsertTopicTemplate ? (
        <div className="space-y-2 border-t border-border pt-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Plantilla rápida
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onInsertTopicTemplate}
            className="w-full justify-start gap-2 text-xs"
          >
            <LayoutTemplate className="h-3.5 w-3.5 text-primary" />
            Insertar estructura inicial de tema
          </Button>
          <p className="flex items-center gap-1 text-[11px] text-muted-foreground">
            <Sparkles className="h-3 w-3 text-primary" />
            Crea 1 tema central con 3 ramas conectadas.
          </p>
        </div>
      ) : null}

      {diagramType === "ishikawa" &&
      (onInsertIshikawa6M || onInsertIshikawa4P) ? (
        <div className="space-y-2 border-t border-border pt-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Plantillas rápidas
          </p>
          {onInsertIshikawa6M ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onInsertIshikawa6M}
              className="w-full justify-start gap-2 text-xs"
            >
              <LayoutTemplate className="h-3.5 w-3.5 text-primary" />
              Estructura 6M (Clásica)
            </Button>
          ) : null}
          {onInsertIshikawa4P ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onInsertIshikawa4P}
              className="w-full justify-start gap-2 text-xs"
            >
              <LayoutTemplate className="h-3.5 w-3.5 text-primary" />
              Estructura 4P / Servicios
            </Button>
          ) : null}
        </div>
      ) : null}

      {diagramType === "process" && onInsertProcessBase ? (
        <div className="space-y-2 border-t border-border pt-4">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Plantilla rápida
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onInsertProcessBase}
            className="w-full justify-start gap-2 text-xs"
          >
            <LayoutTemplate className="h-3.5 w-3.5 text-primary" />
            Insertar flujo de proceso base (3 etapas)
          </Button>
        </div>
      ) : null}
    </div>
  );
}
