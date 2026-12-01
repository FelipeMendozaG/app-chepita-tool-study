"use client";

import * as React from "react";
import {
  Download,
  FileCode2,
  FileImage,
  FileText,
  Loader2,
  RefreshCw,
} from "lucide-react";
import {
  EXPORT_FORMAT_CATALOG,
  EXPORT_FORMAT_LIST,
  type BackgroundMode,
  type ExportFormatId,
  type ExportOptions,
  type ExportScale,
  type PdfOrientation,
  type PdfPageSize,
} from "@/lib/export/export-types";
import {
  exportDiagram,
  generatePreviewDataUrl,
  sanitizeFileName,
} from "@/lib/export/export-engine";
import { useExportRegistry } from "@/components/editor/export-context";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { showToast } from "@/components/ui/toast";

interface ExportModalProps {
  open: boolean;
  projectTitle: string;
  onOpenChange: (open: boolean) => void;
}

const FORMAT_ICONS: Record<ExportFormatId, React.ComponentType<{ className?: string }>> = {
  png: FileImage,
  jpg: FileImage,
  jpeg: FileImage,
  pdf: FileText,
  html: FileCode2,
};

function ExportModalForm({
  projectTitle,
  onClose,
}: {
  projectTitle: string;
  onClose: () => void;
}) {
  const { getExportTarget } = useExportRegistry();

  const [format, setFormat] = React.useState<ExportFormatId>("png");
  const [fileName, setFileName] = React.useState(() =>
    sanitizeFileName(projectTitle, "diagrama"),
  );
  const [scale, setScale] = React.useState<ExportScale>(2);
  const [backgroundMode, setBackgroundMode] =
    React.useState<BackgroundMode>("white");
  const [customColor, setCustomColor] = React.useState("#ffffff");
  const [jpegQuality, setJpegQuality] = React.useState(90);
  const [pdfPageSize, setPdfPageSize] = React.useState<PdfPageSize>("fit");
  const [pdfOrientation, setPdfOrientation] =
    React.useState<PdfOrientation>("auto");

  const [fileNameError, setFileNameError] = React.useState<string | null>(null);
  const [isExporting, setIsExporting] = React.useState(false);

  const [refreshTick, setRefreshTick] = React.useState(0);
  const previewKey = `${format}:${backgroundMode}:${customColor}:${refreshTick}`;
  const [previewState, setPreviewState] = React.useState<{
    key: string;
    url: string | null;
    error: string | null;
  } | null>(null);

  const isLoadingPreview = previewState?.key !== previewKey;
  const previewUrl =
    previewState?.key === previewKey ? previewState.url : null;
  const previewError =
    previewState?.key === previewKey ? previewState.error : null;

  const formatMeta = EXPORT_FORMAT_CATALOG[format];

  React.useEffect(() => {
    let cancelled = false;
    const target = getExportTarget();
    if (!target) {
      Promise.resolve().then(() => {
        if (!cancelled) {
          setPreviewState({
            key: previewKey,
            url: null,
            error: "No hay ningún lienzo exportable registrado en esta vista.",
          });
        }
      });
      return () => {
        cancelled = true;
      };
    }

    generatePreviewDataUrl(target, {
      format,
      backgroundMode,
      customBackgroundColor: customColor,
    })
      .then((url) => {
        if (!cancelled) {
          setPreviewState({ key: previewKey, url, error: null });
        }
      })
      .catch(() => {
        if (!cancelled) {
          setPreviewState({
            key: previewKey,
            url: null,
            error: "No se pudo generar la vista previa del diagrama.",
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [getExportTarget, format, backgroundMode, customColor, previewKey]);

  function handleFormatChange(nextFormat: ExportFormatId) {
    setFormat(nextFormat);
    const nextMeta = EXPORT_FORMAT_CATALOG[nextFormat];
    if (!nextMeta.supportsTransparency && backgroundMode === "transparent") {
      setBackgroundMode("white");
    }
  }

  async function handleExportSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const cleanName = sanitizeFileName(fileName, "");
    if (!fileName.trim() || !cleanName) {
      setFileNameError("Ingresa un nombre de archivo válido para exportar.");
      return;
    }

    const target = getExportTarget();
    if (!target) {
      showToast({
        kind: "error",
        title: "No se pudo exportar",
        description:
          "No se encontró ningún área de diagrama disponible para exportar.",
      });
      return;
    }

    const options: ExportOptions = {
      format,
      fileName: cleanName,
      scale,
      backgroundMode,
      customBackgroundColor: customColor,
      jpegQuality,
      pdfPageSize,
      pdfOrientation,
    };

    try {
      setIsExporting(true);
      const { downloadedFileName } = await exportDiagram(
        target,
        projectTitle,
        options,
      );
      showToast({
        kind: "success",
        title: "Exportación completada",
        description: `Se descargó ${downloadedFileName} correctamente.`,
      });
      onClose();
    } catch (err) {
      showToast({
        kind: "error",
        title: "Error al exportar",
        description:
          err instanceof Error
            ? err.message
            : "Ocurrió un error al generar el archivo.",
      });
    } finally {
      setIsExporting(false);
    }
  }

  return (
    <form onSubmit={handleExportSubmit} className="space-y-4">
      {/* Selector visual de formato */}
      <div className="space-y-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Formato de salida
        </span>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
          {EXPORT_FORMAT_LIST.map((item) => {
            const Icon = FORMAT_ICONS[item.id];
            const isSelected = format === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleFormatChange(item.id)}
                className={cn(
                  "flex flex-col items-center justify-center gap-1 rounded-xl border px-2 py-2.5 text-center transition-all cursor-pointer",
                  isSelected
                    ? "border-primary bg-primary/10 text-primary ring-2 ring-primary/20"
                    : "border-border bg-card text-foreground hover:bg-accent",
                )}
              >
                <Icon className="h-4 w-4" />
                <span className="text-xs font-semibold">{item.label}</span>
              </button>
            );
          })}
        </div>
        <p className="text-xs text-muted-foreground">{formatMeta.description}</p>
      </div>

      {/* Vista previa ligera + configuración */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {/* Vista previa */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Vista previa
            </span>
            <button
              type="button"
              onClick={() => setRefreshTick((tick) => tick + 1)}
              className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground cursor-pointer"
            >
              <RefreshCw className="h-3 w-3" />
              Actualizar
            </button>
          </div>

          <div
            className={cn(
              "flex min-h-44 items-center justify-center overflow-hidden rounded-xl border border-border p-3",
              backgroundMode === "transparent"
                ? "bg-[linear-gradient(45deg,#e2e8f0_25%,transparent_25%),linear-gradient(-45deg,#e2e8f0_25%,transparent_25%),linear-gradient(45deg,transparent_75%,#e2e8f0_75%),linear-gradient(-45deg,transparent_75%,#e2e8f0_75%)] bg-[length:16px_16px] bg-[position:0_0,0_8px,8px_-8px,-8px_0]"
                : "bg-slate-50",
            )}
          >
            {isLoadingPreview ? (
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" />
                Generando vista previa...
              </div>
            ) : previewError ? (
              <p className="text-center text-xs text-destructive">
                {previewError}
              </p>
            ) : previewUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={previewUrl}
                alt="Vista previa del área a exportar"
                className="max-h-48 w-auto rounded-md object-contain shadow-xs"
              />
            ) : null}
          </div>
        </div>

        {/* Opciones */}
        <div className="space-y-3.5">
          {/* Nombre de archivo */}
          <div className="space-y-1.5">
            <label
              htmlFor="export-filename"
              className="text-xs font-semibold uppercase tracking-wider text-muted-foreground"
            >
              Nombre de archivo
            </label>
            <div className="flex items-center gap-1.5">
              <Input
                id="export-filename"
                value={fileName}
                onChange={(event) => {
                  setFileName(event.target.value);
                  if (fileNameError) setFileNameError(null);
                }}
                placeholder="nombre-del-diagrama"
              />
              <span className="shrink-0 rounded-lg border border-border bg-secondary px-2.5 py-2 text-xs font-mono text-muted-foreground">
                .{formatMeta.extension}
              </span>
            </div>
            {fileNameError ? (
              <p className="text-xs font-medium text-destructive">
                {fileNameError}
              </p>
            ) : null}
          </div>

          {/* Escala / Resolución */}
          <div className="space-y-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Escala / Resolución
            </span>
            <div className="grid grid-cols-3 gap-1.5">
              {(
                [
                  { value: 1, label: "1x Estándar" },
                  { value: 2, label: "2x Alta" },
                  { value: 3, label: "3x Ultra" },
                ] as const
              ).map((item) => (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => setScale(item.value)}
                  className={cn(
                    "rounded-lg border px-2 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                    scale === item.value
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-card text-foreground hover:bg-accent",
                  )}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* Fondo */}
          <div className="space-y-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Fondo
            </span>
            <div className="grid grid-cols-3 gap-1.5">
              <button
                type="button"
                onClick={() => setBackgroundMode("white")}
                className={cn(
                  "rounded-lg border px-2 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                  backgroundMode === "white"
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-card text-foreground hover:bg-accent",
                )}
              >
                Blanco
              </button>
              <button
                type="button"
                disabled={!formatMeta.supportsTransparency}
                onClick={() => setBackgroundMode("transparent")}
                className={cn(
                  "rounded-lg border px-2 py-1.5 text-xs font-medium transition-colors",
                  !formatMeta.supportsTransparency
                    ? "cursor-not-allowed border-border bg-secondary/50 text-muted-foreground opacity-50"
                    : backgroundMode === "transparent"
                      ? "border-primary bg-primary text-primary-foreground cursor-pointer"
                      : "border-border bg-card text-foreground hover:bg-accent cursor-pointer",
                )}
              >
                Transparente
              </button>
              <button
                type="button"
                onClick={() => setBackgroundMode("custom")}
                className={cn(
                  "rounded-lg border px-2 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                  backgroundMode === "custom"
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-card text-foreground hover:bg-accent",
                )}
              >
                Color
              </button>
            </div>

            {backgroundMode === "custom" ? (
              <div className="flex items-center gap-2 pt-1">
                <input
                  type="color"
                  aria-label="Seleccionar color de fondo"
                  value={customColor}
                  onChange={(event) => setCustomColor(event.target.value)}
                  className="h-8 w-10 cursor-pointer rounded border border-border bg-card p-0.5"
                />
                <Input
                  value={customColor}
                  maxLength={7}
                  onChange={(event) => setCustomColor(event.target.value)}
                  className="h-8 font-mono text-xs"
                />
              </div>
            ) : null}
          </div>

          {/* Calidad JPG / JPEG */}
          {formatMeta.supportsQuality ? (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold uppercase tracking-wider text-muted-foreground">
                  Calidad
                </span>
                <span className="font-semibold text-foreground">
                  {jpegQuality}%
                </span>
              </div>
              <input
                type="range"
                min={60}
                max={100}
                step={1}
                value={jpegQuality}
                onChange={(event) => setJpegQuality(Number(event.target.value))}
                className="w-full accent-primary cursor-pointer"
              />
            </div>
          ) : null}

          {/* Opciones PDF */}
          {formatMeta.supportsPdfOptions ? (
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <label
                  htmlFor="pdf-page-size"
                  className="text-xs font-semibold uppercase tracking-wider text-muted-foreground"
                >
                  Tamaño
                </label>
                <select
                  id="pdf-page-size"
                  value={pdfPageSize}
                  onChange={(event) =>
                    setPdfPageSize(event.target.value as PdfPageSize)
                  }
                  className="h-8 w-full rounded-lg border border-input bg-card px-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                >
                  <option value="fit">Ajustar al diagrama</option>
                  <option value="a4">A4</option>
                  <option value="letter">Carta</option>
                </select>
              </div>
              <div className="space-y-1">
                <label
                  htmlFor="pdf-orientation"
                  className="text-xs font-semibold uppercase tracking-wider text-muted-foreground"
                >
                  Orientación
                </label>
                <select
                  id="pdf-orientation"
                  value={pdfOrientation}
                  onChange={(event) =>
                    setPdfOrientation(event.target.value as PdfOrientation)
                  }
                  className="h-8 w-full rounded-lg border border-input bg-card px-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                >
                  <option value="auto">Automática</option>
                  <option value="landscape">Horizontal</option>
                  <option value="portrait">Vertical</option>
                </select>
              </div>
            </div>
          ) : null}
        </div>
      </div>

      <DialogFooter>
        <Button
          type="button"
          variant="outline"
          onClick={onClose}
          disabled={isExporting}
        >
          Cancelar
        </Button>
        <Button type="submit" disabled={isExporting || isLoadingPreview}>
          {isExporting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Exportando...
            </>
          ) : (
            <>
              <Download className="h-4 w-4" />
              Descargar {formatMeta.label}
            </>
          )}
        </Button>
      </DialogFooter>
    </form>
  );
}

export function ExportModal({
  open,
  projectTitle,
  onOpenChange,
}: ExportModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Exportar diagrama</DialogTitle>
          <DialogDescription>
            Genera y descarga tu diagrama localmente en PNG, JPG, JPEG, PDF o
            HTML autocontenido.
          </DialogDescription>
        </DialogHeader>

        {open ? (
          <ExportModalForm
            key={projectTitle}
            projectTitle={projectTitle}
            onClose={() => onOpenChange(false)}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
