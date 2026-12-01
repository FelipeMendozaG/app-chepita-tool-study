"use client";

import * as React from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  Check,
  Download,
  Loader2,
  Redo2,
  Undo2,
} from "lucide-react";
import { DIAGRAM_TYPES, type DiagramTypeId } from "@/lib/diagram-types";
import type { SaveStatus } from "@/hooks/use-debounced-save";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface EditorTopBarProps {
  title: string;
  diagramType: DiagramTypeId;
  saveStatus: SaveStatus;
  canUndo?: boolean;
  canRedo?: boolean;
  onTitleChange: (nextTitle: string) => void;
  onTitleCommit: () => void;
  onUndo?: () => void;
  onRedo?: () => void;
  onExportClick: () => void;
}

export function EditorTopBar({
  title,
  diagramType,
  saveStatus,
  canUndo = false,
  canRedo = false,
  onTitleChange,
  onTitleCommit,
  onUndo,
  onRedo,
  onExportClick,
}: EditorTopBarProps) {
  const meta = DIAGRAM_TYPES[diagramType];
  const Icon = meta.icon;

  return (
    <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between gap-2 border-b border-border bg-card px-3 sm:px-4">
      <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
        <Button
          asChild
          variant="ghost"
          size="sm"
          className="shrink-0 px-2 sm:px-3"
        >
          <Link href="/" aria-label="Volver a Mis Proyectos">
            <ArrowLeft className="h-4 w-4" />
            <span className="hidden md:inline">Mis Proyectos</span>
          </Link>
        </Button>

        <div className="h-5 w-px shrink-0 bg-border hidden sm:block" />

        <Badge
          className={cn(
            "hidden shrink-0 sm:inline-flex",
            meta.badgeClassName,
          )}
        >
          <Icon className="h-3.5 w-3.5" />
          <span className="hidden lg:inline">{meta.label}</span>
        </Badge>

        <div className="min-w-0 flex-1 max-w-xs sm:max-w-sm">
          <Input
            value={title}
            maxLength={120}
            aria-label="Título del proyecto"
            onChange={(event) => onTitleChange(event.target.value)}
            onBlur={onTitleCommit}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.currentTarget.blur();
              }
            }}
            className="h-8 border-transparent bg-transparent px-2 font-semibold hover:border-border focus-visible:border-input focus-visible:bg-card"
          />
        </div>

        <div
          role="status"
          aria-live="polite"
          className="hidden items-center gap-1.5 text-xs text-muted-foreground md:flex shrink-0"
        >
          {saveStatus === "saving" ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" />
              <span>Guardando...</span>
            </>
          ) : saveStatus === "error" ? (
            <>
              <AlertCircle className="h-3.5 w-3.5 text-destructive" />
              <span className="text-destructive">Error al guardar</span>
            </>
          ) : (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-600" />
              <span>Guardado</span>
            </>
          )}
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
        <div className="flex items-center gap-1">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Deshacer"
            title="Deshacer"
            disabled={!canUndo}
            onClick={onUndo}
            className="h-8 w-8"
          >
            <Undo2 className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Rehacer"
            title="Rehacer"
            disabled={!canRedo}
            onClick={onRedo}
            className="h-8 w-8"
          >
            <Redo2 className="h-4 w-4" />
          </Button>
        </div>

        <Button type="button" size="sm" onClick={onExportClick}>
          <Download className="h-4 w-4" />
          <span className="hidden sm:inline">Exportar</span>
        </Button>
      </div>
    </header>
  );
}
