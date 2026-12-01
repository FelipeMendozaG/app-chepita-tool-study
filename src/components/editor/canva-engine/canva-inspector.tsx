"use client";

import * as React from "react";
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  ArrowDown,
  ArrowDownToLine,
  ArrowUp,
  ArrowUpToLine,
  Bold,
  Copy,
  Eye,
  EyeOff,
  Italic,
  Layers,
  Lock,
  Sliders,
  Trash2,
  Unlock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCanvaStore } from "@/store/use-canva-store";
import {
  ARTBOARD_PRESETS,
  CANVA_FONT_FAMILIES,
  type ArtboardPresetId,
  type CanvaFontFamilyKey,
  type CanvaImageFit,
} from "@/types/canva";

type InspectorTab = "properties" | "layers";

export function CanvaInspector() {
  const [tab, setTab] = React.useState<InspectorTab>("properties");

  const data = useCanvaStore((s) => s.data);
  const selectedIds = useCanvaStore((s) => s.selectedIds);

  const setArtboardPreset = useCanvaStore((s) => s.setArtboardPreset);
  const updateArtboard = useCanvaStore((s) => s.updateArtboard);
  const updateElement = useCanvaStore((s) => s.updateElement);
  const duplicateElements = useCanvaStore((s) => s.duplicateElements);
  const deleteElements = useCanvaStore((s) => s.deleteElements);
  const clearSelection = useCanvaStore((s) => s.clearSelection);
  const setSelectedIds = useCanvaStore((s) => s.setSelectedIds);
  const toggleSelection = useCanvaStore((s) => s.toggleSelection);

  const bringToFront = useCanvaStore((s) => s.bringToFront);
  const bringForward = useCanvaStore((s) => s.bringForward);
  const sendBackward = useCanvaStore((s) => s.sendBackward);
  const sendToBack = useCanvaStore((s) => s.sendToBack);

  const singleElement = React.useMemo(() => {
    if (selectedIds.length !== 1) return null;
    return data.elements.find((el) => el.id === selectedIds[0]) ?? null;
  }, [data.elements, selectedIds]);

  const layersReversed = React.useMemo(() => {
    return [...data.elements].reverse();
  }, [data.elements]);

  return (
    <div className="flex flex-col gap-3">
      {/* Pestañas Propiedades / Capas */}
      <div className="grid grid-cols-2 gap-1 rounded-lg bg-muted p-1">
        <button
          type="button"
          onClick={() => setTab("properties")}
          className={`flex items-center justify-center gap-1.5 rounded-md px-2 py-1.5 text-xs font-medium transition ${
            tab === "properties"
              ? "bg-background text-foreground shadow-xs"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          <Sliders className="h-3.5 w-3.5" />
          Propiedades
        </button>
        <button
          type="button"
          onClick={() => setTab("layers")}
          className={`flex items-center justify-center gap-1.5 rounded-md px-2 py-1.5 text-xs font-medium transition ${
            tab === "layers"
              ? "bg-background text-foreground shadow-xs"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          <Layers className="h-3.5 w-3.5" />
          Capas ({data.elements.length})
        </button>
      </div>

      {tab === "properties" ? (
        <>
          {/* Sin selección -> Configuración del lienzo */}
          {selectedIds.length === 0 ? (
            <div className="space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Mesa de trabajo (Artboard)
              </h3>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-foreground">
                  Preajuste de tamaño
                </label>
                <select
                  value={data.artboard.presetId}
                  onChange={(e) =>
                    setArtboardPreset(e.target.value as ArtboardPresetId)
                  }
                  className="h-9 w-full rounded-md border border-input bg-background px-2.5 text-xs text-foreground"
                >
                  {ARTBOARD_PRESETS.map((preset) => (
                    <option key={preset.id} value={preset.id}>
                      {preset.label}
                      {preset.id !== "custom"
                        ? ` (${preset.width}×${preset.height})`
                        : ""}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-muted-foreground">
                    Ancho (px)
                  </label>
                  <Input
                    type="number"
                    min={100}
                    max={4000}
                    value={data.artboard.width}
                    onChange={(e) =>
                      updateArtboard({ width: Number(e.target.value) })
                    }
                    className="h-8 text-xs"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-muted-foreground">
                    Alto (px)
                  </label>
                  <Input
                    type="number"
                    min={100}
                    max={4000}
                    value={data.artboard.height}
                    onChange={(e) =>
                      updateArtboard({ height: Number(e.target.value) })
                    }
                    className="h-8 text-xs"
                  />
                </div>
              </div>

              <div className="space-y-2 border-t border-border pt-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-medium text-foreground">
                    Fondo transparente (PNG)
                  </label>
                  <input
                    type="checkbox"
                    checked={data.artboard.transparentBackground}
                    onChange={(e) =>
                      updateArtboard({
                        transparentBackground: e.target.checked,
                      })
                    }
                    className="h-4 w-4 accent-primary"
                  />
                </div>

                {!data.artboard.transparentBackground ? (
                  <div className="flex items-center justify-between gap-2">
                    <label className="text-xs font-medium text-muted-foreground">
                      Color de fondo
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={data.artboard.backgroundColor}
                        onChange={(e) =>
                          updateArtboard({ backgroundColor: e.target.value })
                        }
                        className="h-7 w-9 cursor-pointer rounded border border-input bg-transparent p-0.5"
                      />
                      <span className="font-mono text-[11px] text-muted-foreground">
                        {data.artboard.backgroundColor}
                      </span>
                    </div>
                  </div>
                ) : null}
              </div>
            </div>
          ) : null}

          {/* Selección múltiple -> Acciones en lote */}
          {selectedIds.length > 1 ? (
            <div className="space-y-3">
              <div className="rounded-lg border border-border bg-muted/40 p-3">
                <div className="text-xs font-semibold text-foreground">
                  {selectedIds.length} elementos seleccionados
                </div>
                <p className="mt-1 text-[11px] text-muted-foreground">
                  Arrastra en el lienzo o usa las flechas del teclado para
                  moverlos juntos.
                </p>
              </div>
              <div className="flex flex-col gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => duplicateElements(selectedIds)}
                  className="justify-start gap-2"
                >
                  <Copy className="h-3.5 w-3.5" />
                  Duplicar selección
                </Button>
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  onClick={() => deleteElements(selectedIds)}
                  className="justify-start gap-2"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Eliminar selección
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={clearSelection}
                >
                  Deseleccionar todo
                </Button>
              </div>
            </div>
          ) : null}

          {/* Elemento único seleccionado */}
          {singleElement ? (
            <div className="space-y-4">
              {/* Cabecera y acciones rápidas */}
              <div className="flex items-center justify-between gap-2 border-b border-border pb-2">
                <span className="truncate text-xs font-semibold text-foreground">
                  {singleElement.name}
                </span>
                <div className="flex items-center gap-1">
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    className="h-7 w-7"
                    title={
                      singleElement.locked
                        ? "Desbloquear elemento"
                        : "Bloquear elemento"
                    }
                    onClick={() =>
                      updateElement(singleElement.id, {
                        locked: !singleElement.locked,
                      })
                    }
                  >
                    {singleElement.locked ? (
                      <Lock className="h-3.5 w-3.5 text-amber-600" />
                    ) : (
                      <Unlock className="h-3.5 w-3.5" />
                    )}
                  </Button>
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    className="h-7 w-7"
                    title="Duplicar (Ctrl+D)"
                    onClick={() => duplicateElements([singleElement.id])}
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    className="h-7 w-7 text-destructive hover:text-destructive"
                    title="Eliminar (Supr)"
                    disabled={singleElement.locked}
                    onClick={() => deleteElements([singleElement.id])}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>

              {/* Transformación y opacidad */}
              <div className="space-y-2">
                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="text-[11px] text-muted-foreground">
                      X
                    </label>
                    <Input
                      type="number"
                      value={singleElement.x}
                      disabled={singleElement.locked}
                      onChange={(e) =>
                        updateElement(singleElement.id, {
                          x: Number(e.target.value),
                        })
                      }
                      className="h-7 text-xs"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] text-muted-foreground">
                      Y
                    </label>
                    <Input
                      type="number"
                      value={singleElement.y}
                      disabled={singleElement.locked}
                      onChange={(e) =>
                        updateElement(singleElement.id, {
                          y: Number(e.target.value),
                        })
                      }
                      className="h-7 text-xs"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] text-muted-foreground">
                      Ancho
                    </label>
                    <Input
                      type="number"
                      min={12}
                      value={singleElement.width}
                      disabled={singleElement.locked}
                      onChange={(e) =>
                        updateElement(singleElement.id, {
                          width: Number(e.target.value),
                        })
                      }
                      className="h-7 text-xs"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] text-muted-foreground">
                      Alto
                    </label>
                    <Input
                      type="number"
                      min={12}
                      value={singleElement.height}
                      disabled={singleElement.locked}
                      onChange={(e) =>
                        updateElement(singleElement.id, {
                          height: Number(e.target.value),
                        })
                      }
                      className="h-7 text-xs"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="space-y-1">
                    <label className="text-[11px] text-muted-foreground">
                      Rotación (°)
                    </label>
                    <Input
                      type="number"
                      min={-360}
                      max={360}
                      value={singleElement.rotation}
                      disabled={singleElement.locked}
                      onChange={(e) =>
                        updateElement(singleElement.id, {
                          rotation: Number(e.target.value),
                        })
                      }
                      className="h-7 text-xs"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] text-muted-foreground">
                      Opacidad ({Math.round(singleElement.opacity * 100)}%)
                    </label>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={Math.round(singleElement.opacity * 100)}
                      onChange={(e) =>
                        updateElement(singleElement.id, {
                          opacity: Number(e.target.value) / 100,
                        })
                      }
                      className="mt-2 w-full accent-primary"
                    />
                  </div>
                </div>
              </div>

              {/* Orden de capas */}
              <div className="space-y-1.5 border-t border-border pt-2">
                <label className="text-[11px] font-medium text-muted-foreground">
                  Orden de capa
                </label>
                <div className="grid grid-cols-4 gap-1">
                  <Button
                    type="button"
                    size="icon"
                    variant="outline"
                    className="h-7 w-full"
                    title="Traer al frente"
                    onClick={() => bringToFront(singleElement.id)}
                  >
                    <ArrowUpToLine className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    type="button"
                    size="icon"
                    variant="outline"
                    className="h-7 w-full"
                    title="Subir una capa"
                    onClick={() => bringForward(singleElement.id)}
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    type="button"
                    size="icon"
                    variant="outline"
                    className="h-7 w-full"
                    title="Bajar una capa"
                    onClick={() => sendBackward(singleElement.id)}
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    type="button"
                    size="icon"
                    variant="outline"
                    className="h-7 w-full"
                    title="Enviar al fondo"
                    onClick={() => sendToBack(singleElement.id)}
                  >
                    <ArrowDownToLine className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </div>

              {/* Propiedades específicas de Texto */}
              {singleElement.type === "text" ? (
                <div className="space-y-2.5 border-t border-border pt-3">
                  <label className="text-xs font-semibold text-foreground">
                    Texto y tipografía
                  </label>
                  <textarea
                    rows={3}
                    value={singleElement.text}
                    disabled={singleElement.locked}
                    onChange={(e) =>
                      updateElement(singleElement.id, { text: e.target.value })
                    }
                    className="w-full rounded-md border border-input bg-background p-2 text-xs text-foreground"
                  />

                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <label className="text-[11px] text-muted-foreground">
                        Fuente
                      </label>
                      <select
                        value={singleElement.fontFamily}
                        onChange={(e) =>
                          updateElement(singleElement.id, {
                            fontFamily: e.target.value as CanvaFontFamilyKey,
                          })
                        }
                        className="h-8 w-full rounded-md border border-input bg-background px-2 text-xs"
                      >
                        {Object.values(CANVA_FONT_FAMILIES).map((font) => (
                          <option key={font.key} value={font.key}>
                            {font.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="text-[11px] text-muted-foreground">
                        Tamaño (px)
                      </label>
                      <Input
                        type="number"
                        min={8}
                        max={240}
                        value={singleElement.fontSize}
                        onChange={(e) =>
                          updateElement(singleElement.id, {
                            fontSize: Math.max(
                              8,
                              Math.min(240, Number(e.target.value) || 16),
                            ),
                          })
                        }
                        className="h-8 text-xs"
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1">
                      <Button
                        type="button"
                        size="icon"
                        variant={
                          singleElement.fontWeight === "bold"
                            ? "default"
                            : "outline"
                        }
                        className="h-7 w-7"
                        title="Negrita"
                        onClick={() =>
                          updateElement(singleElement.id, {
                            fontWeight:
                              singleElement.fontWeight === "bold"
                                ? "normal"
                                : "bold",
                          })
                        }
                      >
                        <Bold className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        type="button"
                        size="icon"
                        variant={
                          singleElement.fontStyle === "italic"
                            ? "default"
                            : "outline"
                        }
                        className="h-7 w-7"
                        title="Cursiva"
                        onClick={() =>
                          updateElement(singleElement.id, {
                            fontStyle:
                              singleElement.fontStyle === "italic"
                                ? "normal"
                                : "italic",
                          })
                        }
                      >
                        <Italic className="h-3.5 w-3.5" />
                      </Button>
                    </div>

                    <div className="flex items-center gap-1">
                      <Button
                        type="button"
                        size="icon"
                        variant={
                          singleElement.align === "left" ? "default" : "outline"
                        }
                        className="h-7 w-7"
                        onClick={() =>
                          updateElement(singleElement.id, { align: "left" })
                        }
                      >
                        <AlignLeft className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        type="button"
                        size="icon"
                        variant={
                          singleElement.align === "center"
                            ? "default"
                            : "outline"
                        }
                        className="h-7 w-7"
                        onClick={() =>
                          updateElement(singleElement.id, { align: "center" })
                        }
                      >
                        <AlignCenter className="h-3.5 w-3.5" />
                      </Button>
                      <Button
                        type="button"
                        size="icon"
                        variant={
                          singleElement.align === "right"
                            ? "default"
                            : "outline"
                        }
                        className="h-7 w-7"
                        onClick={() =>
                          updateElement(singleElement.id, { align: "right" })
                        }
                      >
                        <AlignRight className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <label className="text-xs text-muted-foreground">
                      Color de texto
                    </label>
                    <input
                      type="color"
                      value={singleElement.fill}
                      onChange={(e) =>
                        updateElement(singleElement.id, {
                          fill: e.target.value,
                        })
                      }
                      className="h-7 w-9 cursor-pointer rounded border border-input bg-transparent p-0.5"
                    />
                  </div>
                </div>
              ) : null}

              {/* Propiedades específicas de Formas */}
              {singleElement.type === "shape" ? (
                <div className="space-y-2.5 border-t border-border pt-3">
                  <label className="text-xs font-semibold text-foreground">
                    Apariencia de forma
                  </label>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">
                      Relleno
                    </span>
                    <input
                      type="color"
                      value={
                        singleElement.fill === "transparent"
                          ? "#ffffff"
                          : singleElement.fill
                      }
                      onChange={(e) =>
                        updateElement(singleElement.id, {
                          fill: e.target.value,
                        })
                      }
                      className="h-7 w-9 cursor-pointer rounded border border-input bg-transparent p-0.5"
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">Borde</span>
                    <input
                      type="color"
                      value={
                        singleElement.stroke === "transparent"
                          ? "#0f172a"
                          : singleElement.stroke
                      }
                      onChange={(e) =>
                        updateElement(singleElement.id, {
                          stroke: e.target.value,
                        })
                      }
                      className="h-7 w-9 cursor-pointer rounded border border-input bg-transparent p-0.5"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <label className="text-[11px] text-muted-foreground">
                        Grosor borde
                      </label>
                      <Input
                        type="number"
                        min={0}
                        max={32}
                        value={singleElement.strokeWidth}
                        onChange={(e) =>
                          updateElement(singleElement.id, {
                            strokeWidth: Math.max(
                              0,
                              Math.min(32, Number(e.target.value) || 0),
                            ),
                          })
                        }
                        className="h-7 text-xs"
                      />
                    </div>
                    {singleElement.shapeKind === "rect" ||
                    singleElement.shapeKind === "rounded-rect" ? (
                      <div className="space-y-1">
                        <label className="text-[11px] text-muted-foreground">
                          Radio esquina
                        </label>
                        <Input
                          type="number"
                          min={0}
                          max={200}
                          value={singleElement.cornerRadius}
                          onChange={(e) =>
                            updateElement(singleElement.id, {
                              cornerRadius: Math.max(
                                0,
                                Math.min(200, Number(e.target.value) || 0),
                              ),
                            })
                          }
                          className="h-7 text-xs"
                        />
                      </div>
                    ) : null}
                  </div>
                </div>
              ) : null}

              {/* Propiedades específicas de Línea / Flecha */}
              {singleElement.type === "line" ? (
                <div className="space-y-2.5 border-t border-border pt-3">
                  <label className="text-xs font-semibold text-foreground">
                    Trazo
                  </label>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">Color</span>
                    <input
                      type="color"
                      value={singleElement.stroke}
                      onChange={(e) =>
                        updateElement(singleElement.id, {
                          stroke: e.target.value,
                        })
                      }
                      className="h-7 w-9 cursor-pointer rounded border border-input bg-transparent p-0.5"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[11px] text-muted-foreground">
                      Grosor ({singleElement.strokeWidth} px)
                    </label>
                    <input
                      type="range"
                      min={1}
                      max={24}
                      value={singleElement.strokeWidth}
                      onChange={(e) =>
                        updateElement(singleElement.id, {
                          strokeWidth: Number(e.target.value),
                        })
                      }
                      className="w-full accent-primary"
                    />
                  </div>
                </div>
              ) : null}

              {/* Propiedades específicas de Imagen */}
              {singleElement.type === "image" ? (
                <div className="space-y-2.5 border-t border-border pt-3">
                  <label className="text-xs font-semibold text-foreground">
                    Imagen y marco
                  </label>
                  <div className="space-y-1">
                    <label className="text-[11px] text-muted-foreground">
                      Ajuste de proporción
                    </label>
                    <select
                      value={singleElement.imageFit}
                      onChange={(e) =>
                        updateElement(singleElement.id, {
                          imageFit: e.target.value as CanvaImageFit,
                        })
                      }
                      className="h-8 w-full rounded-md border border-input bg-background px-2 text-xs"
                    >
                      <option value="contain">Contener (sin recortar)</option>
                      <option value="cover">Cubrir (llenar marco)</option>
                      <option value="fill">Estirar al tamaño</option>
                    </select>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <label className="text-[11px] text-muted-foreground">
                        Bordes redond.
                      </label>
                      <Input
                        type="number"
                        min={0}
                        max={200}
                        value={singleElement.cornerRadius}
                        onChange={(e) =>
                          updateElement(singleElement.id, {
                            cornerRadius: Math.max(
                              0,
                              Math.min(200, Number(e.target.value) || 0),
                            ),
                          })
                        }
                        className="h-7 text-xs"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[11px] text-muted-foreground">
                        Grosor marco
                      </label>
                      <Input
                        type="number"
                        min={0}
                        max={32}
                        value={singleElement.strokeWidth}
                        onChange={(e) =>
                          updateElement(singleElement.id, {
                            strokeWidth: Math.max(
                              0,
                              Math.min(32, Number(e.target.value) || 0),
                            ),
                          })
                        }
                        className="h-7 text-xs"
                      />
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">
                      Color de marco
                    </span>
                    <input
                      type="color"
                      value={
                        singleElement.stroke === "transparent"
                          ? "#0f172a"
                          : singleElement.stroke
                      }
                      onChange={(e) =>
                        updateElement(singleElement.id, {
                          stroke: e.target.value,
                        })
                      }
                      className="h-7 w-9 cursor-pointer rounded border border-input bg-transparent p-0.5"
                    />
                  </div>
                </div>
              ) : null}
            </div>
          ) : null}
        </>
      ) : (
        /* Pestaña Capas */
        <div className="space-y-2">
          {layersReversed.length === 0 ? (
            <div className="rounded-lg border border-dashed border-border p-4 text-center text-xs text-muted-foreground">
              No hay elementos en el lienzo todavía.
            </div>
          ) : (
            <div className="flex flex-col gap-1">
              {layersReversed.map((el) => {
                const isSelected = selectedIds.includes(el.id);
                return (
                  <div
                    key={el.id}
                    onClick={(e) => {
                      if (e.shiftKey) {
                        toggleSelection(el.id);
                      } else {
                        setSelectedIds([el.id]);
                      }
                    }}
                    className={`flex cursor-pointer items-center justify-between gap-1.5 rounded-md border px-2 py-1.5 text-xs transition ${
                      isSelected
                        ? "border-primary bg-primary/10 text-foreground"
                        : "border-border bg-background text-muted-foreground hover:bg-muted/50"
                    }`}
                  >
                    <span className="min-w-0 flex-1 truncate font-medium">
                      {el.name}
                    </span>
                    <div
                      className="flex items-center gap-0.5"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        onClick={() => bringForward(el.id)}
                        title="Subir una capa"
                        className="rounded p-1 hover:bg-muted"
                      >
                        <ArrowUp className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => sendBackward(el.id)}
                        title="Bajar una capa"
                        className="rounded p-1 hover:bg-muted"
                      >
                        <ArrowDown className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateElement(el.id, { visible: !el.visible })
                        }
                        title={el.visible ? "Ocultar" : "Mostrar"}
                        className="rounded p-1 hover:bg-muted"
                      >
                        {el.visible ? (
                          <Eye className="h-3 w-3" />
                        ) : (
                          <EyeOff className="h-3 w-3 text-muted-foreground/60" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateElement(el.id, { locked: !el.locked })
                        }
                        title={el.locked ? "Desbloquear" : "Bloquear"}
                        className="rounded p-1 hover:bg-muted"
                      >
                        {el.locked ? (
                          <Lock className="h-3 w-3 text-amber-600" />
                        ) : (
                          <Unlock className="h-3 w-3" />
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
