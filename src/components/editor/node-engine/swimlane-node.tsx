"use client";

import * as React from "react";
import { NodeResizer, type NodeProps } from "@xyflow/react";
import type { AppFlowNode } from "@/lib/node-engine/node-types";
import { cn } from "@/lib/utils";
import { StudyNodeEditContext } from "@/components/editor/node-engine/study-node";

export function SwimlaneNode({ id, data, selected }: NodeProps<AppFlowNode>) {
  const { onCommitLabel, onResizeEnd } = React.useContext(StudyNodeEditContext);
  const [isEditing, setIsEditing] = React.useState(false);
  const [draft, setDraft] = React.useState(data.label);
  const inputRef = React.useRef<HTMLInputElement | null>(null);

  React.useEffect(() => {
    if (isEditing) {
      inputRef.current?.focus();
      inputRef.current?.select();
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

  const headerBg = data.headerColor ?? "#e2e8f0";

  return (
    <div
      className={cn(
        "flex h-full w-full flex-col overflow-hidden rounded-xl transition-shadow",
        selected && "ring-2 ring-primary ring-offset-2",
      )}
      style={{
        backgroundColor: data.backgroundColor,
        borderColor: data.borderColor,
        borderWidth: `${data.borderWidth}px`,
        borderStyle: "solid",
        opacity: 0.92,
      }}
    >
      <NodeResizer
        isVisible={Boolean(selected)}
        minWidth={180}
        minHeight={180}
        lineClassName="!border-primary"
        handleClassName="!h-2.5 !w-2.5 !rounded-sm !border-primary !bg-white"
        onResizeEnd={() => onResizeEnd()}
      />

      <div
        onDoubleClick={startEditing}
        className="flex shrink-0 items-center border-b px-3.5 py-2.5"
        style={{
          backgroundColor: headerBg,
          borderColor: data.borderColor,
          color: data.textColor,
        }}
      >
        {isEditing ? (
          <input
            ref={inputRef}
            value={draft}
            maxLength={120}
            onChange={(event) => setDraft(event.target.value)}
            onBlur={commitEdit}
            onKeyDown={(event) => {
              event.stopPropagation();
              if (event.key === "Enter") {
                event.preventDefault();
                commitEdit();
              } else if (event.key === "Escape") {
                setDraft(data.label);
                setIsEditing(false);
              }
            }}
            className="nodrag nowheel w-full rounded bg-white/90 px-2 py-0.5 text-sm font-semibold text-slate-900 outline-none ring-1 ring-primary"
          />
        ) : (
          <span
            className="w-full truncate font-semibold select-none"
            style={{
              fontSize: `${data.fontSize}px`,
              textAlign: data.textAlign,
            }}
          >
            {data.label || "Fase / Responsable"}
          </span>
        )}
      </div>

      <div className="flex-1" />
    </div>
  );
}
