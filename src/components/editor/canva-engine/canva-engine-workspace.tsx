"use client";

import * as React from "react";
import { useStore } from "zustand";
import { CanvaInspector } from "@/components/editor/canva-engine/canva-inspector";
import { CanvaPalette } from "@/components/editor/canva-engine/canva-palette";
import { CanvaStageCanvas } from "@/components/editor/canva-engine/canva-stage-canvas";
import { renderCanvaArtboardToDataUrl } from "@/components/editor/canva-engine/canva-export-renderer";
import { useExportRegistry } from "@/components/editor/export-context";
import type { NodeEngineBridge } from "@/components/editor/node-engine/node-diagram-workspace";
import type { ExportTarget } from "@/lib/export/export-types";
import { useCanvaStore } from "@/store/use-canva-store";

export interface CanvaEngineWorkspaceProps {
  projectId: string;
  initialData: unknown;
  onPersistData: (data: Record<string, unknown>) => void;
  onBridgeReady: (bridge: NodeEngineBridge | null) => void;
}

export function CanvaEngineWorkspace({
  projectId,
  initialData,
  onPersistData,
  onBridgeReady,
}: CanvaEngineWorkspaceProps) {
  const { registerExportTarget } = useExportRegistry();

  const data = useCanvaStore((s) => s.data);
  const loadCanva = useCanvaStore((s) => s.loadCanva);
  const resetStore = useCanvaStore((s) => s.resetStore);

  const canUndo = useStore(
    useCanvaStore.temporal,
    (state) => state.pastStates.length > 0,
  );
  const canRedo = useStore(
    useCanvaStore.temporal,
    (state) => state.futureStates.length > 0,
  );

  const [isSpacePanning, setIsSpacePanning] = React.useState(false);

  const skipPersistRef = React.useRef(true);

  // Cargar datos iniciales del proyecto
  React.useEffect(() => {
    skipPersistRef.current = true;
    loadCanva(initialData);
    return () => {
      resetStore();
    };
  }, [initialData, loadCanva, resetStore]);

  // Persistir cambios en IndexedDB (EditorShell aplica debounce ~500ms)
  React.useEffect(() => {
    if (skipPersistRef.current) {
      skipPersistRef.current = false;
      return;
    }
    onPersistData(data as unknown as Record<string, unknown>);
  }, [data, onPersistData]);

  const handleUndo = React.useCallback(() => {
    useCanvaStore.temporal.getState().undo();
  }, []);

  const handleRedo = React.useCallback(() => {
    useCanvaStore.temporal.getState().redo();
  }, []);

  // Registrar ExportTarget limpio (image-generator)
  React.useEffect(() => {
    const target: ExportTarget = {
      kind: "image-generator",
      generateImage: ({ scale, backgroundColor }) =>
        renderCanvaArtboardToDataUrl(useCanvaStore.getState().data, {
          scale,
          backgroundColor,
        }),
    };
    registerExportTarget(target);
    return () => {
      registerExportTarget(null, target);
    };
  }, [registerExportTarget]);

  // Atajos de teclado globales
  React.useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isFormControl =
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.tagName === "SELECT" ||
        target?.isContentEditable;

      const state = useCanvaStore.getState();
      if (state.editingTextId || isFormControl) {
        return;
      }

      if (e.code === "Space" && !e.repeat) {
        e.preventDefault();
        setIsSpacePanning(true);
        return;
      }

      const mod = e.ctrlKey || e.metaKey;

      if (mod && e.key.toLowerCase() === "z" && !e.shiftKey) {
        e.preventDefault();
        useCanvaStore.temporal.getState().undo();
        return;
      }

      if (
        (mod && e.key.toLowerCase() === "y") ||
        (mod && e.shiftKey && e.key.toLowerCase() === "z")
      ) {
        e.preventDefault();
        useCanvaStore.temporal.getState().redo();
        return;
      }

      if (mod && e.key.toLowerCase() === "d") {
        if (state.selectedIds.length > 0) {
          e.preventDefault();
          state.duplicateElements(state.selectedIds);
        }
        return;
      }

      if (e.key === "Delete" || e.key === "Backspace") {
        if (state.selectedIds.length > 0) {
          e.preventDefault();
          state.deleteElements(state.selectedIds);
        }
        return;
      }

      if (e.key === "Escape") {
        state.clearSelection();
        return;
      }

      if (state.selectedIds.length > 0) {
        const step = e.shiftKey ? 10 : 1;
        if (e.key === "ArrowUp") {
          e.preventDefault();
          state.moveElementsBy(state.selectedIds, 0, -step);
        } else if (e.key === "ArrowDown") {
          e.preventDefault();
          state.moveElementsBy(state.selectedIds, 0, step);
        } else if (e.key === "ArrowLeft") {
          e.preventDefault();
          state.moveElementsBy(state.selectedIds, -step, 0);
        } else if (e.key === "ArrowRight") {
          e.preventDefault();
          state.moveElementsBy(state.selectedIds, step, 0);
        }
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code === "Space") {
        setIsSpacePanning(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, []);

  const elementsPanel = React.useMemo(
    () => <CanvaPalette projectId={projectId} />,
    [projectId],
  );

  const canvasArea = React.useMemo(
    () => <CanvaStageCanvas isSpacePanning={isSpacePanning} />,
    [isSpacePanning],
  );

  const inspectorPanel = React.useMemo(() => <CanvaInspector />, []);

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
    canRedo,
    canUndo,
    canvasArea,
    elementsPanel,
    handleRedo,
    handleUndo,
    inspectorPanel,
    onBridgeReady,
  ]);

  React.useEffect(() => {
    return () => {
      onBridgeReady(null);
    };
  }, [onBridgeReady]);

  return null;
}
