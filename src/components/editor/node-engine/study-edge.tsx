"use client";

import * as React from "react";
import {
  BaseEdge,
  EdgeLabelRenderer,
  getBezierPath,
  getSmoothStepPath,
  getStraightPath,
  type EdgeProps,
} from "@xyflow/react";
import type { AppFlowEdge } from "@/lib/node-engine/node-types";
import { cn } from "@/lib/utils";

export const StudyEdgeEditContext = React.createContext<{
  onCommitEdgeLabel: (edgeId: string, label: string) => void;
}>({
  onCommitEdgeLabel: () => {},
});

export function StudyEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  data,
  selected,
}: EdgeProps<AppFlowEdge>) {
  const { onCommitEdgeLabel } = React.useContext(StudyEdgeEditContext);
  const [isEditing, setIsEditing] = React.useState(false);
  const [draft, setDraft] = React.useState(data?.label ?? "");
  const inputRef = React.useRef<HTMLInputElement | null>(null);

  React.useEffect(() => {
    if (isEditing) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [isEditing]);

  const edgeType = data?.edgeType ?? "bezier";
  const lineStyle = data?.lineStyle ?? "solid";
  const arrowDirection = data?.arrowDirection ?? "end";
  const color = data?.color ?? "#64748b";
  const strokeWidth = data?.strokeWidth ?? 2;
  const label = data?.label ?? "";

  const pathParams = {
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
  };

  const [edgePath, labelX, labelY] =
    edgeType === "straight"
      ? getStraightPath(pathParams)
      : edgeType === "step"
        ? getSmoothStepPath(pathParams)
        : getBezierPath(pathParams);

  const markerIdEnd = `arrow-end-${id}`;
  const markerIdStart = `arrow-start-${id}`;

  function startEditing(event: React.MouseEvent) {
    event.stopPropagation();
    setDraft(label);
    setIsEditing(true);
  }

  function commitEdit() {
    setIsEditing(false);
    if (draft !== label) {
      onCommitEdgeLabel(id, draft);
    }
  }

  return (
    <>
      <defs>
        <marker
          id={markerIdEnd}
          markerWidth="10"
          markerHeight="10"
          refX="8"
          refY="5"
          orient="auto"
        >
          <path d="M 0 1 L 9 5 L 0 9 z" fill={color} />
        </marker>
        <marker
          id={markerIdStart}
          markerWidth="10"
          markerHeight="10"
          refX="2"
          refY="5"
          orient="auto"
        >
          <path d="M 9 1 L 0 5 L 9 9 z" fill={color} />
        </marker>
      </defs>

      <BaseEdge
        id={id}
        path={edgePath}
        markerEnd={
          arrowDirection === "end" || arrowDirection === "both"
            ? `url(#${markerIdEnd})`
            : undefined
        }
        markerStart={
          arrowDirection === "both" ? `url(#${markerIdStart})` : undefined
        }
        style={{
          stroke: selected ? "#2563eb" : color,
          strokeWidth: selected ? strokeWidth + 1 : strokeWidth,
          strokeDasharray: lineStyle === "dashed" ? "6 4" : undefined,
        }}
      />

      {/* Área invisible más ancha para facilitar doble clic sobre la línea */}
      <path
        d={edgePath}
        fill="none"
        stroke="transparent"
        strokeWidth={16}
        onDoubleClick={startEditing}
        className="cursor-pointer"
      />

      <EdgeLabelRenderer>
        <div
          onDoubleClick={startEditing}
          style={{
            position: "absolute",
            transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY}px)`,
            pointerEvents: "all",
          }}
          className="nodrag nopan"
        >
          {isEditing ? (
            <input
              ref={inputRef}
              value={draft}
              maxLength={120}
              placeholder="Etiqueta..."
              onChange={(event) => setDraft(event.target.value)}
              onBlur={commitEdit}
              onKeyDown={(event) => {
                event.stopPropagation();
                if (event.key === "Enter") {
                  event.preventDefault();
                  commitEdit();
                } else if (event.key === "Escape") {
                  setDraft(label);
                  setIsEditing(false);
                }
              }}
              className="h-6 w-28 rounded-md border border-primary bg-white px-2 text-center text-xs font-medium text-slate-900 shadow-sm outline-none"
            />
          ) : label ? (
            <span
              className={cn(
                "inline-block rounded-full border bg-white/95 px-2.5 py-0.5 text-xs font-medium text-slate-700 shadow-2xs cursor-pointer transition-colors",
                selected
                  ? "border-primary text-primary"
                  : "border-slate-200 hover:border-slate-300",
              )}
            >
              {label}
            </span>
          ) : selected ? (
            <span className="inline-block rounded-full border border-dashed border-primary/60 bg-white/90 px-2 py-0.5 text-[11px] text-primary cursor-pointer">
              Doble clic: texto
            </span>
          ) : null}
        </div>
      </EdgeLabelRenderer>
    </>
  );
}
