"use client";

import * as React from "react";
import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import {
  Activity,
  Boxes,
  ChevronDown,
  ChevronUp,
  Coins,
  Gift,
  Handshake,
  Heart,
  Plus,
  Truck,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import type { BmcItem, BmcZone, BmcZoneKey } from "@/lib/bmc/bmc-types";
import { cn } from "@/lib/utils";
import { BmcItemCard } from "@/components/editor/bmc-engine/bmc-item-card";

const ZONE_ICONS: Record<string, LucideIcon> = {
  handshake: Handshake,
  activity: Activity,
  boxes: Boxes,
  gift: Gift,
  heart: Heart,
  truck: Truck,
  users: Users,
  wallet: Wallet,
  coins: Coins,
};

interface BmcZoneCardProps {
  zone: BmcZone;
  showSubtitle: boolean;
  borderStyle: "solid" | "dashed";
  isZoneSelected: boolean;
  selectedItemId: string | null;
  collapsible?: boolean;
  onSelectZone: () => void;
  onSelectItem: (itemId: string) => void;
  onQuickAddNote: () => void;
  onUpdateItem: (itemId: string, patch: Partial<BmcItem>) => void;
  onDeleteItem: (itemId: string) => void;
  className?: string;
}

export function BmcZoneCard({
  zone,
  showSubtitle,
  borderStyle,
  isZoneSelected,
  selectedItemId,
  collapsible = false,
  onSelectZone,
  onSelectItem,
  onQuickAddNote,
  onUpdateItem,
  onDeleteItem,
  className,
}: BmcZoneCardProps) {
  const { setNodeRef, isOver } = useDroppable({
    id: `zone:${zone.key}`,
    data: { kind: "bmc-zone", zoneKey: zone.key as BmcZoneKey },
  });

  const [collapsed, setCollapsed] = React.useState(false);
  const Icon = zone.iconName ? ZONE_ICONS[zone.iconName] : undefined;

  return (
    <section
      ref={setNodeRef}
      onClick={onSelectZone}
      className={cn(
        "flex flex-col overflow-hidden rounded-xl transition-all",
        isZoneSelected && !selectedItemId && "ring-2 ring-primary ring-offset-1",
        isOver && "ring-2 ring-primary/60 bg-primary/5",
        className,
      )}
      style={{
        backgroundColor: zone.bgColor,
        borderColor: zone.borderColor,
        borderWidth: "1.5px",
        borderStyle,
      }}
    >
      {/* Cabecera de zona */}
      <header
        className="flex items-start justify-between gap-2 border-b px-3 py-2.5"
        style={{
          backgroundColor: zone.headerColor,
          borderColor: zone.borderColor,
        }}
      >
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            {Icon ? (
              <Icon className="h-3.5 w-3.5 shrink-0 text-slate-700" />
            ) : null}
            <h3 className="truncate text-xs font-bold uppercase tracking-wide text-slate-900">
              {zone.title}
            </h3>
          </div>
          {showSubtitle && zone.subtitle ? (
            <p className="mt-0.5 text-[11px] leading-snug text-slate-600">
              {zone.subtitle}
            </p>
          ) : null}
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            title="Agregar nota rápida"
            aria-label={`Agregar nota a ${zone.title}`}
            onClick={(event) => {
              event.stopPropagation();
              onQuickAddNote();
            }}
            className="flex h-6 w-6 items-center justify-center rounded-md bg-white/80 text-slate-700 shadow-2xs transition-colors hover:bg-white cursor-pointer"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>

          {collapsible ? (
            <button
              type="button"
              aria-label={collapsed ? "Expandir bloque" : "Colapsar bloque"}
              onClick={(event) => {
                event.stopPropagation();
                setCollapsed((prev) => !prev);
              }}
              className="flex h-6 w-6 items-center justify-center rounded-md bg-white/80 text-slate-700 lg:hidden cursor-pointer"
            >
              {collapsed ? (
                <ChevronDown className="h-3.5 w-3.5" />
              ) : (
                <ChevronUp className="h-3.5 w-3.5" />
              )}
            </button>
          ) : null}
        </div>
      </header>

      {/* Lista de elementos */}
      {!collapsed ? (
        <div className="flex flex-1 flex-col gap-2 p-2.5">
          <SortableContext
            items={zone.items.map((i) => i.id)}
            strategy={verticalListSortingStrategy}
          >
            {zone.items.length === 0 ? (
              <div className="flex flex-1 items-center justify-center rounded-lg border border-dashed border-slate-200/80 p-3 text-center text-[11px] text-slate-400">
                Arrastra aquí o pulsa +
              </div>
            ) : (
              zone.items.map((item) => (
                <BmcItemCard
                  key={item.id}
                  zoneKey={zone.key}
                  item={item}
                  isSelected={selectedItemId === item.id}
                  onSelect={() => onSelectItem(item.id)}
                  onUpdate={(patch) => onUpdateItem(item.id, patch)}
                  onDelete={() => onDeleteItem(item.id)}
                />
              ))
            )}
          </SortableContext>
        </div>
      ) : null}
    </section>
  );
}
