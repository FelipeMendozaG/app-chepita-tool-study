"use client";

import * as React from "react";
import {
  Circle,
  CopyPlus,
  ImagePlus,
  LayoutTemplate,
  Minus,
  MoveRight,
  RectangleHorizontal,
  Square,
  Star,
  Trash2,
  Triangle,
  Type,
} from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { showToast } from "@/components/ui/toast";
import type { CanvaPaletteDragPayload } from "@/components/editor/canva-engine/canva-stage-canvas";
import { assetService } from "@/lib/db/asset-service";
import type { AssetRecord } from "@/lib/db/dexie-db";
import { CANVA_TEMPLATES, type CanvaTemplateMeta } from "@/lib/templates/canva-templates";
import { useCanvaStore } from "@/store/use-canva-store";
import {
  createCanvaImageElement,
  createCanvaLineElement,
  createCanvaShapeElement,
  createCanvaTextElement,
  type CanvaLineKind,
  type CanvaShapeKind,
  type CanvaTextPresetKind,
} from "@/types/canva";

interface CanvaPaletteProps {
  projectId: string;
}

type PaletteTab = "elements" | "images" | "templates";

function setDragPayload(
  e: React.DragEvent,
  payload: CanvaPaletteDragPayload,
) {
  e.dataTransfer.setData(
    "application/x-chepita-canva-item",
    JSON.stringify(payload),
  );
  e.dataTransfer.effectAllowed = "copy";
}

function AssetThumbnail({
  asset,
  onInsert,
  onDelete,
}: {
  asset: AssetRecord;
  onInsert: (asset: AssetRecord, size?: { width: number; height: number }) => void;
  onDelete: (assetId: string) => void;
}) {
  const thumbUrl = React.useMemo(
    () => URL.createObjectURL(asset.blob),
    [asset.blob],
  );
  const sizeRef = React.useRef<{ width: number; height: number } | undefined>(
    undefined,
  );

  React.useEffect(() => {
    return () => {
      URL.revokeObjectURL(thumbUrl);
    };
  }, [thumbUrl]);

  return (
    <div
      draggable
      onDragStart={(e) =>
        setDragPayload(e, {
          kind: "image",
          assetId: asset.id,
          assetName: asset.name,
        })
      }
      className="group relative overflow-hidden rounded-lg border border-border bg-background transition hover:border-primary"
    >
      <button
        type="button"
        onClick={() => onInsert(asset, sizeRef.current)}
        className="block w-full text-left"
        title={`Insertar ${asset.name}`}
      >
        <div className="flex h-20 w-full items-center justify-center bg-muted/40 p-1">
          {thumbUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={thumbUrl}
              alt={asset.name}
              className="max-h-full max-w-full object-contain"
              onLoad={(e) => {
                sizeRef.current = {
                  width: e.currentTarget.naturalWidth,
                  height: e.currentTarget.naturalHeight,
                };
              }}
            />
          ) : null}
        </div>
        <div className="truncate px-2 py-1 text-[11px] font-medium text-muted-foreground">
          {asset.name}
        </div>
      </button>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onDelete(asset.id);
        }}
        title="Eliminar imagen del proyecto"
        className="absolute right-1 top-1 rounded bg-background/90 p-1 text-muted-foreground opacity-0 shadow-sm transition hover:text-destructive group-hover:opacity-100"
      >
        <Trash2 className="h-3 w-3" />
      </button>
    </div>
  );
}

export function CanvaPalette({ projectId }: CanvaPaletteProps) {
  const [tab, setTab] = React.useState<PaletteTab>("elements");
  const [assets, setAssets] = React.useState<AssetRecord[]>([]);
  const [isUploading, setIsUploading] = React.useState(false);
  const [pendingTemplate, setPendingTemplate] =
    React.useState<CanvaTemplateMeta | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);

  const artboard = useCanvaStore((s) => s.data.artboard);
  const elementsCount = useCanvaStore((s) => s.data.elements.length);
  const addElement = useCanvaStore((s) => s.addElement);
  const applyTemplateData = useCanvaStore((s) => s.applyTemplateData);

  React.useEffect(() => {
    let active = true;
    assetService
      .listProjectAssets(projectId)
      .then((list) => {
        if (active) setAssets(list);
      })
      .catch(() => {
        // Ignorar fallo silencioso en carga inicial
      });
    return () => {
      active = false;
    };
  }, [projectId]);

  const handleInsertText = (kind: CanvaTextPresetKind) => {
    addElement(createCanvaTextElement(kind, artboard));
  };

  const handleInsertShape = (shapeKind: CanvaShapeKind) => {
    addElement(createCanvaShapeElement(shapeKind, artboard));
  };

  const handleInsertLine = (lineKind: CanvaLineKind) => {
    addElement(createCanvaLineElement(lineKind, artboard));
  };

  const handleInsertAsset = (
    asset: AssetRecord,
    naturalSize?: { width: number; height: number },
  ) => {
    addElement(
      createCanvaImageElement(asset.id, asset.name, artboard, naturalSize),
    );
  };

  const handleUploadChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setIsUploading(true);
    try {
      const record = await assetService.saveAsset(projectId, file);
      setAssets((prev) => [record, ...prev]);
      addElement(createCanvaImageElement(record.id, record.name, artboard));
      showToast({
        kind: "success",
        title: "Imagen añadida al lienzo y guardada en la galería.",
      });
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : "No se pudo subir la imagen seleccionada.";
      showToast({ kind: "error", title: msg });
    } finally {
      setIsUploading(false);
    }
  };

  const handleDeleteAsset = async (assetId: string) => {
    try {
      await assetService.deleteAsset(assetId);
      setAssets((prev) => prev.filter((item) => item.id !== assetId));
      showToast({
        kind: "success",
        title: "Imagen eliminada de la galería del proyecto.",
      });
    } catch {
      showToast({ kind: "error", title: "No se pudo eliminar la imagen." });
    }
  };

  const handleSelectTemplate = (tpl: CanvaTemplateMeta) => {
    if (elementsCount > 0) {
      setPendingTemplate(tpl);
      return;
    }
    applyTemplateData(tpl.build());
    showToast({
      kind: "success",
      title: `Plantilla "${tpl.name}" aplicada.`,
    });
  };

  const shapeItems: {
    kind: CanvaShapeKind;
    label: string;
    icon: React.ReactNode;
  }[] = [
    {
      kind: "rect",
      label: "Rectángulo",
      icon: <Square className="h-4 w-4" />,
    },
    {
      kind: "rounded-rect",
      label: "Redondeado",
      icon: <RectangleHorizontal className="h-4 w-4" />,
    },
    {
      kind: "circle",
      label: "Círculo",
      icon: <Circle className="h-4 w-4" />,
    },
    {
      kind: "triangle",
      label: "Triángulo",
      icon: <Triangle className="h-4 w-4" />,
    },
    {
      kind: "star",
      label: "Estrella",
      icon: <Star className="h-4 w-4" />,
    },
  ];

  return (
    <div className="flex flex-col gap-3">
      {/* Pestañas */}
      <div className="grid grid-cols-3 gap-1 rounded-lg bg-muted p-1">
        <button
          type="button"
          onClick={() => setTab("elements")}
          className={`rounded-md px-2 py-1.5 text-xs font-medium transition ${
            tab === "elements"
              ? "bg-background text-foreground shadow-xs"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          Elementos
        </button>
        <button
          type="button"
          onClick={() => setTab("images")}
          className={`rounded-md px-2 py-1.5 text-xs font-medium transition ${
            tab === "images"
              ? "bg-background text-foreground shadow-xs"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          Imágenes
        </button>
        <button
          type="button"
          onClick={() => setTab("templates")}
          className={`rounded-md px-2 py-1.5 text-xs font-medium transition ${
            tab === "templates"
              ? "bg-background text-foreground shadow-xs"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          Plantillas
        </button>
      </div>

      {tab === "elements" ? (
        <div className="space-y-4">
          {/* Textos */}
          <div className="space-y-2">
            <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              <Type className="h-3.5 w-3.5" />
              Textos
            </h3>
            <div className="flex flex-col gap-1.5">
              <Button
                type="button"
                variant="outline"
                draggable
                onDragStart={(e) =>
                  setDragPayload(e, { kind: "text", textPreset: "title" })
                }
                onClick={() => handleInsertText("title")}
                className="h-auto justify-start py-2 text-left text-base font-bold"
              >
                Agregar título grande
              </Button>
              <Button
                type="button"
                variant="outline"
                draggable
                onDragStart={(e) =>
                  setDragPayload(e, { kind: "text", textPreset: "subtitle" })
                }
                onClick={() => handleInsertText("subtitle")}
                className="h-auto justify-start py-2 text-left text-sm font-semibold"
              >
                Agregar subtítulo
              </Button>
              <Button
                type="button"
                variant="outline"
                draggable
                onDragStart={(e) =>
                  setDragPayload(e, { kind: "text", textPreset: "body" })
                }
                onClick={() => handleInsertText("body")}
                className="h-auto justify-start py-2 text-left text-xs font-normal"
              >
                Agregar cuerpo de texto
              </Button>
            </div>
          </div>

          {/* Formas y líneas */}
          <div className="space-y-2">
            <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              <CopyPlus className="h-3.5 w-3.5" />
              Formas y trazos
            </h3>
            <div className="grid grid-cols-2 gap-1.5">
              {shapeItems.map((item) => (
                <Button
                  key={item.kind}
                  type="button"
                  variant="outline"
                  draggable
                  onDragStart={(e) =>
                    setDragPayload(e, {
                      kind: "shape",
                      shapeKind: item.kind,
                    })
                  }
                  onClick={() => handleInsertShape(item.kind)}
                  className="h-auto flex-col gap-1 py-2.5 text-xs"
                >
                  {item.icon}
                  <span>{item.label}</span>
                </Button>
              ))}
              <Button
                type="button"
                variant="outline"
                draggable
                onDragStart={(e) =>
                  setDragPayload(e, { kind: "line", lineKind: "line" })
                }
                onClick={() => handleInsertLine("line")}
                className="h-auto flex-col gap-1 py-2.5 text-xs"
              >
                <Minus className="h-4 w-4" />
                <span>Línea</span>
              </Button>
              <Button
                type="button"
                variant="outline"
                draggable
                onDragStart={(e) =>
                  setDragPayload(e, { kind: "line", lineKind: "arrow" })
                }
                onClick={() => handleInsertLine("arrow")}
                className="h-auto flex-col gap-1 py-2.5 text-xs"
              >
                <MoveRight className="h-4 w-4" />
                <span>Flecha</span>
              </Button>
            </div>
            <p className="text-[11px] text-muted-foreground">
              Haz clic o arrastra cualquier elemento hacia la mesa de trabajo.
            </p>
          </div>
        </div>
      ) : null}

      {tab === "images" ? (
        <div className="space-y-3">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            className="hidden"
            onChange={handleUploadChange}
          />
          <Button
            type="button"
            variant="default"
            disabled={isUploading}
            onClick={() => fileInputRef.current?.click()}
            className="w-full gap-2"
          >
            <ImagePlus className="h-4 w-4" />
            {isUploading ? "Subiendo imagen..." : "Subir imagen"}
          </Button>
          <p className="text-[11px] text-muted-foreground">
            PNG, JPG, JPEG, WEBP o GIF (máx. 10 MB). Se guardan localmente en
            este proyecto.
          </p>

          <div className="space-y-2">
            <h4 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Galería del proyecto ({assets.length})
            </h4>
            {assets.length === 0 ? (
              <div className="rounded-lg border border-dashed border-border p-4 text-center text-xs text-muted-foreground">
                Aún no has subido imágenes a este proyecto.
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                {assets.map((asset) => (
                  <AssetThumbnail
                    key={asset.id}
                    asset={asset}
                    onInsert={handleInsertAsset}
                    onDelete={handleDeleteAsset}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      ) : null}

      {tab === "templates" ? (
        <div className="space-y-2">
          <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            <LayoutTemplate className="h-3.5 w-3.5" />
            Plantillas rápidas
          </h3>
          <div className="flex flex-col gap-2">
            {CANVA_TEMPLATES.map((tpl) => (
              <button
                key={tpl.id}
                type="button"
                onClick={() => handleSelectTemplate(tpl)}
                className="rounded-lg border border-border bg-background p-3 text-left transition hover:border-primary hover:bg-muted/40"
              >
                <div className="text-xs font-semibold text-foreground">
                  {tpl.name}
                </div>
                <div className="mt-0.5 text-[11px] text-muted-foreground">
                  {tpl.description}
                </div>
              </button>
            ))}
          </div>
        </div>
      ) : null}

      <AlertDialog
        open={Boolean(pendingTemplate)}
        onOpenChange={(open) => {
          if (!open) setPendingTemplate(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Reemplazar el diseño actual?</AlertDialogTitle>
            <AlertDialogDescription>
              Ya tienes {elementsCount} elemento(s) en la mesa de trabajo. Al
              aplicar la plantilla &ldquo;{pendingTemplate?.name}&rdquo; se
              reemplazará el contenido actual (puedes revertirlo con Deshacer).
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (!pendingTemplate) return;
                applyTemplateData(pendingTemplate.build());
                showToast({
                  kind: "success",
                  title: `Plantilla "${pendingTemplate.name}" aplicada.`,
                });
                setPendingTemplate(null);
              }}
            >
              Aplicar plantilla
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
