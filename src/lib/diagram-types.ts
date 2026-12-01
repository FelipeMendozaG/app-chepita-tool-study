import {
  Network,
  Fish,
  GitBranch,
  Workflow,
  Palette,
  LayoutGrid,
  type LucideIcon,
} from "lucide-react";

export const DIAGRAM_TYPE_IDS = [
  "concept-map",
  "ishikawa",
  "flowchart",
  "process",
  "canva",
  "bmc",
] as const;

export type DiagramTypeId = (typeof DIAGRAM_TYPE_IDS)[number];

export interface DiagramTypeMeta {
  id: DiagramTypeId;
  label: string;
  shortDescription: string;
  badgeClassName: string;
  accentClassName: string;
  icon: LucideIcon;
}

export const DIAGRAM_TYPES: Record<DiagramTypeId, DiagramTypeMeta> = {
  "concept-map": {
    id: "concept-map",
    label: "Mapa Conceptual",
    shortDescription: "Organiza conceptos jerárquicos y relaciones con conectores.",
    badgeClassName:
      "bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100",
    accentClassName: "text-blue-600 bg-blue-50",
    icon: Network,
  },
  ishikawa: {
    id: "ishikawa",
    label: "Ishikawa",
    shortDescription: "Analiza causas raíz y efectos en espina de pescado.",
    badgeClassName:
      "bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100",
    accentClassName: "text-amber-600 bg-amber-50",
    icon: Fish,
  },
  flowchart: {
    id: "flowchart",
    label: "Diagrama de Flujo",
    shortDescription: "Modela decisiones, bifurcaciones y pasos secuenciales.",
    badgeClassName:
      "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100",
    accentClassName: "text-emerald-600 bg-emerald-50",
    icon: GitBranch,
  },
  process: {
    id: "process",
    label: "Diagrama de Proceso",
    shortDescription: "Documenta flujos operativos, actores y etapas clave.",
    badgeClassName:
      "bg-violet-50 text-violet-700 border-violet-200 hover:bg-violet-100",
    accentClassName: "text-violet-600 bg-violet-50",
    icon: Workflow,
  },
  canva: {
    id: "canva",
    label: "Canva",
    shortDescription: "Lienzo libre visual para composiciones, tarjetas e ideas.",
    badgeClassName:
      "bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100",
    accentClassName: "text-rose-600 bg-rose-50",
    icon: Palette,
  },
  bmc: {
    id: "bmc",
    label: "Modelo de Negocio (BMC)",
    shortDescription: "Estructura los 9 bloques del Business Model Canvas.",
    badgeClassName:
      "bg-cyan-50 text-cyan-800 border-cyan-200 hover:bg-cyan-100",
    accentClassName: "text-cyan-600 bg-cyan-50",
    icon: LayoutGrid,
  },
};

export const DIAGRAM_TYPE_LIST: DiagramTypeMeta[] = DIAGRAM_TYPE_IDS.map(
  (id) => DIAGRAM_TYPES[id],
);

export function isDiagramTypeId(value: string): value is DiagramTypeId {
  return (DIAGRAM_TYPE_IDS as readonly string[]).includes(value);
}
