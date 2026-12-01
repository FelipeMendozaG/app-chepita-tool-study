"use client";

import type { BmcDiagramData, BmcItem, BmcZoneKey } from "@/lib/bmc/bmc-types";
import { BmcZoneCard } from "@/components/editor/bmc-engine/bmc-zone-card";

interface BmcGridProps {
  data: BmcDiagramData;
  selectedZoneKey: BmcZoneKey;
  selectedItemId: string | null;
  onUpdateHeader: (patch: Partial<BmcDiagramData["header"]>) => void;
  onSelectZone: (zoneKey: BmcZoneKey) => void;
  onSelectItem: (zoneKey: BmcZoneKey, itemId: string) => void;
  onQuickAddNote: (zoneKey: BmcZoneKey) => void;
  onUpdateItem: (zoneKey: BmcZoneKey, itemId: string, patch: Partial<BmcItem>) => void;
  onDeleteItem: (zoneKey: BmcZoneKey, itemId: string) => void;
}

export function BmcGrid({
  data,
  selectedZoneKey,
  selectedItemId,
  onUpdateHeader,
  onSelectZone,
  onSelectItem,
  onQuickAddNote,
  onUpdateItem,
  onDeleteItem,
}: BmcGridProps) {
  const renderZone = (key: BmcZoneKey, extraClass?: string) => (
    <BmcZoneCard
      key={key}
      zone={data.zones[key]}
      showSubtitle={data.showSubtitles}
      borderStyle={data.borderStyle}
      isZoneSelected={selectedZoneKey === key}
      selectedItemId={selectedItemId}
      collapsible
      onSelectZone={() => onSelectZone(key)}
      onSelectItem={(itemId) => onSelectItem(key, itemId)}
      onQuickAddNote={() => onQuickAddNote(key)}
      onUpdateItem={(itemId, patch) => onUpdateItem(key, itemId, patch)}
      onDeleteItem={(itemId) => onDeleteItem(key, itemId)}
      className={extraClass}
    />
  );

  return (
    <div className="flex h-full flex-col gap-3 overflow-y-auto pr-0.5">
      {data.header.show ? (
        <div className="flex flex-col gap-2 rounded-xl border border-border bg-card px-4 py-3 shadow-2xs sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0 flex-1">
            <input
              value={data.header.title}
              aria-label="Título del Business Model Canvas"
              placeholder="Título del Modelo de Negocio"
              onChange={(event) =>
                onUpdateHeader({ title: event.target.value })
              }
              className="w-full bg-transparent text-base font-bold text-foreground outline-none focus:underline sm:text-lg"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <input
              value={data.header.author}
              aria-label="Autor o equipo"
              placeholder="Autor / Equipo"
              onChange={(event) =>
                onUpdateHeader({ author: event.target.value })
              }
              className="w-36 rounded-md border border-border bg-background px-2 py-1 text-xs text-foreground outline-none focus:border-primary"
            />
            <input
              value={data.header.date}
              aria-label="Fecha o versión"
              placeholder="Fecha / Versión"
              onChange={(event) => onUpdateHeader({ date: event.target.value })}
              className="w-28 rounded-md border border-border bg-background px-2 py-1 text-xs text-foreground outline-none focus:border-primary"
            />
          </div>
        </div>
      ) : null}

      {/* Escritorio (lg+): Grilla clásica de 10 columnas; Móvil (< lg): 1 columna apilada */}
      <div className="grid grid-cols-1 gap-2.5 lg:grid-cols-10 lg:auto-rows-fr">
        {/* Columna 1 (2 cols, 2 filas): Socios Clave */}
        {renderZone("key_partners", "lg:col-span-2 lg:row-span-2 lg:min-h-[380px]")}

        {/* Columna 2 (2 cols): Actividades Clave (arriba) y Recursos Clave (abajo) */}
        {renderZone("key_activities", "lg:col-span-2 lg:min-h-[185px]")}
        {/* Columna 3 (2 cols, 2 filas): Propuesta de Valor */}
        {renderZone(
          "value_propositions",
          "lg:col-span-2 lg:row-span-2 lg:min-h-[380px]",
        )}
        {/* Columna 4 (2 cols): Relaciones con Clientes (arriba) */}
        {renderZone("customer_relationships", "lg:col-span-2 lg:min-h-[185px]")}
        {/* Columna 5 (2 cols, 2 filas): Segmentos de Clientes */}
        {renderZone(
          "customer_segments",
          "lg:col-span-2 lg:row-span-2 lg:min-h-[380px]",
        )}

        {/* Segunda subfila de Columna 2 y Columna 4 en escritorio */}
        {renderZone(
          "key_resources",
          "lg:col-span-2 lg:col-start-3 lg:row-start-2 lg:min-h-[185px]",
        )}
        {renderZone(
          "channels",
          "lg:col-span-2 lg:col-start-7 lg:row-start-2 lg:min-h-[185px]",
        )}

        {/* Fila inferior: Estructura de Costos (5 cols) y Fuentes de Ingresos (5 cols) */}
        {renderZone("cost_structure", "lg:col-span-5 lg:min-h-[160px]")}
        {renderZone("revenue_streams", "lg:col-span-5 lg:min-h-[160px]")}
      </div>
    </div>
  );
}
