"use client";

import { create } from "zustand";
import { temporal } from "zundo";
import {
  ARTBOARD_PRESETS,
  clampArtboardDimension,
  createDefaultCanvaData,
  normalizeCanvaData,
  type ArtboardConfig,
  type ArtboardPresetId,
  type CanvaDiagramData,
  type CanvaElement,
} from "@/types/canva";

export type CanvaToolMode = "select" | "pan";

interface CanvaStoreState {
  data: CanvaDiagramData;
  selectedIds: string[];
  editingTextId: string | null;
  toolMode: CanvaToolMode;
  zoom: number;
  pan: { x: number; y: number };

  loadCanva: (raw: unknown) => void;
  resetStore: () => void;

  setArtboardPreset: (presetId: ArtboardPresetId) => void;
  updateArtboard: (patch: Partial<ArtboardConfig>) => void;

  addElement: (element: CanvaElement, select?: boolean) => void;
  updateElement: (id: string, patch: Partial<CanvaElement>) => void;
  moveElementsBy: (ids: string[], dx: number, dy: number) => void;
  duplicateElements: (ids: string[]) => void;
  deleteElements: (ids: string[]) => void;

  bringToFront: (id: string) => void;
  bringForward: (id: string) => void;
  sendBackward: (id: string) => void;
  sendToBack: (id: string) => void;
  reorderElement: (fromIndex: number, toIndex: number) => void;

  applyTemplateData: (nextData: CanvaDiagramData) => void;

  setSelectedIds: (ids: string[]) => void;
  toggleSelection: (id: string) => void;
  clearSelection: () => void;
  setEditingTextId: (id: string | null) => void;
  setToolMode: (mode: CanvaToolMode) => void;
  setViewport: (zoom: number, pan: { x: number; y: number }) => void;
}

function clampOpacity(val: number): number {
  if (!Number.isFinite(val)) return 1;
  return Math.max(0, Math.min(1, val));
}

export const useCanvaStore = create<CanvaStoreState>()(
  temporal(
    (set, get) => ({
      data: createDefaultCanvaData(),
      selectedIds: [],
      editingTextId: null,
      toolMode: "select",
      zoom: 0.75,
      pan: { x: 40, y: 40 },

      loadCanva: (raw) => {
        const normalized = normalizeCanvaData(raw);
        set({
          data: normalized,
          selectedIds: [],
          editingTextId: null,
          toolMode: "select",
        });
        useCanvaStore.temporal.getState().clear();
      },

      resetStore: () => {
        set({
          data: createDefaultCanvaData(),
          selectedIds: [],
          editingTextId: null,
          toolMode: "select",
          zoom: 0.75,
          pan: { x: 40, y: 40 },
        });
        useCanvaStore.temporal.getState().clear();
      },

      setArtboardPreset: (presetId) => {
        const preset = ARTBOARD_PRESETS.find((p) => p.id === presetId);
        if (!preset) return;
        set((state) => ({
          data: {
            ...state.data,
            artboard: {
              ...state.data.artboard,
              presetId,
              width:
                presetId === "custom"
                  ? state.data.artboard.width
                  : preset.width,
              height:
                presetId === "custom"
                  ? state.data.artboard.height
                  : preset.height,
            },
          },
        }));
      },

      updateArtboard: (patch) => {
        set((state) => {
          const nextArtboard: ArtboardConfig = {
            ...state.data.artboard,
            ...patch,
          };
          if (patch.width !== undefined) {
            nextArtboard.width = clampArtboardDimension(patch.width);
            nextArtboard.presetId = "custom";
          }
          if (patch.height !== undefined) {
            nextArtboard.height = clampArtboardDimension(patch.height);
            nextArtboard.presetId = "custom";
          }
          return {
            data: {
              ...state.data,
              artboard: nextArtboard,
            },
          };
        });
      },

      addElement: (element, select = true) => {
        set((state) => ({
          data: {
            ...state.data,
            elements: [...state.data.elements, element],
          },
          selectedIds: select ? [element.id] : state.selectedIds,
        }));
      },

      updateElement: (id, patch) => {
        set((state) => ({
          data: {
            ...state.data,
            elements: state.data.elements.map((el) => {
              if (el.id !== id) return el;
              const next = { ...el, ...patch } as CanvaElement;
              if (patch.width !== undefined) {
                next.width = Math.max(12, Math.round(patch.width));
              }
              if (patch.height !== undefined) {
                next.height = Math.max(12, Math.round(patch.height));
              }
              if (patch.opacity !== undefined) {
                next.opacity = clampOpacity(patch.opacity);
              }
              return next;
            }),
          },
        }));
      },

      moveElementsBy: (ids, dx, dy) => {
        if (ids.length === 0 || (dx === 0 && dy === 0)) return;
        const idSet = new Set(ids);
        set((state) => ({
          data: {
            ...state.data,
            elements: state.data.elements.map((el) => {
              if (!idSet.has(el.id) || el.locked) return el;
              return {
                ...el,
                x: Math.round(el.x + dx),
                y: Math.round(el.y + dy),
              };
            }),
          },
        }));
      },

      duplicateElements: (ids) => {
        if (ids.length === 0) return;
        const idSet = new Set(ids);
        const state = get();
        const clones: CanvaElement[] = [];
        for (const el of state.data.elements) {
          if (!idSet.has(el.id)) continue;
          clones.push({
            ...el,
            id: crypto.randomUUID(),
            name: `${el.name} (copia)`,
            x: el.x + 24,
            y: el.y + 24,
            locked: false,
          });
        }
        if (clones.length === 0) return;
        set({
          data: {
            ...state.data,
            elements: [...state.data.elements, ...clones],
          },
          selectedIds: clones.map((c) => c.id),
        });
      },

      deleteElements: (ids) => {
        if (ids.length === 0) return;
        const idSet = new Set(ids);
        set((state) => {
          const remaining = state.data.elements.filter(
            (el) => !(idSet.has(el.id) && !el.locked),
          );
          const remainingIds = new Set(remaining.map((el) => el.id));
          return {
            data: {
              ...state.data,
              elements: remaining,
            },
            selectedIds: state.selectedIds.filter((id) => remainingIds.has(id)),
            editingTextId:
              state.editingTextId && remainingIds.has(state.editingTextId)
                ? state.editingTextId
                : null,
          };
        });
      },

      bringToFront: (id) => {
        set((state) => {
          const idx = state.data.elements.findIndex((el) => el.id === id);
          if (idx === -1 || idx === state.data.elements.length - 1) return state;
          const next = [...state.data.elements];
          const [item] = next.splice(idx, 1);
          next.push(item);
          return { data: { ...state.data, elements: next } };
        });
      },

      bringForward: (id) => {
        set((state) => {
          const idx = state.data.elements.findIndex((el) => el.id === id);
          if (idx === -1 || idx === state.data.elements.length - 1) return state;
          const next = [...state.data.elements];
          const [item] = next.splice(idx, 1);
          next.splice(idx + 1, 0, item);
          return { data: { ...state.data, elements: next } };
        });
      },

      sendBackward: (id) => {
        set((state) => {
          const idx = state.data.elements.findIndex((el) => el.id === id);
          if (idx <= 0) return state;
          const next = [...state.data.elements];
          const [item] = next.splice(idx, 1);
          next.splice(idx - 1, 0, item);
          return { data: { ...state.data, elements: next } };
        });
      },

      sendToBack: (id) => {
        set((state) => {
          const idx = state.data.elements.findIndex((el) => el.id === id);
          if (idx <= 0) return state;
          const next = [...state.data.elements];
          const [item] = next.splice(idx, 1);
          next.unshift(item);
          return { data: { ...state.data, elements: next } };
        });
      },

      reorderElement: (fromIndex, toIndex) => {
        set((state) => {
          const len = state.data.elements.length;
          if (
            fromIndex < 0 ||
            fromIndex >= len ||
            toIndex < 0 ||
            toIndex >= len ||
            fromIndex === toIndex
          ) {
            return state;
          }
          const next = [...state.data.elements];
          const [item] = next.splice(fromIndex, 1);
          next.splice(toIndex, 0, item);
          return { data: { ...state.data, elements: next } };
        });
      },

      applyTemplateData: (nextData) => {
        set({
          data: normalizeCanvaData(nextData),
          selectedIds: [],
          editingTextId: null,
        });
      },

      setSelectedIds: (ids) => set({ selectedIds: ids, editingTextId: null }),

      toggleSelection: (id) =>
        set((state) => {
          const exists = state.selectedIds.includes(id);
          return {
            selectedIds: exists
              ? state.selectedIds.filter((item) => item !== id)
              : [...state.selectedIds, id],
            editingTextId: null,
          };
        }),

      clearSelection: () => set({ selectedIds: [], editingTextId: null }),

      setEditingTextId: (id) => set({ editingTextId: id }),

      setToolMode: (mode) => set({ toolMode: mode }),

      setViewport: (zoom, pan) =>
        set({
          zoom: Math.max(0.15, Math.min(3, zoom)),
          pan,
        }),
    }),
    {
      limit: 50,
      partialize: (state) => ({ data: state.data }),
    },
  ),
);
