"use client";

import * as React from "react";
import {
  BookmarkPlus,
  Check,
  Copy,
  Download,
  Eraser,
  Lightbulb,
  Sparkles,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { showToast } from "@/components/ui/toast";
import { exportPromptFile, type PromptQualityResult } from "@/lib/promptEngine";
import type { PromptStyleMode } from "@/types/prompt";

interface PromptPreviewPanelProps {
  assembledPrompt: string;
  quality: PromptQualityResult;
  styleMode: PromptStyleMode;
  onStyleModeChange: (mode: PromptStyleMode) => void;
  activeTitle: string;
  onOpenSaveDialog: () => void;
  onClearForm: () => void;
}

function renderHighlightedPrompt(text: string) {
  const parts = text.split(/(\[[^\]\n]{1,60}\])/g);
  return parts.map((part, idx) => {
    if (/^\[[^\]\n]{1,60}\]$/.test(part)) {
      return (
        <span
          key={idx}
          className="rounded bg-amber-500/20 px-1 py-0.5 font-semibold text-amber-800 dark:text-amber-300"
        >
          {part}
        </span>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export function PromptPreviewPanel({
  assembledPrompt,
  quality,
  styleMode,
  onStyleModeChange,
  activeTitle,
  onOpenSaveDialog,
  onClearForm,
}: PromptPreviewPanelProps) {
  const [copied, setCopied] = React.useState(false);

  const hasContent = assembledPrompt.trim().length > 0;

  const handleCopy = async () => {
    if (!hasContent) return;
    try {
      await navigator.clipboard.writeText(assembledPrompt);
      setCopied(true);
      showToast({
        kind: "success",
        title: "Prompt copiado al portapapeles.",
      });
      setTimeout(() => setCopied(false), 1800);
    } catch {
      showToast({
        kind: "error",
        title: "No se pudo copiar al portapapeles.",
      });
    }
  };

  const handleExport = (ext: "txt" | "md") => {
    if (!hasContent) return;
    exportPromptFile(activeTitle || "prompt-estudio", assembledPrompt, ext);
    showToast({
      kind: "success",
      title: `Prompt exportado en formato .${ext}.`,
    });
  };

  const qualityStyles =
    quality.level === "Óptimo"
      ? {
          badge: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30",
          bar: "bg-emerald-500",
        }
      : quality.level === "Bueno"
        ? {
            badge: "bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-500/30",
            bar: "bg-blue-500",
          }
        : {
            badge: "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30",
            bar: "bg-amber-500",
          };

  return (
    <div className="flex flex-col gap-4">
      {/* Medidor de calidad */}
      <Card>
        <CardHeader className="pb-2.5">
          <div className="flex items-center justify-between gap-2">
            <CardTitle className="flex items-center gap-1.5 text-sm font-semibold">
              <Sparkles className="h-4 w-4 text-primary" />
              Calidad del Prompt
            </CardTitle>
            <Badge
              variant="outline"
              className={`font-semibold ${qualityStyles.badge}`}
            >
              {quality.level} ({quality.score}%)
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
            <div
              className={`h-full transition-all duration-300 ${qualityStyles.bar}`}
              style={{ width: `${quality.score}%` }}
            />
          </div>

          <div className="flex items-center justify-between text-[11px] text-muted-foreground">
            <span>{quality.filledBlocksCount} de 7 bloques completos</span>
            <span>
              {quality.wordCount} palabras · {quality.charCount} caracteres
            </span>
          </div>

          {quality.suggestions.length > 0 ? (
            <ul className="space-y-1.5 rounded-lg border border-border bg-muted/40 p-2.5 text-xs">
              {quality.suggestions.map((tip) => (
                <li
                  key={tip}
                  className="flex items-start gap-1.5 text-muted-foreground"
                >
                  <Lightbulb className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-500" />
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          ) : (
            <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/5 px-3 py-2 text-xs text-emerald-700 dark:text-emerald-300">
              ¡Excelente estructura! Tu prompt está listo para obtener
              respuestas precisas.
            </div>
          )}
        </CardContent>
      </Card>

      {/* Vista previa ensamblada + acciones */}
      <Card>
        <CardHeader className="pb-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle className="text-sm font-semibold">
              Vista previa en vivo
            </CardTitle>
            <div className="inline-flex rounded-md border border-border bg-muted p-0.5 text-[11px]">
              <button
                type="button"
                onClick={() => onStyleModeChange("markdown")}
                className={`rounded px-2 py-0.5 font-medium transition ${
                  styleMode === "markdown"
                    ? "bg-background text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Markdown
              </button>
              <button
                type="button"
                onClick={() => onStyleModeChange("plain")}
                className={`rounded px-2 py-0.5 font-medium transition ${
                  styleMode === "plain"
                    ? "bg-background text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                Texto plano
              </button>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-3">
          {hasContent ? (
            <div className="max-h-[340px] overflow-y-auto whitespace-pre-wrap rounded-lg border border-border bg-muted/30 p-3 font-mono text-xs leading-relaxed text-foreground">
              {renderHighlightedPrompt(assembledPrompt)}
            </div>
          ) : (
            <div className="rounded-lg border border-dashed border-border bg-muted/20 p-6 text-center text-xs text-muted-foreground">
              Completa al menos el bloque de <strong>Tarea</strong> o carga una
              plantilla de la Biblioteca para ver tu prompt ensamblado aquí.
            </div>
          )}

          {/* Acciones rápidas */}
          <div className="grid grid-cols-2 gap-2">
            <Button
              type="button"
              disabled={!hasContent}
              onClick={handleCopy}
              className="gap-1.5"
            >
              {copied ? (
                <Check className="h-4 w-4" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
              {copied ? "Copiado" : "Copiar"}
            </Button>

            <Button
              type="button"
              variant="secondary"
              disabled={!hasContent}
              onClick={onOpenSaveDialog}
              className="gap-1.5"
            >
              <BookmarkPlus className="h-4 w-4" />
              Guardar
            </Button>

            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={!hasContent}
              onClick={() => handleExport("md")}
              className="gap-1.5"
            >
              <Download className="h-3.5 w-3.5" />
              Exportar .md
            </Button>

            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={!hasContent}
              onClick={() => handleExport("txt")}
              className="gap-1.5"
            >
              <Download className="h-3.5 w-3.5" />
              Exportar .txt
            </Button>
          </div>

          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={!hasContent}
            onClick={onClearForm}
            className="w-full gap-1.5 text-muted-foreground hover:text-destructive"
          >
            <Eraser className="h-3.5 w-3.5" />
            Limpiar formulario
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
