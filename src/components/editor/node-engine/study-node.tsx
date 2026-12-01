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

function ShapeBackdrop({
  shape,
  backgroundColor,
  borderColor,
  borderWidth,
}: {
  shape: StudyNodeShape;
  backgroundColor: string;
  borderColor: string;
  borderWidth: number;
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

  const isSvgShape =
    data.shape === "flow-decision" || data.shape === "flow-io";

  const radiusClass =
    data.shape === "subconcept" || data.shape === "flow-start-end"
      ? "rounded-full"
      : data.shape === "flow-connector"
        ? "rounded-full"
        : data.shape === "note"
          ? "rounded-md"
          : "rounded-xl";

  const alignClass =
    data.textAlign === "left"
      ? "text-left justify-start"
      : data.textAlign === "right"
        ? "text-right justify-end"
        : "text-center justify-center";

  const handleClass =
    "!h-2.5 !w-2.5 !border-2 !border-white !bg-primary transition-transform hover:scale-125";

  return (
    <div
      onDoubleClick={startEditing}
      className={cn(
        "relative flex h-full w-full items-center p-3 transition-shadow",
        !isSvgShape && radiusClass,
        alignClass,
        selected && "ring-2 ring-primary ring-offset-2",
        data.shape === "main-concept" && "shadow-sm font-bold",
        data.shape === "note" && "shadow-xs",
      )}
      style={
        isSvgShape
          ? undefined
          : {
              backgroundColor: data.backgroundColor,
              borderColor: data.borderColor,
              borderWidth: `${data.borderWidth}px`,
              borderStyle: data.shape === "note" ? "dashed" : "solid",
            }
      }
    >
      <NodeResizer
        isVisible={Boolean(selected)}
        minWidth={data.shape === "flow-connector" ? 48 : 96}
        minHeight={data.shape === "flow-connector" ? 48 : 44}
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
        />
      ) : null}

      <div
        className={cn(
          "relative z-10 w-full break-words leading-snug",
          data.shape === "flow-decision" && "px-5",
          data.shape === "flow-io" && "px-3",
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
    </div>
  );
}
