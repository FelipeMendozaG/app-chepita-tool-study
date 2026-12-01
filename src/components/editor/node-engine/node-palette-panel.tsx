"use client";

import * as React from "react";
import {
  Circle,
  Diamond,
  GripVertical,
  LayoutTemplate,
  RectangleHorizontal,
  Sparkles,
  Square,
  StickyNote,
} from "lucide-react";
import type { DiagramTypeId } from "@/lib/diagram-types";
import {
  CONCEPT_MAP_PALETTE,
  FLOWCHART_PALETTE,
  SHAPE_PRESETS,
  type StudyNodeShape,
} from "@/lib/node-engine/node-types";
import { Button } from "@/components/ui/button";

interface NodePalettePanelProps {
  diagramType: DiagramTypeId;
  onInsertShape: (shape: StudyNodeShape) => void;
  onInsertTopicTemplate?: () => void;
}

function getShapeIcon(shape: StudyNodeShape) {
  switch (shape) {
    case "flow-decision":
      return Diamond;
    case "flow-connector":
      return Circle;
    case "flow-start-end":
    case "subconcept":
      return RectangleHorizontal;
    case "note":
      return StickyNote;
    default:
      return Square;
  }
}

export function NodePalettePanel({
  diagramType,
  onInsertShape,
  onInsertTopicTemplate,
}: NodePalettePanelProps) {
  const shapes =
    diagramType === "flowchart" ? FLOWCHART_PALETTE : CONCEPT_MAP_PALETTE;

  function handleDragStart(
    event: React.DragEvent<HTMLButtonElement>,
    shape: StudyNodeShape,
  ) {
    event.dataTransfer.setData("application/x-chepita-shape", shape);
    event.dataTransfer.effectAllowed = "move";
  }

  return (
    <div className="space-y-4">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          {diagramType === "flowchart"
            ? "Simbología de Flujo"
            : "Elementos Conceptuales"}
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          Arrastra al lienzo o haz clic para insertar en el centro.
        </p>
      </div>

      <div className="space-y-2">
        {shapes.map((shape) => {
          const preset = SHAPE_PRESETS[shape];
          const Icon = getShapeIcon(shape);
          return (
            <button
              key={shape}
              type="button"
              draggable
              onDragStart={(event) => handleDragStart(event, shape)}
              onClick={() => onInsertShape(shape)}
              className="group flex w-full items-center gap-2.5 rounded-xl border border-border bg-background p-2.5 text-left transition-all hover:border-primary/40 hover:bg-primary/5 cursor-grab active:cursor-grabbing"
            >
              <span
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border"
                style={{
                  backgroundColor: preset.backgroundColor,
                  borderColor: preset.borderColor,
                  color: preset.textColor,
                }}
              >
                <Icon className="h-4 w-4" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-xs font-semibold text-foreground">
                  {preset.label}
                </span>
                <span className="block truncate text-[11px] text-muted-foreground">
                  {preset.description}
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
    </div>
  );
}
