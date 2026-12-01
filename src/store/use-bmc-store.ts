"use client";

import { create } from "zustand";
import { temporal } from "zundo";
import { arrayMove } from "@dnd-kit/sortable";
import {
  BMC_ZONE_KEYS,
  type BmcDiagramData,
  type BmcHeader,
  type BmcItem,
  type BmcZone,
  type BmcZoneKey,
} from "@/lib/bmc/bmc-types";
import { createEmptyBmcData } from "@/lib/bmc/bmc-templates";

interface BmcStoreState {
  data: BmcDiagramData;
  selectedZoneKey: BmcZoneKey;
  selectedItemId: string | null;

  loadBmc: (data: BmcDiagramData) => void;
  selectZone: (zoneKey: BmcZoneKey) => void;
  selectItem: (zoneKey: BmcZoneKey, itemId: string | null) => void;

  updateHeader: (patch: Partial<BmcHeader>) => void;
  updateSettings: (
    patch: Partial<Pick<BmcDiagramData, "showSubtitles" | "borderStyle" | "themePreset">>,
  ) => void;
  updateZone: (zoneKey: BmcZoneKey, patch: Partial<Omit<BmcZone, "key" | "items">>) => void;
  applyThemeToZones: (borderColor: string, headerTint?: string) => void;

  addItem: (zoneKey: BmcZoneKey, item: BmcItem) => void;
  updateItem: (zoneKey: BmcZoneKey, itemId: string, patch: Partial<BmcItem>) => void;
  deleteItem: (zoneKey: BmcZoneKey, itemId: string) => void;
  moveItem: (
    fromZone: BmcZoneKey,
    toZone: BmcZoneKey,
    activeItemId: string,
    overItemId?: string | null,
  ) => void;
  removeAssetReferences: (assetId: string) => void;
  applyTemplate: (nextData: BmcDiagramData) => void;
  resetStore: () => void;
}

export const useBmcStore = create<BmcStoreState>()(
  temporal(
    (set) => ({
      data: createEmptyBmcData(),
      selectedZoneKey: "value_propositions",
      selectedItemId: null,

      loadBmc: (data) =>
        set({
          data,
          selectedZoneKey: "value_propositions",
          selectedItemId: null,
        }),

      selectZone: (zoneKey) =>
        set({ selectedZoneKey: zoneKey, selectedItemId: null }),

      selectItem: (zoneKey, itemId) =>
        set({ selectedZoneKey: zoneKey, selectedItemId: itemId }),

      updateHeader: (patch) =>
        set((state) => ({
          data: {
            ...state.data,
            header: { ...state.data.header, ...patch },
          },
        })),

      updateSettings: (patch) =>
        set((state) => ({
          data: { ...state.data, ...patch },
        })),

      updateZone: (zoneKey, patch) =>
        set((state) => ({
          data: {
            ...state.data,
            zones: {
              ...state.data.zones,
              [zoneKey]: {
                ...state.data.zones[zoneKey],
                ...patch,
              },
            },
          },
        })),

      applyThemeToZones: (borderColor, headerTint) =>
        set((state) => {
          const nextZones = { ...state.data.zones };
          for (const key of BMC_ZONE_KEYS) {
            nextZones[key] = {
              ...nextZones[key],
              borderColor,
              ...(headerTint ? { headerColor: headerTint } : {}),
            };
          }
          return {
            data: {
              ...state.data,
              zones: nextZones,
            },
          };
        }),

      addItem: (zoneKey, item) =>
        set((state) => ({
          selectedZoneKey: zoneKey,
          selectedItemId: item.id,
          data: {
            ...state.data,
            zones: {
              ...state.data.zones,
              [zoneKey]: {
                ...state.data.zones[zoneKey],
                items: [...state.data.zones[zoneKey].items, item],
              },
            },
          },
        })),

      updateItem: (zoneKey, itemId, patch) =>
        set((state) => ({
          data: {
            ...state.data,
            zones: {
              ...state.data.zones,
              [zoneKey]: {
                ...state.data.zones[zoneKey],
                items: state.data.zones[zoneKey].items.map((item) =>
                  item.id === itemId ? { ...item, ...patch } : item,
                ),
              },
            },
          },
        })),

      deleteItem: (zoneKey, itemId) =>
        set((state) => ({
          selectedItemId:
            state.selectedItemId === itemId ? null : state.selectedItemId,
          data: {
            ...state.data,
            zones: {
              ...state.data.zones,
              [zoneKey]: {
                ...state.data.zones[zoneKey],
                items: state.data.zones[zoneKey].items.filter(
                  (item) => item.id !== itemId,
                ),
              },
            },
          },
        })),

      moveItem: (fromZone, toZone, activeItemId, overItemId) =>
        set((state) => {
          const sourceItems = state.data.zones[fromZone].items;
          const activeIndex = sourceItems.findIndex(
            (item) => item.id === activeItemId,
          );
          if (activeIndex === -1) return state;

          if (fromZone === toZone) {
            if (!overItemId || activeItemId === overItemId) return state;
            const overIndex = sourceItems.findIndex(
              (item) => item.id === overItemId,
            );
            if (overIndex === -1) return state;
            return {
              data: {
                ...state.data,
                zones: {
                  ...state.data.zones,
                  [fromZone]: {
                    ...state.data.zones[fromZone],
                    items: arrayMove(sourceItems, activeIndex, overIndex),
                  },
                },
              },
            };
          }

          const movingItem = sourceItems[activeIndex];
          const nextSource = sourceItems.filter((i) => i.id !== activeItemId);
          const targetItems = [...state.data.zones[toZone].items];
          const overIndex = overItemId
            ? targetItems.findIndex((i) => i.id === overItemId)
            : -1;

          if (overIndex >= 0) {
            targetItems.splice(overIndex, 0, movingItem);
          } else {
            targetItems.push(movingItem);
          }

          return {
            selectedZoneKey: toZone,
            selectedItemId: movingItem.id,
            data: {
              ...state.data,
              zones: {
                ...state.data.zones,
                [fromZone]: {
                  ...state.data.zones[fromZone],
                  items: nextSource,
                },
                [toZone]: {
                  ...state.data.zones[toZone],
                  items: targetItems,
                },
              },
            },
          };
        }),

      removeAssetReferences: (assetId) =>
        set((state) => {
          const nextZones = { ...state.data.zones };
          for (const key of BMC_ZONE_KEYS) {
            nextZones[key] = {
              ...nextZones[key],
              items: nextZones[key].items.filter(
                (item) => item.assetId !== assetId,
              ),
            };
          }
          return {
            data: { ...state.data, zones: nextZones },
          };
        }),

      applyTemplate: (nextData) =>
        set({
          data: nextData,
          selectedZoneKey: "value_propositions",
          selectedItemId: null,
        }),

      resetStore: () =>
        set({
          data: createEmptyBmcData(),
          selectedZoneKey: "value_propositions",
          selectedItemId: null,
        }),
    }),
    {
      limit: 50,
      partialize: (state) => ({ data: state.data }),
    },
  ),
);
