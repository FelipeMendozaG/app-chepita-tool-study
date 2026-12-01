"use client";

import * as React from "react";
import { Blocks, SlidersHorizontal } from "lucide-react";
import { DIAGRAM_TYPES, isDiagramTypeId } from "@/lib/diagram-types";
import type { ProjectRecord } from "@/lib/db/dexie-db";
import { projectsRepository } from "@/lib/db/projects-repository";
import { useDebouncedSave, type SaveStatus } from "@/hooks/use-debounced-save";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { ToastContainer } from "@/components/ui/toast";
import { EditorNotFound } from "@/components/editor/editor-not-found";
import { EditorTopBar } from "@/components/editor/editor-top-bar";
import { ExportRegistryProvider } from "@/components/editor/export-context";
import { ExportModal } from "@/components/editor/export-modal";
import { BmcEngineWorkspace } from "@/components/editor/bmc-engine/bmc-engine-workspace";
import { CanvaEngineWorkspace } from "@/components/editor/canva-engine/canva-engine-workspace";
import {
  NodeDiagramWorkspace,
  type NodeEngineBridge,
} from "@/components/editor/node-engine/node-diagram-workspace";
import { SampleExportCanvas } from "@/components/editor/sample-export-canvas";

export interface EditorShellProps {
  routeType: string;
  projectId: string;
  elementsPanel?: React.ReactNode;
  canvasArea?: React.ReactNode;
  inspectorPanel?: React.ReactNode;
  onExportClick?: () => void;
  canUndo?: boolean;
  canRedo?: boolean;
  onUndo?: () => void;
  onRedo?: () => void;
}

export default function EditorShell({
  routeType,
  projectId,
  elementsPanel,
  canvasArea,
  inspectorPanel,
  onExportClick,
  canUndo = false,
  canRedo = false,
  onUndo,
  onRedo,
}: EditorShellProps) {
  const [project, setProject] = React.useState<ProjectRecord | null>(null);
  const [isLoading, setIsLoading] = React.useState(true);
  const [isNotFound, setIsNotFound] = React.useState(false);

  const [titleDraft, setTitleDraft] = React.useState("");
  const lastSavedTitleRef = React.useRef("");

  const [elementsDrawerOpen, setElementsDrawerOpen] = React.useState(false);
  const [inspectorDrawerOpen, setInspectorDrawerOpen] = React.useState(false);
  const [exportModalOpen, setExportModalOpen] = React.useState(false);

  const [nodeBridge, setNodeBridge] = React.useState<NodeEngineBridge | null>(
    null,
  );

  React.useEffect(() => {
    let active = true;

    async function loadProject() {
      setIsLoading(true);
      if (!isDiagramTypeId(routeType)) {
        if (active) {
          setIsNotFound(true);
          setIsLoading(false);
        }
        return;
      }

      try {
        const record = await projectsRepository.getProjectById(projectId);
        if (!active) return;

        if (!record || record.type !== routeType) {
          setIsNotFound(true);
          setProject(null);
        } else {
          setIsNotFound(false);
          setProject(record);
          setTitleDraft(record.title);
          lastSavedTitleRef.current = record.title;
        }
      } catch {
        if (active) {
          setIsNotFound(true);
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    void loadProject();
    return () => {
      active = false;
    };
  }, [routeType, projectId]);

  const {
    status: titleSaveStatus,
    scheduleSave: scheduleTitleSave,
    flush: flushTitle,
  } = useDebouncedSave<string>({
    delayMs: 450,
    onSave: async (nextTitle) => {
      if (!project) return;
      const trimmed = nextTitle.trim();
      if (!trimmed) return;
      const updated = await projectsRepository.renameProject(
        project.id,
        trimmed,
      );
      lastSavedTitleRef.current = updated.title;
      setProject((prev) =>
        prev ? { ...prev, title: updated.title, updatedAt: updated.updatedAt } : prev,
      );
    },
  });

  const {
    status: dataSaveStatus,
    scheduleSave: scheduleDataSave,
  } = useDebouncedSave<Record<string, unknown>>({
    delayMs: 500,
    onSave: async (nextData) => {
      if (!project) return;
      const updated = await projectsRepository.updateProjectData(
        project.id,
        nextData,
      );
      setProject((prev) =>
        prev ? { ...prev, data: updated.data, updatedAt: updated.updatedAt } : prev,
      );
    },
  });

  const combinedSaveStatus: SaveStatus =
    titleSaveStatus === "error" || dataSaveStatus === "error"
      ? "error"
      : titleSaveStatus === "saving" || dataSaveStatus === "saving"
        ? "saving"
        : "saved";

  function handleTitleChange(nextTitle: string) {
    setTitleDraft(nextTitle);
    if (nextTitle.trim().length > 0) {
      scheduleTitleSave(nextTitle);
    }
  }

  function handleTitleCommit() {
    if (titleDraft.trim().length === 0) {
      setTitleDraft(lastSavedTitleRef.current);
      return;
    }
    void flushTitle();
  }

  if (isLoading) {
    return (
      <div className="flex h-screen flex-col bg-background">
        <div className="h-14 border-b border-border bg-card" />
        <div className="flex flex-1 gap-4 p-4">
          <div className="hidden w-72 animate-pulse rounded-xl bg-card lg:block" />
          <div className="flex-1 animate-pulse rounded-xl bg-card" />
          <div className="hidden w-80 animate-pulse rounded-xl bg-card lg:block" />
        </div>
      </div>
    );
  }

  if (isNotFound || !project) {
    return <EditorNotFound />;
  }

  const meta = DIAGRAM_TYPES[project.type];
  const isNodeEngineProject =
    project.type === "concept-map" ||
    project.type === "flowchart" ||
    project.type === "ishikawa" ||
    project.type === "process";
  const isBmcProject = project.type === "bmc";
  const isCanvaProject = project.type === "canva";
  const hasActiveEngine = isNodeEngineProject || isBmcProject || isCanvaProject;

  const activeElementsPanel =
    elementsPanel ?? nodeBridge?.elementsPanel ?? null;
  const activeCanvasArea =
    canvasArea ??
    nodeBridge?.canvasArea ??
    (hasActiveEngine ? null : (
      <SampleExportCanvas
        projectTitle={titleDraft.trim() || project.title}
        diagramType={project.type}
      />
    ));
  const activeInspectorPanel =
    inspectorPanel ?? nodeBridge?.inspectorPanel ?? null;

  return (
    <ExportRegistryProvider>
      {isNodeEngineProject ? (
        <NodeDiagramWorkspace
          key={project.id}
          diagramType={project.type}
          initialData={project.data}
          onPersistData={scheduleDataSave}
          onBridgeReady={setNodeBridge}
        />
      ) : null}

      {isBmcProject ? (
        <BmcEngineWorkspace
          key={project.id}
          projectId={project.id}
          projectTitle={titleDraft.trim() || project.title}
          initialData={project.data}
          onPersistData={scheduleDataSave}
          onBridgeReady={setNodeBridge}
        />
      ) : null}

      {isCanvaProject ? (
        <CanvaEngineWorkspace
          key={project.id}
          projectId={project.id}
          initialData={project.data}
          onPersistData={scheduleDataSave}
          onBridgeReady={setNodeBridge}
        />
      ) : null}

      <div className="flex h-screen flex-col overflow-hidden bg-background">
        <EditorTopBar
          title={titleDraft}
          diagramType={project.type}
          saveStatus={combinedSaveStatus}
          canUndo={hasActiveEngine ? Boolean(nodeBridge?.canUndo) : canUndo}
          canRedo={hasActiveEngine ? Boolean(nodeBridge?.canRedo) : canRedo}
          onTitleChange={handleTitleChange}
          onTitleCommit={handleTitleCommit}
          onUndo={hasActiveEngine ? nodeBridge?.onUndo : onUndo}
          onRedo={hasActiveEngine ? nodeBridge?.onRedo : onRedo}
          onExportClick={() => {
            if (onExportClick) {
              onExportClick();
            } else {
              setExportModalOpen(true);
            }
          }}
        />

        {/* Desktop: 3-column workspace (lg+); Mobile/Tablet (< lg): full-screen canvas */}
        <div className="flex min-h-0 flex-1 overflow-hidden">
          <aside
            aria-label="Panel de elementos"
            className="hidden w-72 shrink-0 overflow-y-auto border-r border-border bg-card p-4 lg:block"
          >
            {activeElementsPanel}
          </aside>

          <main className="relative flex min-w-0 flex-1 flex-col overflow-hidden bg-slate-100/70 p-3 pb-20 sm:p-4 lg:pb-4">
            {activeCanvasArea}
          </main>

          <aside
            aria-label="Inspector de propiedades"
            className="hidden w-80 shrink-0 overflow-y-auto border-l border-border bg-card p-4 lg:block"
          >
            {activeInspectorPanel}
          </aside>
        </div>

        {/* Mobile & Tablet (< lg): bottom floating bar for Elements and Inspector Drawers */}
        <div className="fixed inset-x-0 bottom-4 z-30 flex justify-center px-4 pointer-events-none lg:hidden">
          <div className="pointer-events-auto flex items-center gap-2 rounded-full border border-border bg-card/95 p-1.5 shadow-lg backdrop-blur-xs">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setElementsDrawerOpen(true)}
              className="rounded-full"
            >
              <Blocks className="h-4 w-4" />
              Elementos
            </Button>
            <div className="h-4 w-px bg-border" />
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setInspectorDrawerOpen(true)}
              className="rounded-full"
            >
              <SlidersHorizontal className="h-4 w-4" />
              Inspector
            </Button>
          </div>
        </div>

        <Sheet open={elementsDrawerOpen} onOpenChange={setElementsDrawerOpen}>
          <SheetContent side="left" className="overflow-y-auto">
            <SheetHeader>
              <SheetTitle>Elementos</SheetTitle>
              <SheetDescription>
                Herramientas disponibles para {meta.label}.
              </SheetDescription>
            </SheetHeader>
            <div className="mt-2">{activeElementsPanel}</div>
          </SheetContent>
        </Sheet>

        <Sheet open={inspectorDrawerOpen} onOpenChange={setInspectorDrawerOpen}>
          <SheetContent side="right" className="overflow-y-auto">
            <SheetHeader>
              <SheetTitle>Inspector</SheetTitle>
              <SheetDescription>
                Propiedades y metadatos del diagrama actual.
              </SheetDescription>
            </SheetHeader>
            <div className="mt-2">{activeInspectorPanel}</div>
          </SheetContent>
        </Sheet>

        <ExportModal
          open={exportModalOpen}
          projectTitle={titleDraft.trim() || project.title}
          onOpenChange={setExportModalOpen}
        />

        <ToastContainer />
      </div>
    </ExportRegistryProvider>
  );
}
