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

export type IshikawaShape =
  | "ishikawa-head"
  | "ishikawa-tail"
  | "ishikawa-category"
  | "ishikawa-cause"
  | "ishikawa-subcause"
  | "note";

export type ProcessShape =
  | "flow-start-end"
  | "flow-process"
  | "subprocess"
  | "flow-decision"
  | "document"
  | "database"
  | "delay"
  | "manual-op"
  | "swimlane"
  | "note";

export type StudyNodeShape =
  | ConceptMapShape
  | FlowchartShape
  | IshikawaShape
  | ProcessShape;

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
  headerColor?: string;
}

export interface StudyEdgeData extends Record<string, unknown> {
  label: string;
  edgeType: StudyEdgeType;
  lineStyle: StudyEdgeLineStyle;
  arrowDirection: StudyEdgeArrowDirection;
  color: string;
  strokeWidth: number;
}

export type AppFlowNode = Node<StudyNodeData, "studyNode" | "swimlaneNode">;
export type AppFlowEdge = Edge<StudyEdgeData, "studyEdge">;

export interface CanvasSettings {
  showGrid: boolean;
  snapToGrid: boolean;
  defaultEdgeType: StudyEdgeType;
}

export interface SerializedStudyNode {
  id: string;
  type?: "studyNode" | "swimlaneNode";
  zIndex?: number;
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
  initialized?: boolean;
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
  headerColor?: string;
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
    label: "Proceso / Actividad",
    description: "Acción u operación estándar",
    defaultText: "Actividad",
    defaultWidth: 180,
    defaultHeight: 64,
    backgroundColor: "#eff6ff",
    borderColor: "#3b82f6",
    textColor: "#1e3a8a",
    fontSize: 14,
  },
  "flow-decision": {
    shape: "flow-decision",
    label: "Decisión / Compuerta",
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
  "ishikawa-head": {
    shape: "ishikawa-head",
    label: "Cabeza de Problema (Efecto)",
    description: "Efecto o problema principal",
    defaultText: "Problema / Efecto",
    defaultWidth: 210,
    defaultHeight: 110,
    backgroundColor: "#fee2e2",
    borderColor: "#dc2626",
    textColor: "#7f1d1d",
    fontSize: 15,
    headerColor: "#fecaca",
  },
  "ishikawa-tail": {
    shape: "ishikawa-tail",
    label: "Ancla de Espina Central",
    description: "Punto movible de la espina",
    defaultText: "",
    defaultWidth: 24,
    defaultHeight: 24,
    backgroundColor: "#334155",
    borderColor: "#1e293b",
    textColor: "#ffffff",
    fontSize: 11,
  },
  "ishikawa-category": {
    shape: "ishikawa-category",
    label: "Categoría / Espina Principal",
    description: "Rama principal (ej. Método, Personas)",
    defaultText: "Categoría",
    defaultWidth: 168,
    defaultHeight: 54,
    backgroundColor: "#eff6ff",
    borderColor: "#2563eb",
    textColor: "#1e3a8a",
    fontSize: 14,
  },
  "ishikawa-cause": {
    shape: "ishikawa-cause",
    label: "Causa Primaria",
    description: "Causa directa de la categoría",
    defaultText: "Causa primaria",
    defaultWidth: 152,
    defaultHeight: 44,
    backgroundColor: "#ffffff",
    borderColor: "#64748b",
    textColor: "#0f172a",
    fontSize: 13,
  },
  "ishikawa-subcause": {
    shape: "ishikawa-subcause",
    label: "Subcausa",
    description: "Detalle o causa secundaria",
    defaultText: "Subcausa",
    defaultWidth: 136,
    defaultHeight: 38,
    backgroundColor: "#f8fafc",
    borderColor: "#94a3b8",
    textColor: "#334155",
    fontSize: 12,
  },
  subprocess: {
    shape: "subprocess",
    label: "Subproceso",
    description: "Proceso compuesto (doble borde)",
    defaultText: "Subproceso",
    defaultWidth: 184,
    defaultHeight: 66,
    backgroundColor: "#eef2ff",
    borderColor: "#4f46e5",
    textColor: "#312e81",
    fontSize: 14,
  },
  document: {
    shape: "document",
    label: "Documento / Entregable",
    description: "Registro o archivo con base ondulada",
    defaultText: "Documento",
    defaultWidth: 176,
    defaultHeight: 74,
    backgroundColor: "#ecfeff",
    borderColor: "#0891b2",
    textColor: "#164e63",
    fontSize: 13,
  },
  database: {
    shape: "database",
    label: "Base de Datos / Almacenamiento",
    description: "Repositorio o sistema de datos",
    defaultText: "Base de Datos",
    defaultWidth: 156,
    defaultHeight: 84,
    backgroundColor: "#f5f3ff",
    borderColor: "#7c3aed",
    textColor: "#4c1d95",
    fontSize: 13,
  },
  delay: {
    shape: "delay",
    label: "Espera / Demora",
    description: "Tiempo de espera en forma D",
    defaultText: "Espera",
    defaultWidth: 164,
    defaultHeight: 64,
    backgroundColor: "#fff7ed",
    borderColor: "#ea580c",
    textColor: "#7c2d12",
    fontSize: 13,
  },
  "manual-op": {
    shape: "manual-op",
    label: "Operación Manual",
    description: "Tarea manual (trapecio invertido)",
    defaultText: "Operación Manual",
    defaultWidth: 178,
    defaultHeight: 66,
    backgroundColor: "#fdf4ff",
    borderColor: "#c026d3",
    textColor: "#701a75",
    fontSize: 13,
  },
  swimlane: {
    shape: "swimlane",
    label: "Contenedor de Fase / Carril",
    description: "Carril de fondo para agrupar etapas",
    defaultText: "Fase / Responsable",
    defaultWidth: 300,
    defaultHeight: 420,
    backgroundColor: "#f8fafc",
    borderColor: "#94a3b8",
    textColor: "#0f172a",
    fontSize: 14,
    headerColor: "#e2e8f0",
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

export const ISHIKAWA_PALETTE: StudyNodeShape[] = [
  "ishikawa-head",
  "ishikawa-category",
  "ishikawa-cause",
  "ishikawa-subcause",
  "ishikawa-tail",
  "note",
];

export interface ProcessPaletteEntry {
  key: string;
  shape: StudyNodeShape;
  label: string;
  description: string;
  overrideLabel?: string;
  overrideColors?: {
    backgroundColor: string;
    borderColor: string;
    textColor: string;
  };
}

export const PROCESS_PALETTE_ENTRIES: ProcessPaletteEntry[] = [
  {
    key: "process-start",
    shape: "flow-start-end",
    label: "Evento Inicio",
    description: "Punto de arranque del proceso",
    overrideLabel: "Inicio",
    overrideColors: {
      backgroundColor: "#dcfce7",
      borderColor: "#16a34a",
      textColor: "#14532d",
    },
  },
  {
    key: "process-end",
    shape: "flow-start-end",
    label: "Evento Fin",
    description: "Cierre o resultado del proceso",
    overrideLabel: "Fin",
    overrideColors: {
      backgroundColor: "#fee2e2",
      borderColor: "#dc2626",
      textColor: "#7f1d1d",
    },
  },
  {
    key: "process-task",
    shape: "flow-process",
    label: "Actividad / Tarea",
    description: "Paso operativo del flujo",
  },
  {
    key: "subprocess",
    shape: "subprocess",
    label: "Subproceso",
    description: "Proceso compuesto (doble borde)",
  },
  {
    key: "flow-decision",
    shape: "flow-decision",
    label: "Decisión / Compuerta",
    description: "Evaluación de condición",
  },
  {
    key: "document",
    shape: "document",
    label: "Documento / Entregable",
    description: "Evidencia o archivo generado",
  },
  {
    key: "database",
    shape: "database",
    label: "Base de Datos",
    description: "Almacenamiento de información",
  },
  {
    key: "delay",
    shape: "delay",
    label: "Espera / Demora",
    description: "Pausa o tiempo de cola",
  },
  {
    key: "manual-op",
    shape: "manual-op",
    label: "Operación Manual",
    description: "Actividad realizada manualmente",
  },
  {
    key: "swimlane",
    shape: "swimlane",
    label: "Contenedor de Fase / Carril",
    description: "Agrupa etapas o responsables",
  },
];

export const PROCESS_SHAPES_FOR_INSPECTOR: StudyNodeShape[] = [
  "flow-start-end",
  "flow-process",
  "subprocess",
  "flow-decision",
  "document",
  "database",
  "delay",
  "manual-op",
  "swimlane",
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
