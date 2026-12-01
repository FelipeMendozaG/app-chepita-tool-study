"use client";

import * as React from "react";
import { Trash2 } from "lucide-react";
import {
  BMC_ICON_OPTIONS,
  BMC_THEME_PRESETS,
  BMC_ZONE_KEYS,
  STICKY_NOTE_COLORS,
  type BmcDiagramData,
  type BmcFontSize,
  type BmcImageFit,
  type BmcItem,
  type BmcZone,
  type BmcZoneKey,
} from "@/lib/bmc/bmc-types";
import { QUICK_BORDER_PALETTE, QUICK_COLOR_PALETTE } from "@/lib/node-engine/node-types";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface BmcInspectorPanelProps {
  data: BmcDiagramData;
  selectedZoneKey: BmcZoneKey;
  selectedItemId: string | null;
  onUpdateHeader: (patch: Partial<BmcDiagramData["header"]>) => void;
  onUpdateSettings: (
    patch: Partial<
      Pick<BmcDiagramData, "showSubtitles" | "borderStyle" | "themePreset">
    >,
  ) => void;
  onApplyTheme: (presetKey: string) => void;
  onUpdateZone: (
    zoneKey: BmcZoneKey,
    patch: Partial<Omit<BmcZone, "key" | "items">>,
  ) => void;
  onUpdateItem: (
    zoneKey: BmcZoneKey,
    itemId: string,
    patch: Partial<BmcItem>,
  ) => void;
  onMoveItemToZone: (
    fromZone: BmcZoneKey,
    toZone: BmcZoneKey,
    itemId: string,
  ) => void;
  onDeleteItem: (zoneKey: BmcZoneKey, itemId: string) => void;
  onClearSelection: () => void;
}

export function BmcInspectorPanel({
  data,
  selectedZoneKey,
  selectedItemId,
  onUpdateHeader,
  onUpdateSettings,
  onApplyTheme,
  onUpdateZone,
  onUpdateItem,
  onMoveItemToZone,
  onDeleteItem,
  onClearSelection,
}: BmcInspectorPanelProps) {
  const zone = data.zones[selectedZoneKey];
  const selectedItem = selectedItemId
    ? zone.items.find((item) => item.id === selectedItemId) ?? null
    : null;

  // Elemento seleccionado (Nota / Tarjeta / Imagen)
  if (selectedItem) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            {selectedItem.type === "image"
              ? "Propiedades de imagen"
              : selectedItem.type === "card"
                ? "Propiedades de tarjeta"
                : "Propiedades de nota"}
          </p>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={onClearSelection}
              className="text-xs text-primary hover:underline cursor-pointer"
            >
              Ver zona
            </button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Eliminar elemento"
              onClick={() => onDeleteItem(selectedZoneKey, selectedItem.id)}
              className="h-7 w-7 text-destructive hover:text-destructive"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>

        {/* Mover a otra zona (clave en móvil) */}
        <div className="space-y-1.5">
          <label
            htmlFor="bmc-item-zone"
            className="text-xs font-medium text-foreground"
          >
            Mover a zona
          </label>
          <select
            id="bmc-item-zone"
            value={selectedZoneKey}
            onChange={(event) =>
              onMoveItemToZone(
                selectedZoneKey,
                event.target.value as BmcZoneKey,
                selectedItem.id,
              )
            }
            className="h-9 w-full rounded-lg border border-input bg-card px-2.5 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          >
            {BMC_ZONE_KEYS.map((key) => (
              <option key={key} value={key}>
                {data.zones[key].title}
              </option>
            ))}
          </select>
        </div>

        {selectedItem.type === "image" ? (
          <>
            <div className="space-y-1.5">
              <label
                htmlFor="bmc-image-caption"
                className="text-xs font-medium text-foreground"
              >
                Pie de foto (opcional)
              </label>
              <Input
                id="bmc-image-caption"
                value={selectedItem.content}
                placeholder="Descripción de la imagen..."
                onChange={(event) =>
                  onUpdateItem(selectedZoneKey, selectedItem.id, {
                    content: event.target.value,
                  })
                }
              />
            </div>

            <div className="space-y-1.5">
              <span className="text-xs font-medium text-foreground">
                Ajuste de imagen
              </span>
              <div className="grid grid-cols-2 gap-1.5">
                {(
                  [
                    { value: "contain", label: "Contener" },
                    { value: "cover", label: "Cubrir" },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() =>
                      onUpdateItem(selectedZoneKey, selectedItem.id, {
                        imageFit: item.value as BmcImageFit,
                      })
                    }
                    className={cn(
                      "rounded-lg border px-2 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                      (selectedItem.imageFit ?? "contain") === item.value
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-card text-foreground hover:bg-accent",
                    )}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <label className="flex cursor-pointer items-center justify-between gap-2 text-xs">
              <span className="font-medium text-foreground">
                Bordes redondeados
              </span>
              <input
                type="checkbox"
                checked={selectedItem.imageRounded !== false}
                onChange={(event) =>
                  onUpdateItem(selectedZoneKey, selectedItem.id, {
                    imageRounded: event.target.checked,
                  })
                }
                className="h-4 w-4 accent-primary cursor-pointer"
              />
            </label>
          </>
        ) : (
          <>
            {selectedItem.type === "card" ? (
              <div className="space-y-1.5">
                <label
                  htmlFor="bmc-card-title"
                  className="text-xs font-medium text-foreground"
                >
                  Título de tarjeta
                </label>
                <Input
                  id="bmc-card-title"
                  value={selectedItem.title ?? ""}
                  onChange={(event) =>
                    onUpdateItem(selectedZoneKey, selectedItem.id, {
                      title: event.target.value,
                    })
                  }
                />
              </div>
            ) : null}

            <div className="space-y-1.5">
              <label
                htmlFor="bmc-item-content"
                className="text-xs font-medium text-foreground"
              >
                Contenido
              </label>
              <textarea
                id="bmc-item-content"
                rows={3}
                value={selectedItem.content}
                onChange={(event) =>
                  onUpdateItem(selectedZoneKey, selectedItem.id, {
                    content: event.target.value,
                  })
                }
                className="w-full rounded-lg border border-input bg-card px-3 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>

            <div className="space-y-1.5">
              <span className="text-xs font-medium text-foreground">
                Color de fondo
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                {STICKY_NOTE_COLORS.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    aria-label={`Color ${hex}`}
                    onClick={() =>
                      onUpdateItem(selectedZoneKey, selectedItem.id, {
                        bgColor: hex,
                      })
                    }
                    className={cn(
                      "h-6 w-6 rounded-md border cursor-pointer",
                      selectedItem.bgColor.toLowerCase() === hex
                        ? "ring-2 ring-primary ring-offset-1"
                        : "border-slate-300",
                    )}
                    style={{ backgroundColor: hex }}
                  />
                ))}
                <input
                  type="color"
                  aria-label="Color de fondo libre"
                  value={selectedItem.bgColor}
                  onChange={(event) =>
                    onUpdateItem(selectedZoneKey, selectedItem.id, {
                      bgColor: event.target.value,
                    })
                  }
                  className="h-6 w-7 cursor-pointer rounded border border-border bg-card p-0.5"
                />
              </div>
            </div>

            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-foreground">Color de texto</span>
              <input
                type="color"
                aria-label="Color de texto"
                value={selectedItem.textColor}
                onChange={(event) =>
                  onUpdateItem(selectedZoneKey, selectedItem.id, {
                    textColor: event.target.value,
                  })
                }
                className="h-6 w-7 cursor-pointer rounded border border-border bg-card p-0.5"
              />
            </div>

            <div className="space-y-1.5">
              <span className="text-xs font-medium text-foreground">
                Tamaño de fuente
              </span>
              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    { value: "sm", label: "Pequeña" },
                    { value: "base", label: "Normal" },
                    { value: "lg", label: "Grande" },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() =>
                      onUpdateItem(selectedZoneKey, selectedItem.id, {
                        fontSize: item.value as BmcFontSize,
                      })
                    }
                    className={cn(
                      "rounded-lg border px-2 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                      selectedItem.fontSize === item.value
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-card text-foreground hover:bg-accent",
                    )}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Propiedades de la zona activa */}
      <div className="space-y-3">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Zona seleccionada: {zone.title}
        </p>

        <div className="space-y-1.5">
          <label
            htmlFor="bmc-zone-title"
            className="text-xs font-medium text-foreground"
          >
            Título de la zona
          </label>
          <Input
            id="bmc-zone-title"
            value={zone.title}
            onChange={(event) =>
              onUpdateZone(selectedZoneKey, { title: event.target.value })
            }
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="bmc-zone-subtitle"
            className="text-xs font-medium text-foreground"
          >
            Subtítulo guía
          </label>
          <textarea
            id="bmc-zone-subtitle"
            rows={2}
            value={zone.subtitle}
            onChange={(event) =>
              onUpdateZone(selectedZoneKey, { subtitle: event.target.value })
            }
            className="w-full rounded-lg border border-input bg-card px-2.5 py-1.5 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="bmc-zone-icon"
            className="text-xs font-medium text-foreground"
          >
            Ícono de zona
          </label>
          <select
            id="bmc-zone-icon"
            value={zone.iconName ?? ""}
            onChange={(event) =>
              onUpdateZone(selectedZoneKey, { iconName: event.target.value })
            }
            className="h-8 w-full rounded-lg border border-input bg-card px-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          >
            {BMC_ICON_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1.5">
          <span className="text-xs font-medium text-foreground">
            Color de cabecera
          </span>
          <div className="flex flex-wrap items-center gap-1.5">
            {QUICK_COLOR_PALETTE.map((hex) => (
              <button
                key={hex}
                type="button"
                aria-label={`Cabecera ${hex}`}
                onClick={() =>
                  onUpdateZone(selectedZoneKey, { headerColor: hex })
                }
                className={cn(
                  "h-5 w-5 rounded border cursor-pointer",
                  zone.headerColor.toLowerCase() === hex
                    ? "ring-2 ring-primary ring-offset-1"
                    : "border-slate-300",
                )}
                style={{ backgroundColor: hex }}
              />
            ))}
            <input
              type="color"
              aria-label="Color cabecera personalizado"
              value={zone.headerColor}
              onChange={(event) =>
                onUpdateZone(selectedZoneKey, {
                  headerColor: event.target.value,
                })
              }
              className="h-6 w-7 cursor-pointer rounded border border-border bg-card p-0.5"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 text-xs">
          <label className="flex items-center justify-between rounded-lg border border-border px-2 py-1.5">
            <span>Fondo</span>
            <input
              type="color"
              value={zone.bgColor}
              onChange={(event) =>
                onUpdateZone(selectedZoneKey, { bgColor: event.target.value })
              }
              className="h-5 w-6 cursor-pointer rounded border-0 bg-transparent p-0"
            />
          </label>
          <label className="flex items-center justify-between rounded-lg border border-border px-2 py-1.5">
            <span>Borde</span>
            <input
              type="color"
              value={zone.borderColor}
              onChange={(event) =>
                onUpdateZone(selectedZoneKey, {
                  borderColor: event.target.value,
                })
              }
              className="h-5 w-6 cursor-pointer rounded border-0 bg-transparent p-0"
            />
          </label>
        </div>
      </div>

      {/* Configuración global del BMC */}
      <div className="space-y-3 border-t border-border pt-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Configuración global del BMC
        </p>

        <label className="flex cursor-pointer items-center justify-between gap-2 text-xs">
          <span className="font-medium text-foreground">
            Mostrar cabecera del lienzo
          </span>
          <input
            type="checkbox"
            checked={data.header.show}
            onChange={(event) => onUpdateHeader({ show: event.target.checked })}
            className="h-4 w-4 accent-primary cursor-pointer"
          />
        </label>

        <label className="flex cursor-pointer items-center justify-between gap-2 text-xs">
          <span className="font-medium text-foreground">
            Mostrar subtítulos guía
          </span>
          <input
            type="checkbox"
            checked={data.showSubtitles}
            onChange={(event) =>
              onUpdateSettings({ showSubtitles: event.target.checked })
            }
            className="h-4 w-4 accent-primary cursor-pointer"
          />
        </label>

        <div className="space-y-1.5">
          <span className="text-xs font-medium text-foreground">
            Estilo de bordes
          </span>
          <div className="grid grid-cols-2 gap-1.5">
            {(
              [
                { value: "solid", label: "Sólido" },
                { value: "dashed", label: "Punteado" },
              ] as const
            ).map((item) => (
              <button
                key={item.value}
                type="button"
                onClick={() => onUpdateSettings({ borderStyle: item.value })}
                className={cn(
                  "rounded-lg border px-2 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                  data.borderStyle === item.value
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-card text-foreground hover:bg-accent",
                )}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="bmc-theme-preset"
            className="text-xs font-medium text-foreground"
          >
            Paleta de tema
          </label>
          <select
            id="bmc-theme-preset"
            value={data.themePreset}
            onChange={(event) => onApplyTheme(event.target.value)}
            className="h-8 w-full rounded-lg border border-input bg-card px-2 text-xs text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
          >
            {Object.entries(BMC_THEME_PRESETS).map(([key, preset]) => (
              <option key={key} value={key}>
                {preset.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap gap-1.5 pt-1">
          {QUICK_BORDER_PALETTE.map((hex) => (
            <button
              key={hex}
              type="button"
              aria-label={`Color de borde global ${hex}`}
              onClick={() => onUpdateZone(selectedZoneKey, { borderColor: hex })}
              className="h-4 w-4 rounded-full border border-slate-300 cursor-pointer"
              style={{ backgroundColor: hex }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
