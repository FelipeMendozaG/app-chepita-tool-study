"use client";

import * as React from "react";
import {
  Background,
  BackgroundVariant,
  ConnectionMode,
  Controls,
  MiniMap,
  ReactFlow,
  ReactFlowProvider,
  addEdge,
  getNodesBounds,
  useEdgesState,
  useNodesState,
  useReactFlow,
  type Connection,
  type EdgeTypes,
  type NodeTypes,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { toPng } from "html-to-image";
import type { DiagramTypeId } from "@/lib/diagram-types";
import type { ExportTarget } from "@/lib/export/export-types";
import {
  createConceptMapTopicTemplate,
  createEdgeBetweenNodes,
  createNodeFromShape,
  normalizeNodeDiagramData,
  serializeNodeDiagramData,
} from "@/lib/node-engine/diagram-templates";
import {
  createIshikawa4PTemplate,
  createIshikawa6MTemplate,
  createNextIshikawaCategory,
} from "@/lib/node-engine/ishikawa-templates";
import { createBasicProcessTemplate } from "@/lib/node-engine/process-templates";
import type {
  AppFlowEdge,
  AppFlowNode,
  CanvasSettings,
  StudyEdgeData,
  StudyNodeData,
  StudyNodeShape,
} from "@/lib/node-engine/node-types";
import { useDiagramHistory } from "@/hooks/use-diagram-history";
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
import { useRegisterExportTarget } from "@/components/editor/export-context";
import { NodeInspectorPanel } from "@/components/editor/node-engine/node-inspector-panel";
import {
  NodePalettePanel,
  type PaletteInsertPayload,
} from "@/components/editor/node-engine/node-palette-panel";
import {
  StudyEdge,
  StudyEdgeEditContext,
} from "@/components/editor/node-engine/study-edge";
import {
  StudyNode,
  StudyNodeEditContext,
} from "@/components/editor/node-engine/study-node";
import { SwimlaneNode } from "@/components/editor/node-engine/swimlane-node";

const nodeTypes: NodeTypes = {
  studyNode: StudyNode,
  swimlaneNode: SwimlaneNode,
};

const edgeTypes: EdgeTypes = {
  studyEdge: StudyEdge,
};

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

export interface NodeEngineBridge {
  elementsPanel: React.ReactNode;
  canvasArea: React.ReactNode;
  inspectorPanel: React.ReactNode;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
}

interface NodeDiagramInnerProps {
  diagramType: DiagramTypeId;
  initialData: Record<string, unknown>;
  onPersistData: (serialized: Record<string, unknown>) => void;
  onBridgeReady: (bridge: NodeEngineBridge) => void;
}

type PendingTemplateKind = "ishikawa-6m" | "ishikawa-4p" | "process-base";

function NodeDiagramInner({
  diagramType,
  initialData,
  onPersistData,
  onBridgeReady,
}: NodeDiagramInnerProps) {
  const initialSetup = React.useMemo(() => {
    const normalized = normalizeNodeDiagramData(initialData, diagramType);
    if (
      diagramType === "ishikawa" &&
      !normalized.initialized &&
      normalized.nodes.length === 0
    ) {
      const auto6M = createIshikawa6MTemplate();
      return {
        nodes: auto6M.nodes,
        edges: auto6M.edges,
        canvasSettings: normalized.canvasSettings,
        wasAutoInitialized: true,
      };
    }
    return {
      nodes: normalized.nodes,
      edges: normalized.edges,
      canvasSettings: normalized.canvasSettings,
      wasAutoInitialized: false,
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [nodes, setNodes, onNodesChange] = useNodesState<AppFlowNode>(
    initialSetup.nodes,
  );
  const [edges, setEdges, onEdgesChange] = useEdgesState<AppFlowEdge>(
    initialSetup.edges,
  );
  const [canvasSettings, setCanvasSettings] = React.useState<CanvasSettings>(
    initialSetup.canvasSettings,
  );

  const [pendingTemplate, setPendingTemplate] =
    React.useState<PendingTemplateKind | null>(null);

  const { screenToFlowPosition, fitView } = useReactFlow();
  const wrapperRef = React.useRef<HTMLDivElement | null>(null);

  const nodesRef = React.useRef(nodes);
  const edgesRef = React.useRef(edges);
  const settingsRef = React.useRef(canvasSettings);

  React.useEffect(() => {
    nodesRef.current = nodes;
  }, [nodes]);

  React.useEffect(() => {
    edgesRef.current = edges;
  }, [edges]);

  React.useEffect(() => {
    settingsRef.current = canvasSettings;
  }, [canvasSettings]);

  const { canUndo, canRedo, pushSnapshot, undo, redo } = useDiagramHistory({
    nodes: initialSetup.nodes,
    edges: initialSetup.edges,
  });

  const persistCurrent = React.useCallback(
    (
      nextNodes: AppFlowNode[],
      nextEdges: AppFlowEdge[],
      nextSettings: CanvasSettings = settingsRef.current,
    ) => {
      onPersistData(
        serializeNodeDiagramData(nextNodes, nextEdges, nextSettings),
      );
    },
    [onPersistData],
  );

  // Persistir autoinicialización 6M y ajustar vista en Ishikawa nuevo
  React.useEffect(() => {
    if (initialSetup.wasAutoInitialized) {
      persistCurrent(
        initialSetup.nodes,
        initialSetup.edges,
        initialSetup.canvasSettings,
      );
      const timer = setTimeout(() => {
        void fitView({ padding: 0.15, duration: 250 });
      }, 60);
      return () => clearTimeout(timer);
    }
  }, [initialSetup, persistCurrent, fitView]);

  const applyAndRecord = React.useCallback(
    (nextNodes: AppFlowNode[], nextEdges: AppFlowEdge[]) => {
      setNodes(nextNodes);
      setEdges(nextEdges);
      pushSnapshot({ nodes: nextNodes, edges: nextEdges });
      persistCurrent(nextNodes, nextEdges);
    },
    [setNodes, setEdges, pushSnapshot, persistCurrent],
  );

  const handleUndo = React.useCallback(() => {
    const prev = undo();
    if (!prev) return;
    setNodes(prev.nodes);
    setEdges(prev.edges);
    persistCurrent(prev.nodes, prev.edges);
  }, [undo, setNodes, setEdges, persistCurrent]);

  const handleRedo = React.useCallback(() => {
    const next = redo();
    if (!next) return;
    setNodes(next.nodes);
    setEdges(next.edges);
    persistCurrent(next.nodes, next.edges);
  }, [redo, setNodes, setEdges, persistCurrent]);

  const getVisibleCenter = React.useCallback(() => {
    const rect = wrapperRef.current?.getBoundingClientRect();
    if (!rect) return { x: 240, y: 180 };
    return screenToFlowPosition({
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    });
  }, [screenToFlowPosition]);

  const handleInsertShape = React.useCallback(
    (payload: PaletteInsertPayload) => {
      const center = getVisibleCenter();
      const newNode = createNodeFromShape(
        payload.shape,
        {
          x: Math.round(center.x - 90),
          y: Math.round(center.y - 32),
        },
        payload.overrideLabel,
        payload.overridePatch,
      );
      const nextNodes = [...nodesRef.current, newNode];
      applyAndRecord(nextNodes, edgesRef.current);
    },
    [getVisibleCenter, applyAndRecord],
  );

  const handleInsertTopicTemplate = React.useCallback(() => {
    const center = getVisibleCenter();
    const template = createConceptMapTopicTemplate(
      center,
      settingsRef.current.defaultEdgeType,
    );
    const nextNodes = [...nodesRef.current, ...template.nodes];
    const nextEdges = [...edgesRef.current, ...template.edges];
    applyAndRecord(nextNodes, nextEdges);
  }, [getVisibleCenter, applyAndRecord]);

  const applyTemplateNow = React.useCallback(
    (kind: PendingTemplateKind) => {
      const generated =
        kind === "ishikawa-6m"
          ? createIshikawa6MTemplate()
          : kind === "ishikawa-4p"
            ? createIshikawa4PTemplate()
            : createBasicProcessTemplate();
      applyAndRecord(generated.nodes, generated.edges);
      setTimeout(() => {
        void fitView({ padding: 0.15, duration: 250 });
      }, 60);
    },
    [applyAndRecord, fitView],
  );

  const requestTemplate = React.useCallback(
    (kind: PendingTemplateKind) => {
      if (nodesRef.current.length > 0) {
        setPendingTemplate(kind);
      } else {
        applyTemplateNow(kind);
      }
    },
    [applyTemplateNow],
  );

  const handleAddIshikawaCategory = React.useCallback(() => {
    const updated = createNextIshikawaCategory(
      nodesRef.current,
      edgesRef.current,
    );
    applyAndRecord(updated.nodes, updated.edges);
  }, [applyAndRecord]);

  const handleDuplicateSelected = React.useCallback(() => {
    const selected = nodesRef.current.filter((n) => n.selected);
    if (selected.length === 0) return;

    const duplicated: AppFlowNode[] = selected.map((node) => ({
      ...node,
      id: crypto.randomUUID(),
      selected: true,
      position: {
        x: node.position.x + 28,
        y: node.position.y + 28,
      },
      style: node.style ? { ...node.style } : undefined,
      data: { ...node.data },
    }));

    const clearedExisting = nodesRef.current.map((n) =>
      n.selected ? { ...n, selected: false } : n,
    );
    applyAndRecord([...clearedExisting, ...duplicated], edgesRef.current);
  }, [applyAndRecord]);

  const handleDeleteSelected = React.useCallback(() => {
    const selectedNodeIds = new Set(
      nodesRef.current.filter((n) => n.selected).map((n) => n.id),
    );
    const selectedEdgeIds = new Set(
      edgesRef.current.filter((e) => e.selected).map((e) => e.id),
    );
    if (selectedNodeIds.size === 0 && selectedEdgeIds.size === 0) return;

    const nextNodes = nodesRef.current.filter(
      (n) => !selectedNodeIds.has(n.id),
    );
    const nextEdges = edgesRef.current.filter(
      (e) =>
        !selectedEdgeIds.has(e.id) &&
        !selectedNodeIds.has(e.source) &&
        !selectedNodeIds.has(e.target),
    );
    applyAndRecord(nextNodes, nextEdges);
  }, [applyAndRecord]);

  // Atajos globales protegidos cuando el foco está en un input/textarea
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

      if (isMod && event.key.toLowerCase() === "d") {
        event.preventDefault();
        handleDuplicateSelected();
        return;
      }

      if (event.key === "Delete" || event.key === "Backspace") {
        const hasSelection =
          nodesRef.current.some((n) => n.selected) ||
          edgesRef.current.some((e) => e.selected);
        if (hasSelection) {
          event.preventDefault();
          handleDeleteSelected();
        }
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleUndo, handleRedo, handleDuplicateSelected, handleDeleteSelected]);

  const onConnect = React.useCallback(
    (connection: Connection) => {
      if (!connection.source || !connection.target) return;
      const newEdge = createEdgeBetweenNodes(
        connection.source,
        connection.target,
        connection.sourceHandle,
        connection.targetHandle,
        settingsRef.current.defaultEdgeType,
      );
      const nextEdges = addEdge(newEdge, edgesRef.current);
      applyAndRecord(nodesRef.current, nextEdges);
    },
    [applyAndRecord],
  );

  const onDragOver = React.useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
  }, []);

  const onDrop = React.useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();
      const rawPayload = event.dataTransfer.getData(
        "application/x-chepita-shape",
      );
      if (!rawPayload) return;

      let parsed: PaletteInsertPayload;
      try {
        parsed = JSON.parse(rawPayload) as PaletteInsertPayload;
      } catch {
        parsed = { shape: rawPayload as StudyNodeShape };
      }

      const position = screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });
      const newNode = createNodeFromShape(
        parsed.shape,
        {
          x: Math.round(position.x - 80),
          y: Math.round(position.y - 30),
        },
        parsed.overrideLabel,
        parsed.overridePatch,
      );
      applyAndRecord([...nodesRef.current, newNode], edgesRef.current);
    },
    [screenToFlowPosition, applyAndRecord],
  );

  const handleCommitNodeLabel = React.useCallback(
    (nodeId: string, label: string) => {
      const nextNodes = nodesRef.current.map((node) =>
        node.id === nodeId
          ? { ...node, data: { ...node.data, label } }
          : node,
      );
      applyAndRecord(nextNodes, edgesRef.current);
    },
    [applyAndRecord],
  );

  const handleResizeEnd = React.useCallback(() => {
    pushSnapshot({ nodes: nodesRef.current, edges: edgesRef.current });
    persistCurrent(nodesRef.current, edgesRef.current);
  }, [pushSnapshot, persistCurrent]);

  const handleCommitEdgeLabel = React.useCallback(
    (edgeId: string, label: string) => {
      const nextEdges = edgesRef.current.map((edge) =>
        edge.id === edgeId
          ? {
              ...edge,
              data: {
                ...(edge.data ?? {
                  edgeType: settingsRef.current.defaultEdgeType,
                  lineStyle: "solid",
                  arrowDirection: "end",
                  color: "#64748b",
                  strokeWidth: 2,
                }),
                label,
              },
            }
          : edge,
      );
      applyAndRecord(nodesRef.current, nextEdges);
    },
    [applyAndRecord],
  );

  const handleUpdateCanvasSettings = React.useCallback(
    (patch: Partial<CanvasSettings>) => {
      const nextSettings = { ...settingsRef.current, ...patch };
      setCanvasSettings(nextSettings);
      persistCurrent(nodesRef.current, edgesRef.current, nextSettings);
    },
    [persistCurrent],
  );

  const handleUpdateNodeData = React.useCallback(
    (nodeId: string, patch: Partial<StudyNodeData>) => {
      const nextNodes = nodesRef.current.map((node) =>
        node.id === nodeId
          ? { ...node, data: { ...node.data, ...patch } }
          : node,
      );
      applyAndRecord(nextNodes, edgesRef.current);
    },
    [applyAndRecord],
  );

  const handleUpdateEdgeData = React.useCallback(
    (edgeId: string, patch: Partial<StudyEdgeData>) => {
      const nextEdges = edgesRef.current.map((edge) =>
        edge.id === edgeId
          ? {
              ...edge,
              data: {
                ...(edge.data ?? {
                  label: "",
                  edgeType: settingsRef.current.defaultEdgeType,
                  lineStyle: "solid",
                  arrowDirection: "end",
                  color: "#64748b",
                  strokeWidth: 2,
                }),
                ...patch,
              },
            }
          : edge,
      );
      applyAndRecord(nodesRef.current, nextEdges);
    },
    [applyAndRecord],
  );

  // Registro en el Motor de Exportación Universal (Feature 2)
  const exportTarget = React.useMemo<ExportTarget>(
    () => ({
      kind: "image-generator",
      generateImage: async ({ scale, backgroundColor }) => {
        const currentNodes = nodesRef.current;
        if (currentNodes.length === 0) {
          throw new Error(
            "Agrega al menos un nodo al lienzo antes de exportar.",
          );
        }

        const viewport = wrapperRef.current?.querySelector(
          ".react-flow__viewport",
        ) as HTMLElement | null;

        if (!viewport) {
          throw new Error("No se encontró el lienzo del diagrama.");
        }

        const bounds = getNodesBounds(currentNodes);
        const padding = 40;
        const width = Math.max(200, Math.ceil(bounds.width + padding * 2));
        const height = Math.max(160, Math.ceil(bounds.height + padding * 2));
        const translateX = -bounds.x + padding;
        const translateY = -bounds.y + padding;

        const dataUrl = await toPng(viewport, {
          width,
          height,
          pixelRatio: scale,
          backgroundColor: backgroundColor ?? undefined,
          cacheBust: true,
          filter: (domNode) => {
            if (!(domNode instanceof HTMLElement)) return true;
            if (
              domNode.classList.contains("react-flow__handle") ||
              domNode.classList.contains("react-flow__resize-control")
            ) {
              return false;
            }
            return true;
          },
          style: {
            width: `${width}px`,
            height: `${height}px`,
            transform: `translate(${translateX}px, ${translateY}px) scale(1)`,
          },
        });

        return { dataUrl, width, height };
      },
    }),
    [],
  );

  useRegisterExportTarget(exportTarget);

  const selectedNodes = React.useMemo(
    () => nodes.filter((node) => node.selected),
    [nodes],
  );
  const selectedEdges = React.useMemo(
    () => edges.filter((edge) => edge.selected),
    [edges],
  );

  const nodeEditCtx = React.useMemo(
    () => ({
      onCommitLabel: handleCommitNodeLabel,
      onResizeEnd: handleResizeEnd,
    }),
    [handleCommitNodeLabel, handleResizeEnd],
  );

  const edgeEditCtx = React.useMemo(
    () => ({
      onCommitEdgeLabel: handleCommitEdgeLabel,
    }),
    [handleCommitEdgeLabel],
  );

  const elementsPanel = React.useMemo(
    () => (
      <NodePalettePanel
        diagramType={diagramType}
        onInsertShape={handleInsertShape}
        onInsertTopicTemplate={
          diagramType === "concept-map" ? handleInsertTopicTemplate : undefined
        }
        onInsertIshikawa6M={
          diagramType === "ishikawa"
            ? () => requestTemplate("ishikawa-6m")
            : undefined
        }
        onInsertIshikawa4P={
          diagramType === "ishikawa"
            ? () => requestTemplate("ishikawa-4p")
            : undefined
        }
        onAddIshikawaCategory={
          diagramType === "ishikawa" ? handleAddIshikawaCategory : undefined
        }
        onInsertProcessBase={
          diagramType === "process"
            ? () => requestTemplate("process-base")
            : undefined
        }
      />
    ),
    [
      diagramType,
      handleInsertShape,
      handleInsertTopicTemplate,
      requestTemplate,
      handleAddIshikawaCategory,
    ],
  );

  const inspectorPanel = React.useMemo(
    () => (
      <NodeInspectorPanel
        diagramType={diagramType}
        selectedNodes={selectedNodes}
        selectedEdges={selectedEdges}
        canvasSettings={canvasSettings}
        onUpdateCanvasSettings={handleUpdateCanvasSettings}
        onUpdateNodeData={handleUpdateNodeData}
        onUpdateEdgeData={handleUpdateEdgeData}
        onDuplicateSelected={handleDuplicateSelected}
        onDeleteSelected={handleDeleteSelected}
      />
    ),
    [
      diagramType,
      selectedNodes,
      selectedEdges,
      canvasSettings,
      handleUpdateCanvasSettings,
      handleUpdateNodeData,
      handleUpdateEdgeData,
      handleDuplicateSelected,
      handleDeleteSelected,
    ],
  );

  const canvasArea = React.useMemo(
    () => (
      <div
        ref={wrapperRef}
        className="h-full w-full overflow-hidden rounded-xl border border-border bg-white shadow-2xs"
      >
        <StudyNodeEditContext.Provider value={nodeEditCtx}>
          <StudyEdgeEditContext.Provider value={edgeEditCtx}>
            <ReactFlow
              nodes={nodes}
              edges={edges}
              nodeTypes={nodeTypes}
              edgeTypes={edgeTypes}
              connectionMode={ConnectionMode.Loose}
              snapToGrid={canvasSettings.snapToGrid}
              snapGrid={[16, 16]}
              fitView
              deleteKeyCode={null}
              onNodesChange={onNodesChange}
              onEdgesChange={onEdgesChange}
              onConnect={onConnect}
              onNodeDragStop={() => {
                pushSnapshot({
                  nodes: nodesRef.current,
                  edges: edgesRef.current,
                });
                persistCurrent(nodesRef.current, edgesRef.current);
              }}
              onDragOver={onDragOver}
              onDrop={onDrop}
              proOptions={{ hideAttribution: true }}
            >
              {canvasSettings.showGrid ? (
                <Background
                  variant={BackgroundVariant.Dots}
                  gap={16}
                  size={1.2}
                  color="#cbd5e1"
                />
              ) : null}
              <Controls
                showInteractive={false}
                className="!rounded-lg !border !border-border !bg-card !shadow-sm"
              />
              <MiniMap
                pannable
                zoomable
                className="!hidden !rounded-lg !border !border-border !bg-card/95 !shadow-sm lg:!block"
              />
            </ReactFlow>
          </StudyEdgeEditContext.Provider>
        </StudyNodeEditContext.Provider>
      </div>
    ),
    [
      nodes,
      edges,
      canvasSettings.showGrid,
      canvasSettings.snapToGrid,
      nodeEditCtx,
      edgeEditCtx,
      onNodesChange,
      onEdgesChange,
      onConnect,
      onDragOver,
      onDrop,
      pushSnapshot,
      persistCurrent,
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
    <AlertDialog
      open={Boolean(pendingTemplate)}
      onOpenChange={(open) => {
        if (!open) setPendingTemplate(null);
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>¿Reemplazar diagrama actual?</AlertDialogTitle>
          <AlertDialogDescription>
            El lienzo ya contiene elementos. Si aplicas esta plantilla rápida,
            se reemplazará el diagrama actual (puedes revertirlo con Deshacer).
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancelar</AlertDialogCancel>
          <AlertDialogAction
            onClick={() => {
              if (pendingTemplate) {
                applyTemplateNow(pendingTemplate);
                setPendingTemplate(null);
              }
            }}
          >
            Sí, aplicar plantilla
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export function NodeDiagramWorkspace(props: NodeDiagramInnerProps) {
  return (
    <ReactFlowProvider>
      <NodeDiagramInner {...props} />
    </ReactFlowProvider>
  );
}
