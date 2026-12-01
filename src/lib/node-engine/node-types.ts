import type { Edge, Node } from "@xyflow/react";

export type ConceptMapShape =
  | "main-concept"
  | "secondary-concept"
  | "subconcept"
  | "note";

export type FlowchartShape =
  | "flow-start-end"
  | "flow-process"
  | "flow-decision"
  | "flow-io"
  | "flow-connector"
  | "note";

export type StudyNodeShape = ConceptMapShape | FlowchartShape;

export type StudyTextAlign = "left" | "center" | "right";
export type StudyEdgeType = "bezier" | "step" | "straight";
export type StudyEdgeLineStyle = "solid" | "dashed";
export type StudyEdgeArrowDirection = "none" | "end" | "both";

export interface StudyNodeData extends Record<string, unknown> {
  label: string;
  shape: StudyNodeShape;
  backgroundColor: string;
  borderColor: string;
  borderWidth: number;
  textColor: string;
  fontSize: number;
  textAlign: StudyTextAlign;
}

export interface StudyEdgeData extends Record<string, unknown> {
  label: string;
  edgeType: StudyEdgeType;
  lineStyle: StudyEdgeLineStyle;
  arrowDirection: StudyEdgeArrowDirection;
  color: string;
  strokeWidth: number;
}

export type AppFlowNode = Node<StudyNodeData, "studyNode">;
export type AppFlowEdge = Edge<StudyEdgeData, "studyEdge">;

export interface CanvasSettings {
  showGrid: boolean;
  snapToGrid: boolean;
  defaultEdgeType: StudyEdgeType;
}

export interface SerializedStudyNode {
  id: string;
  position: { x: number; y: number };
  width: number;
  height: number;
  data: StudyNodeData;
}

export interface SerializedStudyEdge {
  id: string;
  source: string;
  target: string;
  sourceHandle?: string | null;
  targetHandle?: string | null;
  data: StudyEdgeData;
}

export interface NodeDiagramData extends Record<string, unknown> {
  version: 1;
  nodes: SerializedStudyNode[];
  edges: SerializedStudyEdge[];
  canvasSettings: CanvasSettings;
}

export interface ShapePreset {
  shape: StudyNodeShape;
  label: string;
  description: string;
  defaultText: string;
  defaultWidth: number;
  defaultHeight: number;
  backgroundColor: string;
  borderColor: string;
  textColor: string;
  fontSize: number;
}

export const SHAPE_PRESETS: Record<StudyNodeShape, ShapePreset> = {
  "main-concept": {
    shape: "main-concept",
    label: "Concepto Principal",
    description: "Título destacado central",
    defaultText: "Concepto Principal",
    defaultWidth: 210,
    defaultHeight: 74,
    backgroundColor: "#dbeafe",
    borderColor: "#2563eb",
    textColor: "#1e3a8a",
    fontSize: 16,
  },
  "secondary-concept": {
    shape: "secondary-concept",
    label: "Concepto Secundario",
    description: "Bloque rectangular redondeado",
    defaultText: "Concepto Secundario",
    defaultWidth: 180,
    defaultHeight: 62,
    backgroundColor: "#ecfdf5",
    borderColor: "#10b981",
    textColor: "#065f46",
    fontSize: 14,
  },
  subconcept: {
    shape: "subconcept",
    label: "Subconcepto",
    description: "Píldora u óvalo de detalle",
    defaultText: "Subconcepto",
    defaultWidth: 156,
    defaultHeight: 52,
    backgroundColor: "#f5f3ff",
    borderColor: "#8b5cf6",
    textColor: "#4c1d95",
    fontSize: 13,
  },
  note: {
    shape: "note",
    label: "Nota / Ejemplo",
    description: "Anotación o ejemplo práctico",
    defaultText: "Nota o ejemplo",
    defaultWidth: 170,
    defaultHeight: 68,
    backgroundColor: "#fef9c3",
    borderColor: "#eab308",
    textColor: "#713f12",
    fontSize: 13,
  },
  "flow-start-end": {
    shape: "flow-start-end",
    label: "Inicio / Fin",
    description: "Terminal en óvalo / estadio",
    defaultText: "Inicio",
    defaultWidth: 164,
    defaultHeight: 56,
    backgroundColor: "#dcfce7",
    borderColor: "#16a34a",
    textColor: "#14532d",
    fontSize: 14,
  },
  "flow-process": {
    shape: "flow-process",
    label: "Proceso",
    description: "Acción u operación estándar",
    defaultText: "Proceso",
    defaultWidth: 180,
    defaultHeight: 64,
    backgroundColor: "#eff6ff",
    borderColor: "#3b82f6",
    textColor: "#1e3a8a",
    fontSize: 14,
  },
  "flow-decision": {
    shape: "flow-decision",
    label: "Decisión",
    description: "Bifurcación condicional (rombo)",
    defaultText: "¿Condición?",
    defaultWidth: 176,
    defaultHeight: 112,
    backgroundColor: "#fffbeb",
    borderColor: "#f59e0b",
    textColor: "#78350f",
    fontSize: 13,
  },
  "flow-io": {
    shape: "flow-io",
    label: "Entrada / Salida",
    description: "Lectura o salida (paralelogramo)",
    defaultText: "Entrada / Salida",
    defaultWidth: 186,
    defaultHeight: 64,
    backgroundColor: "#f0f9ff",
    borderColor: "#0284c7",
    textColor: "#0c4a6e",
    fontSize: 13,
  },
  "flow-connector": {
    shape: "flow-connector",
    label: "Conector / Referencia",
    description: "Enlace circular de flujo",
    defaultText: "A",
    defaultWidth: 68,
    defaultHeight: 68,
    backgroundColor: "#f1f5f9",
    borderColor: "#475569",
    textColor: "#0f172a",
    fontSize: 14,
  },
};

export const CONCEPT_MAP_PALETTE: StudyNodeShape[] = [
  "main-concept",
  "secondary-concept",
  "subconcept",
  "note",
];

export const FLOWCHART_PALETTE: StudyNodeShape[] = [
  "flow-start-end",
  "flow-process",
  "flow-decision",
  "flow-io",
  "flow-connector",
  "note",
];

export const QUICK_COLOR_PALETTE = [
  "#ffffff",
  "#dbeafe",
  "#dcfce7",
  "#fef9c3",
  "#ffe4e6",
  "#f3e8ff",
  "#e0f2fe",
  "#f1f5f9",
] as const;

export const QUICK_BORDER_PALETTE = [
  "#2563eb",
  "#16a34a",
  "#eab308",
  "#e11d48",
  "#7c3aed",
  "#0284c7",
  "#475569",
  "#0f172a",
] as const;
