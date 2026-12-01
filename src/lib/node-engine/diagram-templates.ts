import type { DiagramTypeId } from "@/lib/diagram-types";
import {
  SHAPE_PRESETS,
  type AppFlowEdge,
  type AppFlowNode,
  type CanvasSettings,
  type NodeDiagramData,
  type StudyEdgeData,
  type StudyNodeData,
  type StudyNodeShape,
} from "@/lib/node-engine/node-types";

export function getDefaultCanvasSettings(
  diagramType: DiagramTypeId,
): CanvasSettings {
  return {
    showGrid: true,
    snapToGrid: false,
    defaultEdgeType:
      diagramType === "flowchart" || diagramType === "process"
        ? "step"
        : diagramType === "ishikawa"
          ? "straight"
          : "bezier",
  };
}

export function createNodeFromShape(
  shape: StudyNodeShape,
  position: { x: number; y: number },
  overrideLabel?: string,
  overridePatch?: Partial<StudyNodeData>,
): AppFlowNode {
  const preset = SHAPE_PRESETS[shape];
  const isSwimlane = shape === "swimlane";

  return {
    id: crypto.randomUUID(),
    type: isSwimlane ? "swimlaneNode" : "studyNode",
    zIndex: isSwimlane ? -1 : 1,
    position,
    width: preset.defaultWidth,
    height: preset.defaultHeight,
    style: {
      width: preset.defaultWidth,
      height: preset.defaultHeight,
    },
    data: {
      label: overrideLabel ?? preset.defaultText,
      shape,
      backgroundColor: preset.backgroundColor,
      borderColor: preset.borderColor,
      borderWidth: 2,
      textColor: preset.textColor,
      fontSize: preset.fontSize,
      textAlign: "center",
      ...(preset.headerColor ? { headerColor: preset.headerColor } : {}),
      ...overridePatch,
    },
  };
}

export function createEdgeBetweenNodes(
  source: string,
  target: string,
  sourceHandle: string | null | undefined,
  targetHandle: string | null | undefined,
  defaultEdgeType: CanvasSettings["defaultEdgeType"],
  label = "",
  overridePatch?: Partial<StudyEdgeData>,
): AppFlowEdge {
  const data: StudyEdgeData = {
    label,
    edgeType: defaultEdgeType,
    lineStyle: "solid",
    arrowDirection: "end",
    color: "#64748b",
    strokeWidth: 2,
    ...overridePatch,
  };
  return {
    id: crypto.randomUUID(),
    type: "studyEdge",
    source,
    target,
    sourceHandle: sourceHandle ?? null,
    targetHandle: targetHandle ?? null,
    data,
  };
}

/**
 * Crea 1 concepto central con 3 ramas conectadas en torno al punto indicado.
 */
export function createConceptMapTopicTemplate(
  center: { x: number; y: number },
  defaultEdgeType: CanvasSettings["defaultEdgeType"],
): { nodes: AppFlowNode[]; edges: AppFlowEdge[] } {
  const central = createNodeFromShape(
    "main-concept",
    { x: center.x - 105, y: center.y - 110 },
    "Tema Principal",
  );
  const branch1 = createNodeFromShape(
    "secondary-concept",
    { x: center.x - 320, y: center.y + 45 },
    "Subtema 1",
  );
  const branch2 = createNodeFromShape(
    "secondary-concept",
    { x: center.x - 90, y: center.y + 70 },
    "Subtema 2",
  );
  const branch3 = createNodeFromShape(
    "secondary-concept",
    { x: center.x + 140, y: center.y + 45 },
    "Subtema 3",
  );

  const edges: AppFlowEdge[] = [
    createEdgeBetweenNodes(
      central.id,
      branch1.id,
      "bottom-source",
      "top-target",
      defaultEdgeType,
      "incluye",
    ),
    createEdgeBetweenNodes(
      central.id,
      branch2.id,
      "bottom-source",
      "top-target",
      defaultEdgeType,
      "se divide en",
    ),
    createEdgeBetweenNodes(
      central.id,
      branch3.id,
      "bottom-source",
      "top-target",
      defaultEdgeType,
      "explica",
    ),
  ];

  return {
    nodes: [central, branch1, branch2, branch3],
    edges,
  };
}

export function normalizeNodeDiagramData(
  raw: Record<string, unknown>,
  diagramType: DiagramTypeId,
): {
  initialized: boolean;
  nodes: AppFlowNode[];
  edges: AppFlowEdge[];
  canvasSettings: CanvasSettings;
} {
  const defaults = getDefaultCanvasSettings(diagramType);

  const rawSettings =
    typeof raw.canvasSettings === "object" && raw.canvasSettings !== null
      ? (raw.canvasSettings as Partial<CanvasSettings>)
      : {};

  const canvasSettings: CanvasSettings = {
    showGrid:
      typeof rawSettings.showGrid === "boolean"
        ? rawSettings.showGrid
        : defaults.showGrid,
    snapToGrid:
      typeof rawSettings.snapToGrid === "boolean"
        ? rawSettings.snapToGrid
        : defaults.snapToGrid,
    defaultEdgeType:
      rawSettings.defaultEdgeType === "bezier" ||
      rawSettings.defaultEdgeType === "step" ||
      rawSettings.defaultEdgeType === "straight"
        ? rawSettings.defaultEdgeType
        : defaults.defaultEdgeType,
  };

  const nodes: AppFlowNode[] = Array.isArray(raw.nodes)
    ? raw.nodes
        .filter(
          (item): item is Record<string, unknown> =>
            typeof item === "object" && item !== null,
        )
        .map((item) => {
          const width = typeof item.width === "number" ? item.width : 180;
          const height = typeof item.height === "number" ? item.height : 64;
          const pos =
            typeof item.position === "object" && item.position !== null
              ? (item.position as { x?: number; y?: number })
              : {};
          const rawData: Partial<StudyNodeData> =
            typeof item.data === "object" && item.data !== null
              ? (item.data as Partial<StudyNodeData>)
              : {};
          const shape =
            rawData.shape && rawData.shape in SHAPE_PRESETS
              ? rawData.shape
              : "secondary-concept";
          const preset = SHAPE_PRESETS[shape];
          const isSwimlane = shape === "swimlane";

          return {
            id: typeof item.id === "string" ? item.id : crypto.randomUUID(),
            type: isSwimlane ? "swimlaneNode" : "studyNode",
            zIndex:
              typeof item.zIndex === "number"
                ? item.zIndex
                : isSwimlane
                  ? -1
                  : 1,
            position: {
              x: typeof pos.x === "number" ? pos.x : 100,
              y: typeof pos.y === "number" ? pos.y : 100,
            },
            width,
            height,
            style: { width, height },
            data: {
              label:
                typeof rawData.label === "string"
                  ? rawData.label
                  : preset.defaultText,
              shape,
              backgroundColor:
                typeof rawData.backgroundColor === "string"
                  ? rawData.backgroundColor
                  : preset.backgroundColor,
              borderColor:
                typeof rawData.borderColor === "string"
                  ? rawData.borderColor
                  : preset.borderColor,
              borderWidth:
                typeof rawData.borderWidth === "number"
                  ? rawData.borderWidth
                  : 2,
              textColor:
                typeof rawData.textColor === "string"
                  ? rawData.textColor
                  : preset.textColor,
              fontSize:
                typeof rawData.fontSize === "number"
                  ? rawData.fontSize
                  : preset.fontSize,
              textAlign:
                rawData.textAlign === "left" ||
                rawData.textAlign === "center" ||
                rawData.textAlign === "right"
                  ? rawData.textAlign
                  : "center",
              ...(typeof rawData.headerColor === "string"
                ? { headerColor: rawData.headerColor }
                : preset.headerColor
                  ? { headerColor: preset.headerColor }
                  : {}),
            },
          };
        })
    : [];

  const edges: AppFlowEdge[] = Array.isArray(raw.edges)
    ? raw.edges
        .filter(
          (item): item is Record<string, unknown> =>
            typeof item === "object" &&
            item !== null &&
            typeof item.source === "string" &&
            typeof item.target === "string",
        )
        .map((item) => {
          const rawData =
            typeof item.data === "object" && item.data !== null
              ? (item.data as Partial<StudyEdgeData>)
              : {};
          return {
            id: typeof item.id === "string" ? item.id : crypto.randomUUID(),
            type: "studyEdge",
            source: item.source as string,
            target: item.target as string,
            sourceHandle:
              typeof item.sourceHandle === "string" ? item.sourceHandle : null,
            targetHandle:
              typeof item.targetHandle === "string" ? item.targetHandle : null,
            data: {
              label: typeof rawData.label === "string" ? rawData.label : "",
              edgeType:
                rawData.edgeType === "bezier" ||
                rawData.edgeType === "step" ||
                rawData.edgeType === "straight"
                  ? rawData.edgeType
                  : canvasSettings.defaultEdgeType,
              lineStyle: rawData.lineStyle === "dashed" ? "dashed" : "solid",
              arrowDirection:
                rawData.arrowDirection === "none" ||
                rawData.arrowDirection === "end" ||
                rawData.arrowDirection === "both"
                  ? rawData.arrowDirection
                  : "end",
              color:
                typeof rawData.color === "string" ? rawData.color : "#64748b",
              strokeWidth:
                typeof rawData.strokeWidth === "number"
                  ? rawData.strokeWidth
                  : 2,
            },
          };
        })
    : [];

  const initialized = Boolean(raw.initialized) || nodes.length > 0;

  return { initialized, nodes, edges, canvasSettings };
}

export function serializeNodeDiagramData(
  nodes: AppFlowNode[],
  edges: AppFlowEdge[],
  canvasSettings: CanvasSettings,
): NodeDiagramData {
  return {
    version: 1,
    initialized: true,
    nodes: nodes.map((node) => ({
      id: node.id,
      type: node.type === "swimlaneNode" ? "swimlaneNode" : "studyNode",
      zIndex: node.zIndex ?? (node.data.shape === "swimlane" ? -1 : 1),
      position: { x: node.position.x, y: node.position.y },
      width:
        node.measured?.width ??
        node.width ??
        (typeof node.style?.width === "number" ? node.style.width : 180),
      height:
        node.measured?.height ??
        node.height ??
        (typeof node.style?.height === "number" ? node.style.height : 64),
      data: { ...node.data },
    })),
    edges: edges.map((edge) => ({
      id: edge.id,
      source: edge.source,
      target: edge.target,
      sourceHandle: edge.sourceHandle ?? null,
      targetHandle: edge.targetHandle ?? null,
      data: edge.data ?? {
        label: "",
        edgeType: canvasSettings.defaultEdgeType,
        lineStyle: "solid",
        arrowDirection: "end",
        color: "#64748b",
        strokeWidth: 2,
      },
    })),
    canvasSettings: { ...canvasSettings },
  };
}
