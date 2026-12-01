"use client";

import * as React from "react";
import {
  CreditCard,
  ImagePlus,
  LayoutTemplate,
  Plus,
  StickyNote,
  Trash2,
} from "lucide-react";
import {
  BMC_ZONE_DEFAULTS,
  type BmcZoneKey,
} from "@/lib/bmc/bmc-types";
import type { AssetRecord } from "@/lib/db/dexie-db";
import { Button } from "@/components/ui/button";

interface BmcPalettePanelProps {
  activeZoneKey: BmcZoneKey;
  assets: AssetRecord[];
  onAddNote: () => void;
  onAddCard: () => void;
  onUploadImage: (file: File) => Promise<void>;
  onInsertAsset: (asset: AssetRecord) => void;
  onDeleteAsset: (asset: AssetRecord) => void;
  onApplyEmptyTemplate: () => void;
  onApplyExampleTemplate: () => void;
}

function AssetThumbnail({ asset }: { asset: AssetRecord }) {
  const url = React.useMemo(() => URL.createObjectURL(asset.blob), [asset.blob]);

  React.useEffect(() => {
    return () => {
      URL.revokeObjectURL(url);
    };
  }, [url]);

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={url}
      alt={asset.name}
      className="h-12 w-12 shrink-0 rounded-md border border-border object-cover"
    />
  );
}

export function BmcPalettePanel({
  activeZoneKey,
  assets,
  onAddNote,
  onAddCard,
  onUploadImage,
  onInsertAsset,
  onDeleteAsset,
  onApplyEmptyTemplate,
  onApplyExampleTemplate,
}: BmcPalettePanelProps) {
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);
  const [isUploading, setIsUploading] = React.useState(false);

  const activeZoneTitle = BMC_ZONE_DEFAULTS[activeZoneKey].title;

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    try {
      setIsUploading(true);
      await onUploadImage(file);
    } finally {
      setIsUploading(false);
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Agregar a zona activa
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          Destino:{" "}
          <span className="font-semibold text-foreground">{activeZoneTitle}</span>
        </p>

        <div className="mt-2.5 space-y-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onAddNote}
            className="w-full justify-start gap-2"
          >
            <StickyNote className="h-4 w-4 text-amber-600" />
            Nota adhesiva
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onAddCard}
            className="w-full justify-start gap-2"
          >
            <CreditCard className="h-4 w-4 text-blue-600" />
            Tarjeta destacada
          </Button>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            className="hidden"
            onChange={handleFileChange}
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isUploading}
            onClick={() => fileInputRef.current?.click()}
            className="w-full justify-start gap-2"
          >
            <ImagePlus className="h-4 w-4 text-emerald-600" />
            {isUploading ? "Subiendo imagen..." : "Subir imagen local"}
          </Button>
        </div>
      </div>

      {/* Biblioteca de imágenes del proyecto */}
      <div className="space-y-2 border-t border-border pt-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Biblioteca de imágenes ({assets.length})
        </p>
        {assets.length === 0 ? (
          <p className="text-xs text-muted-foreground">
            Las imágenes que subas se guardan en este navegador para
            reutilizarlas en cualquier bloque.
          </p>
        ) : (
          <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
            {assets.map((asset) => (
              <div
                key={asset.id}
                className="flex items-center gap-2 rounded-lg border border-border bg-background p-1.5"
              >
                <AssetThumbnail asset={asset} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-medium text-foreground">
                    {asset.name}
                  </p>
                  <div className="mt-1 flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onInsertAsset(asset)}
                      className="inline-flex items-center gap-1 rounded bg-primary/10 px-1.5 py-0.5 text-[11px] font-medium text-primary hover:bg-primary/20 cursor-pointer"
                    >
                      <Plus className="h-3 w-3" />
                      Insertar
                    </button>
                    <button
                      type="button"
                      aria-label={`Eliminar ${asset.name}`}
                      onClick={() => onDeleteAsset(asset)}
                      className="inline-flex items-center rounded p-1 text-muted-foreground hover:text-destructive cursor-pointer"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Plantillas rápidas */}
      <div className="space-y-2 border-t border-border pt-4">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Plantillas rápidas
        </p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onApplyExampleTemplate}
          className="w-full justify-start gap-2 text-xs"
        >
          <LayoutTemplate className="h-3.5 w-3.5 text-primary" />
          Ejemplo Guía (Startup Estudiantil)
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onApplyEmptyTemplate}
          className="w-full justify-start gap-2 text-xs"
        >
          <LayoutTemplate className="h-3.5 w-3.5 text-muted-foreground" />
          BMC Vacío (Estándar)
        </Button>
      </div>
    </div>
  );
}
