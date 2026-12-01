"use client";

import * as React from "react";
import {
  Handle,
  NodeResizer,
  Position,
  type NodeProps,
} from "@xyflow/react";
import type { AppFlowNode, StudyNodeShape } from "@/lib/node-engine/node-types";
import { cn } from "@/lib/utils";

export const StudyNodeEditContext = React.createContext<{
  onCommitLabel: (nodeId: string, label: string) => void;
  onResizeEnd: () => void;
}>({
  onCommitLabel: () => {},
  onResizeEnd: () => {},
});

const SVG_SHAPES = new Set<StudyNodeShape>([
  "flow-decision",
  "flow-io",
  "ishikawa-head",
  "subprocess",
  "document",
  "database",
  "delay",
  "manual-op",
]);

function ShapeBackdrop({
  shape,
  backgroundColor,
  borderColor,
  borderWidth,
  headerColor,
}: {
  shape: StudyNodeShape;
  backgroundColor: string;
  borderColor: string;
  borderWidth: number;
  headerColor?: string;
}) {
  if (shape === "flow-decision") {
    return (
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
      >
        <polygon
          points="50,2 98,50 50,98 2,50"
          fill={backgroundColor}
          stroke={borderColor}
          strokeWidth={borderWidth}
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    );
  }

  if (shape === "flow-io") {
    return (
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
      >
        <polygon
          points="14,2 98,2 86,98 2,98"
          fill={backgroundColor}
          stroke={borderColor}
          strokeWidth={borderWidth}
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    );
  }

  if (shape === "ishikawa-head") {
    const fill = headerColor || backgroundColor;
    return (
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
      >
        <polygon
          points="2,6 76,6 98,50 76,94 2,94 12,50"
          fill={fill}
          stroke={borderColor}
          strokeWidth={borderWidth}
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    );
  }

  if (shape === "subprocess") {
    return (
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
      >
        <rect
          x="2"
          y="2"
          width="96"
          height="96"
          rx="6"
          fill={backgroundColor}
          stroke={borderColor}
          strokeWidth={borderWidth}
          vectorEffect="non-scaling-stroke"
        />
        <line
          x1="12"
          y1="2"
          x2="12"
          y2="98"
          stroke={borderColor}
          strokeWidth={borderWidth}
          vectorEffect="non-scaling-stroke"
        />
        <line
          x1="88"
          y1="2"
          x2="88"
          y2="98"
          stroke={borderColor}
          strokeWidth={borderWidth}
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    );
  }

  if (shape === "document") {
    return (
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
      >
        <path
          d="M 2,2 L 98,2 L 98,84 Q 74,70 50,84 T 2,84 Z"
          fill={backgroundColor}
          stroke={borderColor}
          strokeWidth={borderWidth}
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    );
  }

  if (shape === "database") {
    return (
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
      >
        <path
          d="M 2,16 L 2,84 A 48,14 0 0,0 98,84 L 98,16 Z"
          fill={backgroundColor}
          stroke={borderColor}
          strokeWidth={borderWidth}
          vectorEffect="non-scaling-stroke"
        />
        <ellipse
          cx="50"
          cy="16"
          rx="48"
          ry="14"
          fill={backgroundColor}
          stroke={borderColor}
          strokeWidth={borderWidth}
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    );
  }

  if (shape === "delay") {
    return (
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
      >
        <path
          d="M 2,2 L 62,2 A 36,48 0 0,1 62,98 L 2,98 Z"
          fill={backgroundColor}
          stroke={borderColor}
          strokeWidth={borderWidth}
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    );
  }

  if (shape === "manual-op") {
    return (
      <svg
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
      >
        <polygon
          points="2,2 98,2 84,98 16,98"
          fill={backgroundColor}
          stroke={borderColor}
          strokeWidth={borderWidth}
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    );
  }

  return null;
}

export function StudyNode({ id, data, selected }: NodeProps<AppFlowNode>) {
  const { onCommitLabel, onResizeEnd } = React.useContext(StudyNodeEditContext);
  const [isEditing, setIsEditing] = React.useState(false);
  const [draft, setDraft] = React.useState(data.label);
  const textareaRef = React.useRef<HTMLTextAreaElement | null>(null);

  React.useEffect(() => {
    if (isEditing) {
      textareaRef.current?.focus();
      textareaRef.current?.select();
    }
  }, [isEditing]);

  function startEditing(event: React.MouseEvent) {
    event.stopPropagation();
    setDraft(data.label);
    setIsEditing(true);
  }

  function commitEdit() {
    setIsEditing(false);
    if (draft !== data.label) {
      onCommitLabel(id, draft);
    }
  }

  const isTail = data.shape === "ishikawa-tail";
  const isSvgShape = SVG_SHAPES.has(data.shape);

  const radiusClass =
    data.shape === "subconcept" ||
    data.shape === "flow-start-end" ||
    data.shape === "flow-connector" ||
    isTail
      ? "rounded-full"
      : data.shape === "note" || data.shape === "ishikawa-subcause"
        ? "rounded-md"
        : "rounded-xl";

  const alignClass =
    data.textAlign === "left"
      ? "text-left justify-start"
      : data.textAlign === "right"
        ? "text-right justify-end"
        : "text-center justify-center";

  const handleClass = isTail
    ? "!h-2 !w-2 !border !border-white !bg-slate-600"
    : "!h-2.5 !w-2.5 !border-2 !border-white !bg-primary transition-transform hover:scale-125";

  return (
    <div
      onDoubleClick={isTail ? undefined : startEditing}
      className={cn(
        "relative flex h-full w-full items-center transition-shadow",
        isTail ? "p-0" : "p-3",
        !isSvgShape && radiusClass,
        alignClass,
        selected && "ring-2 ring-primary ring-offset-2",
        (data.shape === "main-concept" ||
          data.shape === "ishikawa-head" ||
          data.shape === "ishikawa-category") &&
          "shadow-sm font-bold",
        data.shape === "note" && "shadow-xs",
      )}
      style={
        isSvgShape
          ? undefined
          : data.shape === "ishikawa-cause"
            ? {
                backgroundColor: data.backgroundColor,
                borderColor: data.borderColor,
                borderBottomWidth: `${Math.max(2, data.borderWidth)}px`,
                borderTopWidth: "1px",
                borderLeftWidth: "1px",
                borderRightWidth: "1px",
                borderStyle: "solid",
              }
            : {
                backgroundColor: data.backgroundColor,
                borderColor: data.borderColor,
                borderWidth: `${data.borderWidth}px`,
                borderStyle: data.shape === "note" ? "dashed" : "solid",
              }
      }
    >
      <NodeResizer
        isVisible={Boolean(selected) && !isTail}
        minWidth={data.shape === "flow-connector" ? 48 : 96}
        minHeight={data.shape === "flow-connector" ? 48 : 38}
        lineClassName="!border-primary"
        handleClassName="!h-2.5 !w-2.5 !rounded-sm !border-primary !bg-white"
        onResizeEnd={() => onResizeEnd()}
      />

      <Handle
        id="top-target"
        type="target"
        position={Position.Top}
        className={handleClass}
      />
      <Handle
        id="top-source"
        type="source"
        position={Position.Top}
        className={handleClass}
      />
      <Handle
        id="right-target"
        type="target"
        position={Position.Right}
        className={handleClass}
      />
      <Handle
        id="right-source"
        type="source"
        position={Position.Right}
        className={handleClass}
      />
      <Handle
        id="bottom-target"
        type="target"
        position={Position.Bottom}
        className={handleClass}
      />
      <Handle
        id="bottom-source"
        type="source"
        position={Position.Bottom}
        className={handleClass}
      />
      <Handle
        id="left-target"
        type="target"
        position={Position.Left}
        className={handleClass}
      />
      <Handle
        id="left-source"
        type="source"
        position={Position.Left}
        className={handleClass}
      />

      {isSvgShape ? (
        <ShapeBackdrop
          shape={data.shape}
          backgroundColor={data.backgroundColor}
          borderColor={data.borderColor}
          borderWidth={data.borderWidth}
          headerColor={data.headerColor}
        />
      ) : null}

      {!isTail ? (
        <div
          className={cn(
            "relative z-10 w-full break-words leading-snug",
            data.shape === "flow-decision" && "px-5",
            data.shape === "flow-io" && "px-3",
            data.shape === "subprocess" && "px-3",
            data.shape === "ishikawa-head" && "pl-3 pr-6",
            data.shape === "database" && "pt-3",
            data.shape === "document" && "pb-2",
            data.shape === "manual-op" && "px-3",
          )}
          style={{
            color: data.textColor,
            fontSize: `${data.fontSize}px`,
            textAlign: data.textAlign,
          }}
        >
          {isEditing ? (
            <textarea
              ref={textareaRef}
              value={draft}
              rows={2}
              onChange={(event) => setDraft(event.target.value)}
              onBlur={commitEdit}
              onKeyDown={(event) => {
                event.stopPropagation();
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  commitEdit();
                } else if (event.key === "Escape") {
                  setDraft(data.label);
                  setIsEditing(false);
                }
              }}
              className="nodrag nowheel w-full resize-none rounded bg-white/85 px-1.5 py-0.5 text-center outline-none ring-1 ring-primary"
              style={{
                color: data.textColor,
                fontSize: `${data.fontSize}px`,
                textAlign: data.textAlign,
              }}
            />
          ) : (
            <span className="whitespace-pre-wrap select-none">
              {data.label || "Doble clic para editar"}
            </span>
          )}
        </div>
      ) : null}
    </div>
  );
}
