"use client";

import * as React from "react";
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCorners,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import { toPng } from "html-to-image";
import { useStore } from "zustand";
import {
  BMC_THEME_PRESETS,
  BMC_ZONE_KEYS,
  type BmcDiagramData,
  type BmcItem,
  type BmcZoneKey,
} from "@/lib/bmc/bmc-types";
import {
  createEmptyBmcData,
  createStudentStartupBmcData,
  normalizeBmcData,
} from "@/lib/bmc/bmc-templates";
import { assetService } from "@/lib/db/asset-service";
import type { AssetRecord } from "@/lib/db/dexie-db";
import type { ExportTarget } from "@/lib/export/export-types";
import { useBmcStore } from "@/store/use-bmc-store";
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
import { showToast } from "@/components/ui/toast";
import { useRegisterExportTarget } from "@/components/editor/export-context";
import type { NodeEngineBridge } from "@/components/editor/node-engine/node-diagram-workspace";
import { BmcGrid } from "@/components/editor/bmc-engine/bmc-grid";
import { BmcInspectorPanel } from "@/components/editor/bmc-engine/bmc-inspector-panel";
import { BmcPalettePanel } from "@/components/editor/bmc-engine/bmc-palette-panel";

function isEditableElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return (
    tag === "INPUT" ||
    tag === "TEXTAREA" ||
    tag === "SELECT" ||
    target.isContentEditable
  );
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/**
 * Construye un nodo DOM temporal de 1400px en grilla clásica de 10 columnas
 * para exportar el BMC fielmente desde cualquier dispositivo (móvil o escritorio).
 */
async function renderClassicBmcOffscreen(
  data: BmcDiagramData,
  backgroundColor: string | null,
): Promise<{ host: HTMLElement; node: HTMLElement; width: number; height: number }> {
  const assetIds = new Set<string>();
  for (const key of BMC_ZONE_KEYS) {
    for (const item of data.zones[key].items) {
      if (item.type === "image" && item.assetId) {
        assetIds.add(item.assetId);
      }
    }
  }

  const assetDataUrls = new Map<string, string>();
  await Promise.all(
    Array.from(assetIds).map(async (id) => {
      const url = await assetService.getAssetDataUrl(id);
      if (url) assetDataUrls.set(id, url);
    }),
  );

  const host = document.createElement("div");
  host.style.position = "fixed";
  host.style.left = "-99999px";
  host.style.top = "0";
  host.style.pointerEvents = "none";

  const container = document.createElement("div");
  container.style.position = "relative";
  container.style.width = "1400px";
  container.style.padding = "24px";
  container.style.boxSizing = "border-box";
  container.style.fontFamily =
    'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif';
  container.style.backgroundColor = backgroundColor ?? "transparent";
  container.style.color = "#0f172a";

  const renderZoneHtml = (key: BmcZoneKey, gridPlacement: string) => {
    const zone = data.zones[key];
    const itemsHtml = zone.items
      .map((item) => {
        const fontSize =
          item.fontSize === "lg"
            ? "15px"
            : item.fontSize === "base"
              ? "13.5px"
              : "12px";

        if (item.type === "image") {
          const src = item.assetId ? assetDataUrls.get(item.assetId) : "";
          const fit = item.imageFit === "cover" ? "cover" : "contain";
          const radius = item.imageRounded !== false ? "6px" : "0px";
          const imgTag = src
            ? `<img src="${src}" style="width:100%;height:130px;object-fit:${fit};border-radius:${radius};background:#f1f5f9;display:block;" />`
            : "";
          const caption = item.content
            ? `<p style="margin:6px 0 0;font-size:${fontSize};color:${escapeHtml(item.textColor)};line-height:1.35;">${escapeHtml(item.content)}</p>`
            : "";
          return `<div style="background:${escapeHtml(item.bgColor)};border:1px solid #e2e8f0;border-radius:8px;padding:8px;">${imgTag}${caption}</div>`;
        }

        const titleHtml =
          item.type === "card" && item.title
            ? `<p style="margin:0 0 3px;font-weight:700;font-size:${fontSize};color:${escapeHtml(item.textColor)};">${escapeHtml(item.title)}</p>`
            : "";
        return `<div style="background:${escapeHtml(item.bgColor)};border:1px solid #e2e8f0;border-radius:8px;padding:9px 10px;box-shadow:0 1px 2px rgba(15,23,42,0.04);">
          ${titleHtml}
          <p style="margin:0;font-size:${fontSize};color:${escapeHtml(item.textColor)};line-height:1.4;white-space:pre-wrap;">${escapeHtml(item.content)}</p>
        </div>`;
      })
      .join("");

    const subtitleHtml =
      data.showSubtitles && zone.subtitle
        ? `<p style="margin:3px 0 0;font-size:11px;color:#475569;line-height:1.3;">${escapeHtml(zone.subtitle)}</p>`
        : "";

    return `<div style="${gridPlacement}display:flex;flex-direction:column;border:1.5px ${data.borderStyle} ${escapeHtml(zone.borderColor)};border-radius:12px;background:${escapeHtml(zone.bgColor)};overflow:hidden;">
      <div style="background:${escapeHtml(zone.headerColor)};border-bottom:1px solid ${escapeHtml(zone.borderColor)};padding:10px 12px;">
        <div style="font-size:12px;font-weight:800;text-transform:uppercase;letter-spacing:0.04em;color:#0f172a;">${escapeHtml(zone.title)}</div>
        ${subtitleHtml}
      </div>
      <div style="padding:10px;display:flex;flex-direction:column;gap:8px;flex:1;">
        ${itemsHtml}
      </div>
    </div>`;
  };

  const headerHtml = data.header.show
    ? `<div style="display:flex;align-items:center;justify-content:space-between;gap:16px;border:1px solid #cbd5e1;border-radius:12px;background:#ffffff;padding:14px 18px;margin-bottom:14px;">
        <div style="font-size:20px;font-weight:800;color:#0f172a;">${escapeHtml(data.header.title)}</div>
        <div style="display:flex;gap:16px;font-size:12px;color:#475569;">
          ${data.header.author ? `<span><strong>Autor:</strong> ${escapeHtml(data.header.author)}</span>` : ""}
          ${data.header.date ? `<span><strong>Fecha:</strong> ${escapeHtml(data.header.date)}</span>` : ""}
        </div>
      </div>`
    : "";

  const gridHtml = `<div style="display:grid;grid-template-columns:repeat(10,minmax(0,1fr));gap:10px;">
    ${renderZoneHtml("key_partners", "grid-column:1 / span 2;grid-row:1 / span 2;min-height:420px;")}
    ${renderZoneHtml("key_activities", "grid-column:3 / span 2;grid-row:1;min-height:205px;")}
    ${renderZoneHtml("key_resources", "grid-column:3 / span 2;grid-row:2;min-height:205px;")}
    ${renderZoneHtml("value_propositions", "grid-column:5 / span 2;grid-row:1 / span 2;min-height:420px;")}
    ${renderZoneHtml("customer_relationships", "grid-column:7 / span 2;grid-row:1;min-height:205px;")}
    ${renderZoneHtml("channels", "grid-column:7 / span 2;grid-row:2;min-height:205px;")}
    ${renderZoneHtml("customer_segments", "grid-column:9 / span 2;grid-row:1 / span 2;min-height:420px;")}
    ${renderZoneHtml("cost_structure", "grid-column:1 / span 5;grid-row:3;min-height:175px;")}
    ${renderZoneHtml("revenue_streams", "grid-column:6 / span 5;grid-row:3;min-height:175px;")}
  </div>`;

  container.innerHTML = `${headerHtml}${gridHtml}`;
  host.appendChild(container);
  document.body.appendChild(host);

  const imgs = Array.from(container.querySelectorAll("img"));
  await Promise.all(
    imgs.map((img) =>
      typeof img.decode === "function" ? img.decode().catch(() => {}) : Promise.resolve(),
    ),
  );

  const rect = container.getBoundingClientRect();
  return {
    host,
    node: container,
    width: Math.ceil(rect.width),
    height: Math.ceil(rect.height),
  };
}

function BmcDndCanvas({
  data,
  selectedZoneKey,
  selectedItemId,
  onDragEnd,
  onUpdateHeader,
  onSelectZone,
  onSelectItem,
  onQuickAddNote,
  onUpdateItem,
  onDeleteItem,
}: {
  data: BmcDiagramData;
  selectedZoneKey: BmcZoneKey;
  selectedItemId: string | null;
  onDragEnd: (event: DragEndEvent) => void;
  onUpdateHeader: (patch: Partial<BmcDiagramData["header"]>) => void;
  onSelectZone: (zoneKey: BmcZoneKey) => void;
  onSelectItem: (zoneKey: BmcZoneKey, itemId: string) => void;
  onQuickAddNote: (zoneKey: BmcZoneKey) => void;
  onUpdateItem: (
    zoneKey: BmcZoneKey,
    itemId: string,
    patch: Partial<BmcItem>,
  ) => void;
  onDeleteItem: (zoneKey: BmcZoneKey, itemId: string) => void;
}) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragEnd={onDragEnd}
    >
      <BmcGrid
        data={data}
        selectedZoneKey={selectedZoneKey}
        selectedItemId={selectedItemId}
        onUpdateHeader={onUpdateHeader}
        onSelectZone={onSelectZone}
        onSelectItem={onSelectItem}
        onQuickAddNote={onQuickAddNote}
        onUpdateItem={onUpdateItem}
        onDeleteItem={onDeleteItem}
      />
    </DndContext>
  );
}

interface BmcEngineWorkspaceProps {
  projectId: string;
  projectTitle: string;
  initialData: Record<string, unknown>;
  onPersistData: (serialized: Record<string, unknown>) => void;
  onBridgeReady: (bridge: NodeEngineBridge) => void;
}

export function BmcEngineWorkspace({
  projectId,
  projectTitle,
  initialData,
  onPersistData,
  onBridgeReady,
}: BmcEngineWorkspaceProps) {
  const data = useBmcStore((s) => s.data);
  const selectedZoneKey = useBmcStore((s) => s.selectedZoneKey);
  const selectedItemId = useBmcStore((s) => s.selectedItemId);
  const loadBmc = useBmcStore((s) => s.loadBmc);
  const selectZone = useBmcStore((s) => s.selectZone);
  const selectItem = useBmcStore((s) => s.selectItem);
  const updateHeader = useBmcStore((s) => s.updateHeader);
  const updateSettings = useBmcStore((s) => s.updateSettings);
  const updateZone = useBmcStore((s) => s.updateZone);
  const applyThemeToZones = useBmcStore((s) => s.applyThemeToZones);
  const addItem = useBmcStore((s) => s.addItem);
  const updateItem = useBmcStore((s) => s.updateItem);
  const deleteItem = useBmcStore((s) => s.deleteItem);
  const moveItem = useBmcStore((s) => s.moveItem);
  const removeAssetReferences = useBmcStore((s) => s.removeAssetReferences);
  const applyTemplate = useBmcStore((s) => s.applyTemplate);
  const resetStore = useBmcStore((s) => s.resetStore);

  const canUndo = useStore(
    useBmcStore.temporal,
    (s) => s.pastStates.length > 0,
  );
  const canRedo = useStore(
    useBmcStore.temporal,
    (s) => s.futureStates.length > 0,
  );

  const [assets, setAssets] = React.useState<AssetRecord[]>([]);
  const [pendingTemplate, setPendingTemplate] = React.useState<
    "empty" | "example" | null
  >(null);
  const [pendingDeleteAsset, setPendingDeleteAsset] =
    React.useState<AssetRecord | null>(null);

  const isHydratedRef = React.useRef(false);

  // Cargar datos iniciales en el store y limpiar historial
  React.useEffect(() => {
    const normalized = normalizeBmcData(initialData, projectTitle);
    loadBmc(normalized);
    useBmcStore.temporal.getState().clear();
    isHydratedRef.current = true;

    void assetService.listProjectAssets(projectId).then(setAssets);

    return () => {
      isHydratedRef.current = false;
      resetStore();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [projectId]);

  // Autoguardado debounced en EditorShell cada vez que cambia `data`
  React.useEffect(() => {
    if (!isHydratedRef.current) return;
    onPersistData(data);
  }, [data, onPersistData]);

  const handleUndo = React.useCallback(() => {
    useBmcStore.temporal.getState().undo();
  }, []);

  const handleRedo = React.useCallback(() => {
    useBmcStore.temporal.getState().redo();
  }, []);

  // Atajos de teclado protegidos
  React.useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (isEditableElement(document.activeElement)) return;
      const isMod = event.ctrlKey || event.metaKey;

      if (isMod && event.key.toLowerCase() === "z") {
        event.preventDefault();
        if (event.shiftKey) {
          handleRedo();
        } else {
          handleUndo();
        }
        return;
      }

      if (isMod && event.key.toLowerCase() === "y") {
        event.preventDefault();
        handleRedo();
        return;
      }

      if (
        (event.key === "Delete" || event.key === "Backspace") &&
        selectedItemId
      ) {
        event.preventDefault();
        deleteItem(selectedZoneKey, selectedItemId);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleUndo, handleRedo, selectedZoneKey, selectedItemId, deleteItem]);

  const handleDragEnd = React.useCallback(
    (event: DragEndEvent) => {
      const { active, over } = event;
      if (!over) return;

      const activeData = active.data.current as
        | { kind?: string; zoneKey?: BmcZoneKey }
        | undefined;
      const overData = over.data.current as
        | { kind?: string; zoneKey?: BmcZoneKey }
        | undefined;

      if (activeData?.kind !== "bmc-item" || !activeData.zoneKey) return;
      const fromZone = activeData.zoneKey;

      if (overData?.kind === "bmc-zone" && overData.zoneKey) {
        moveItem(fromZone, overData.zoneKey, String(active.id), null);
      } else if (overData?.kind === "bmc-item" && overData.zoneKey) {
        moveItem(
          fromZone,
          overData.zoneKey,
          String(active.id),
          String(over.id),
        );
      }
    },
    [moveItem],
  );

  const handleAddNote = React.useCallback(
    (targetZone: BmcZoneKey = selectedZoneKey) => {
      const item: BmcItem = {
        id: crypto.randomUUID(),
        type: "note",
        content: "Nueva nota",
        bgColor: "#fef9c3",
        textColor: "#0f172a",
        fontSize: "sm",
      };
      addItem(targetZone, item);
    },
    [selectedZoneKey, addItem],
  );

  const handleAddCard = React.useCallback(() => {
    const item: BmcItem = {
      id: crypto.randomUUID(),
      type: "card",
      title: "Nuevo elemento",
      content: "Descripción corta",
      bgColor: "#ffffff",
      textColor: "#0f172a",
      fontSize: "sm",
    };
    addItem(selectedZoneKey, item);
  }, [selectedZoneKey, addItem]);

  const handleUploadImage = React.useCallback(
    async (file: File) => {
      try {
        const asset = await assetService.saveAsset(projectId, file);
        setAssets((prev) => [asset, ...prev]);
        addItem(selectedZoneKey, {
          id: crypto.randomUUID(),
          type: "image",
          content: "",
          assetId: asset.id,
          imageFit: "contain",
          imageRounded: true,
          bgColor: "#ffffff",
          textColor: "#0f172a",
          fontSize: "sm",
        });
        showToast({
          kind: "success",
          title: "Imagen guardada localmente",
          description: `"${asset.name}" se agregó a tu proyecto.`,
        });
      } catch (err) {
        showToast({
          kind: "error",
          title: "No se pudo subir la imagen",
          description:
            err instanceof Error ? err.message : "Archivo no compatible.",
        });
      }
    },
    [projectId, selectedZoneKey, addItem],
  );

  const handleInsertAsset = React.useCallback(
    (asset: AssetRecord) => {
      addItem(selectedZoneKey, {
        id: crypto.randomUUID(),
        type: "image",
        content: "",
        assetId: asset.id,
        imageFit: "contain",
        imageRounded: true,
        bgColor: "#ffffff",
        textColor: "#0f172a",
        fontSize: "sm",
      });
    },
    [selectedZoneKey, addItem],
  );

  const hasAnyItems = React.useMemo(
    () => BMC_ZONE_KEYS.some((key) => data.zones[key].items.length > 0),
    [data.zones],
  );

  const applyTemplateKind = React.useCallback(
    (kind: "empty" | "example") => {
      const next =
        kind === "example"
          ? createStudentStartupBmcData(projectTitle)
          : createEmptyBmcData(projectTitle);
      applyTemplate(next);
    },
    [projectTitle, applyTemplate],
  );

  const requestTemplate = React.useCallback(
    (kind: "empty" | "example") => {
      if (hasAnyItems) {
        setPendingTemplate(kind);
      } else {
        applyTemplateKind(kind);
      }
    },
    [hasAnyItems, applyTemplateKind],
  );

  const handleApplyTheme = React.useCallback(
    (presetKey: string) => {
      updateSettings({ themePreset: presetKey });
      const preset = BMC_THEME_PRESETS[presetKey];
      if (!preset) return;
      if (presetKey === "classic") {
        const fresh = createEmptyBmcData();
        for (const key of BMC_ZONE_KEYS) {
          updateZone(key, {
            borderColor: fresh.zones[key].borderColor,
            headerColor: fresh.zones[key].headerColor,
          });
        }
      } else {
        applyThemeToZones(preset.borderColor, preset.headerTint);
      }
    },
    [updateSettings, updateZone, applyThemeToZones],
  );

  // Registro en Motor de Exportación Universal (siempre grilla clásica 1400px)
  const exportTarget = React.useMemo<ExportTarget>(
    () => ({
      kind: "image-generator",
      generateImage: async ({ scale, backgroundColor }) => {
        const currentData = useBmcStore.getState().data;
        const { host, node, width, height } = await renderClassicBmcOffscreen(
          currentData,
          backgroundColor,
        );
        try {
          const dataUrl = await toPng(node, {
            width,
            height,
            pixelRatio: scale,
            backgroundColor: backgroundColor ?? undefined,
            cacheBust: true,
          });
          return { dataUrl, width, height };
        } finally {
          host.remove();
        }
      },
    }),
    [],
  );

  useRegisterExportTarget(exportTarget);

  const elementsPanel = React.useMemo(
    () => (
      <BmcPalettePanel
        activeZoneKey={selectedZoneKey}
        assets={assets}
        onAddNote={() => handleAddNote(selectedZoneKey)}
        onAddCard={handleAddCard}
        onUploadImage={handleUploadImage}
        onInsertAsset={handleInsertAsset}
        onDeleteAsset={(asset) => setPendingDeleteAsset(asset)}
        onApplyEmptyTemplate={() => requestTemplate("empty")}
        onApplyExampleTemplate={() => requestTemplate("example")}
      />
    ),
    [
      selectedZoneKey,
      assets,
      handleAddNote,
      handleAddCard,
      handleUploadImage,
      handleInsertAsset,
      requestTemplate,
    ],
  );

  const inspectorPanel = React.useMemo(
    () => (
      <BmcInspectorPanel
        data={data}
        selectedZoneKey={selectedZoneKey}
        selectedItemId={selectedItemId}
        onUpdateHeader={updateHeader}
        onUpdateSettings={updateSettings}
        onApplyTheme={handleApplyTheme}
        onUpdateZone={updateZone}
        onUpdateItem={updateItem}
        onMoveItemToZone={(from, to, itemId) => moveItem(from, to, itemId)}
        onDeleteItem={deleteItem}
        onClearSelection={() => selectZone(selectedZoneKey)}
      />
    ),
    [
      data,
      selectedZoneKey,
      selectedItemId,
      updateHeader,
      updateSettings,
      handleApplyTheme,
      updateZone,
      updateItem,
      moveItem,
      deleteItem,
      selectZone,
    ],
  );

  const handleQuickAddNote = React.useCallback(
    (zoneKey: BmcZoneKey) => handleAddNote(zoneKey),
    [handleAddNote],
  );

  const canvasArea = React.useMemo(
    () => (
      <BmcDndCanvas
        data={data}
        selectedZoneKey={selectedZoneKey}
        selectedItemId={selectedItemId}
        onDragEnd={handleDragEnd}
        onUpdateHeader={updateHeader}
        onSelectZone={selectZone}
        onSelectItem={selectItem}
        onQuickAddNote={handleQuickAddNote}
        onUpdateItem={updateItem}
        onDeleteItem={deleteItem}
      />
    ),
    [
      handleDragEnd,
      data,
      selectedZoneKey,
      selectedItemId,
      updateHeader,
      selectZone,
      selectItem,
      handleQuickAddNote,
      updateItem,
      deleteItem,
    ],
  );

  React.useEffect(() => {
    onBridgeReady({
      elementsPanel,
      canvasArea,
      inspectorPanel,
      canUndo,
      canRedo,
      onUndo: handleUndo,
      onRedo: handleRedo,
    });
  }, [
    onBridgeReady,
    elementsPanel,
    canvasArea,
    inspectorPanel,
    canUndo,
    canRedo,
    handleUndo,
    handleRedo,
  ]);

  return (
    <>
      <AlertDialog
        open={Boolean(pendingTemplate)}
        onOpenChange={(open) => {
          if (!open) setPendingTemplate(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Reemplazar contenido del BMC?</AlertDialogTitle>
            <AlertDialogDescription>
              Tu Business Model Canvas ya tiene elementos. Aplicar esta
              plantilla reemplazará las 9 zonas actuales (puedes revertirlo con
              Deshacer).
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (pendingTemplate) {
                  applyTemplateKind(pendingTemplate);
                  setPendingTemplate(null);
                }
              }}
            >
              Sí, aplicar plantilla
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog
        open={Boolean(pendingDeleteAsset)}
        onOpenChange={(open) => {
          if (!open) setPendingDeleteAsset(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar imagen del proyecto?</AlertDialogTitle>
            <AlertDialogDescription>
              Se eliminará{" "}
              <span className="font-semibold text-foreground">
                &ldquo;{pendingDeleteAsset?.name}&rdquo;
              </span>{" "}
              de tu almacenamiento local y se quitará de cualquier zona del BMC
              donde esté insertada.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={async () => {
                if (!pendingDeleteAsset) return;
                const targetAsset = pendingDeleteAsset;
                setPendingDeleteAsset(null);
                removeAssetReferences(targetAsset.id);
                await assetService.deleteAsset(targetAsset.id);
                setAssets((prev) =>
                  prev.filter((item) => item.id !== targetAsset.id),
                );
              }}
            >
              Sí, eliminar imagen
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
