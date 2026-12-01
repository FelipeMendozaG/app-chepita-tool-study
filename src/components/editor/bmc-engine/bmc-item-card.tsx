"use client";

import * as React from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, ImageOff, Trash2 } from "lucide-react";
import type { BmcItem, BmcZoneKey } from "@/lib/bmc/bmc-types";
import { assetService } from "@/lib/db/asset-service";
import { cn } from "@/lib/utils";

interface BmcItemCardProps {
  zoneKey: BmcZoneKey;
  item: BmcItem;
  isSelected: boolean;
  onSelect: () => void;
  onUpdate: (patch: Partial<BmcItem>) => void;
  onDelete: () => void;
}

export function BmcItemCard({
  zoneKey,
  item,
  isSelected,
  onSelect,
  onUpdate,
  onDelete,
}: BmcItemCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: item.id,
    data: { kind: "bmc-item", zoneKey, item },
  });

  const [isEditing, setIsEditing] = React.useState(false);
  const [draftTitle, setDraftTitle] = React.useState(item.title ?? "");
  const [draftContent, setDraftContent] = React.useState(item.content);
  const [loadedAsset, setLoadedAsset] = React.useState<{
    id: string;
    url: string | null;
    missing: boolean;
  } | null>(null);

  const objectUrl =
    item.type === "image" && item.assetId && loadedAsset?.id === item.assetId
      ? loadedAsset.url
      : null;
  const imageMissing =
    item.type === "image" && item.assetId && loadedAsset?.id === item.assetId
      ? loadedAsset.missing
      : false;

  React.useEffect(() => {
    if (item.type !== "image" || !item.assetId) return;
    const targetAssetId = item.assetId;
    let cancelled = false;
    let createdUrl: string | null = null;

    assetService
      .getAssetObjectUrl(targetAssetId)
      .then((url) => {
        if (cancelled) {
          if (url) URL.revokeObjectURL(url);
          return;
        }
        createdUrl = url;
        setLoadedAsset({ id: targetAssetId, url, missing: !url });
      })
      .catch(() => {
        if (!cancelled) {
          setLoadedAsset({ id: targetAssetId, url: null, missing: true });
        }
      });

    return () => {
      cancelled = true;
      if (createdUrl) {
        URL.revokeObjectURL(createdUrl);
      }
    };
  }, [item.type, item.assetId]);

  const fontSizeClass =
    item.fontSize === "lg"
      ? "text-base"
      : item.fontSize === "base"
        ? "text-sm"
        : "text-xs";

  function startEditing(event: React.MouseEvent) {
    event.stopPropagation();
    setDraftTitle(item.title ?? "");
    setDraftContent(item.content);
    setIsEditing(true);
  }

  function commitEdit() {
    setIsEditing(false);
    if (item.type === "card") {
      if (draftTitle !== (item.title ?? "") || draftContent !== item.content) {
        onUpdate({ title: draftTitle, content: draftContent });
      }
    } else if (draftContent !== item.content) {
      onUpdate({ content: draftContent });
    }
  }

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    backgroundColor: item.bgColor,
    color: item.textColor,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      onClick={(event) => {
        event.stopPropagation();
        onSelect();
      }}
      onDoubleClick={startEditing}
      className={cn(
        "group relative rounded-lg border p-2.5 shadow-2xs transition-all",
        item.type === "note" && "border-amber-200/80 shadow-xs",
        item.type === "card" && "border-slate-200",
        item.type === "image" && "border-slate-200 p-2",
        isSelected && "ring-2 ring-primary ring-offset-1",
        isDragging && "z-50 opacity-60 shadow-lg",
      )}
    >
      {/* Barra de arrastre y eliminar */}
      <div className="mb-1 flex items-center justify-between gap-1">
        <button
          type="button"
          aria-label="Mover elemento"
          {...attributes}
          {...listeners}
          className="flex items-center gap-1 rounded px-0.5 text-slate-400 opacity-60 hover:opacity-100 cursor-grab active:cursor-grabbing"
        >
          <GripVertical className="h-3.5 w-3.5" />
        </button>

        <button
          type="button"
          aria-label="Eliminar elemento"
          onClick={(event) => {
            event.stopPropagation();
            onDelete();
          }}
          className="rounded p-0.5 text-slate-400 opacity-0 transition-opacity hover:text-destructive group-hover:opacity-100 focus:opacity-100 cursor-pointer"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>

      {item.type === "image" ? (
        <div className="space-y-1.5">
          {objectUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={objectUrl}
              alt={item.content || "Imagen del BMC"}
              className={cn(
                "h-32 w-full bg-slate-100",
                item.imageFit === "cover" ? "object-cover" : "object-contain",
                item.imageRounded !== false ? "rounded-md" : "rounded-none",
              )}
            />
          ) : (
            <div className="flex h-24 flex-col items-center justify-center gap-1 rounded-md bg-slate-100 text-slate-400">
              <ImageOff className="h-5 w-5" />
              <span className="text-[11px]">
                {imageMissing ? "Imagen no disponible" : "Cargando..."}
              </span>
            </div>
          )}

          {isEditing ? (
            <input
              value={draftContent}
              placeholder="Pie de foto..."
              autoFocus
              onChange={(event) => setDraftContent(event.target.value)}
              onBlur={commitEdit}
              onKeyDown={(event) => {
                event.stopPropagation();
                if (event.key === "Enter") commitEdit();
                if (event.key === "Escape") setIsEditing(false);
              }}
              className="w-full rounded border border-primary bg-white/90 px-1.5 py-0.5 text-xs text-slate-900 outline-none"
            />
          ) : item.content ? (
            <p className={cn("leading-snug opacity-85", fontSizeClass)}>
              {item.content}
            </p>
          ) : null}
        </div>
      ) : isEditing ? (
        <div className="space-y-1.5" onClick={(e) => e.stopPropagation()}>
          {item.type === "card" ? (
            <input
              value={draftTitle}
              placeholder="Título de tarjeta..."
              autoFocus
              onChange={(event) => setDraftTitle(event.target.value)}
              onKeyDown={(event) => {
                event.stopPropagation();
                if (event.key === "Enter") commitEdit();
                if (event.key === "Escape") setIsEditing(false);
              }}
              className="w-full rounded border border-primary bg-white/90 px-1.5 py-0.5 text-xs font-semibold text-slate-900 outline-none"
            />
          ) : null}
          <textarea
            rows={2}
            value={draftContent}
            autoFocus={item.type === "note"}
            onChange={(event) => setDraftContent(event.target.value)}
            onBlur={commitEdit}
            onKeyDown={(event) => {
              event.stopPropagation();
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                commitEdit();
              }
              if (event.key === "Escape") setIsEditing(false);
            }}
            className="w-full resize-none rounded border border-primary bg-white/90 px-1.5 py-1 text-xs text-slate-900 outline-none"
          />
        </div>
      ) : (
        <div className={cn("space-y-0.5 break-words leading-snug", fontSizeClass)}>
          {item.type === "card" && item.title ? (
            <p className="font-semibold">{item.title}</p>
          ) : null}
          <p className="whitespace-pre-wrap">
            {item.content || "Doble clic para editar"}
          </p>
        </div>
      )}
    </div>
  );
}
