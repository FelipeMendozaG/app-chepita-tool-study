import {
  createEdgeBetweenNodes,
  createNodeFromShape,
} from "@/lib/node-engine/diagram-templates";
import type { AppFlowEdge, AppFlowNode } from "@/lib/node-engine/node-types";

interface IshikawaCategorySpec {
  title: string;
  causes: [string, string];
  color: string;
  bg: string;
}

const SIX_M_CATEGORIES: IshikawaCategorySpec[] = [
  {
    title: "Método",
    causes: ["Procedimiento confuso", "Falta de estándar"],
    color: "#2563eb",
    bg: "#eff6ff",
  },
  {
    title: "Maquinaria",
    causes: ["Equipo desactualizado", "Falta mantenimiento"],
    color: "#0284c7",
    bg: "#f0f9ff",
  },
  {
    title: "Mano de Obra",
    causes: ["Capacitación insuficiente", "Sobrecarga laboral"],
    color: "#7c3aed",
    bg: "#f5f3ff",
  },
  {
    title: "Materiales",
    causes: ["Insumos defectuosos", "Retraso en entrega"],
    color: "#059669",
    bg: "#ecfdf5",
  },
  {
    title: "Medición",
    causes: ["Indicadores imprecisos", "Sin seguimiento"],
    color: "#d97706",
    bg: "#fffbeb",
  },
  {
    title: "Medio Ambiente",
    causes: ["Ruido o iluminación", "Espacio reducido"],
    color: "#e11d48",
    bg: "#fff1f2",
  },
];

const FOUR_P_CATEGORIES: IshikawaCategorySpec[] = [
  {
    title: "Personas",
    causes: ["Roles poco claros", "Falta capacitación"],
    color: "#2563eb",
    bg: "#eff6ff",
  },
  {
    title: "Procesos",
    causes: ["Pasos redundantes", "Cuellos de botella"],
    color: "#7c3aed",
    bg: "#f5f3ff",
  },
  {
    title: "Políticas",
    causes: ["Reglas desactualizadas", "Aprobación lenta"],
    color: "#059669",
    bg: "#ecfdf5",
  },
  {
    title: "Planta / Tecnología",
    causes: ["Herramienta lenta", "Fallos de red"],
    color: "#d97706",
    bg: "#fffbeb",
  },
];

function buildIshikawaStructure(
  categories: IshikawaCategorySpec[],
  headTitle: string,
): { nodes: AppFlowNode[]; edges: AppFlowEdge[] } {
  const nodes: AppFlowNode[] = [];
  const edges: AppFlowEdge[] = [];

  const spineY = 260;
  const tail = createNodeFromShape("ishikawa-tail", { x: 40, y: spineY - 12 });
  nodes.push(tail);

  const pairsCount = Math.ceil(categories.length / 2);
  const spacingX = 270;
  const startSpineX = 240;

  const anchors: AppFlowNode[] = [];
  for (let i = 0; i < pairsCount; i++) {
    const anchor = createNodeFromShape("ishikawa-tail", {
      x: startSpineX + i * spacingX,
      y: spineY - 12,
    });
    anchors.push(anchor);
    nodes.push(anchor);
  }

  const headX = startSpineX + pairsCount * spacingX + 30;
  const head = createNodeFromShape(
    "ishikawa-head",
    { x: headX, y: spineY - 55 },
    headTitle,
  );
  nodes.push(head);

  // Espina central horizontal
  let prevSpineId = tail.id;
  for (const anchor of anchors) {
    edges.push(
      createEdgeBetweenNodes(
        prevSpineId,
        anchor.id,
        "right-source",
        "left-target",
        "straight",
        "",
        { color: "#334155", strokeWidth: 3, arrowDirection: "none" },
      ),
    );
    prevSpineId = anchor.id;
  }
  edges.push(
    createEdgeBetweenNodes(
      prevSpineId,
      head.id,
      "right-source",
      "left-target",
      "straight",
      "",
      { color: "#dc2626", strokeWidth: 3.5, arrowDirection: "end" },
    ),
  );

  // Categorías alternando arriba (par) y abajo (impar)
  categories.forEach((cat, index) => {
    const pairIndex = Math.floor(index / 2);
    const anchor = anchors[pairIndex];
    const isTop = index % 2 === 0;
    const catX = anchor.position.x - 120;
    const catY = isTop ? 36 : 430;

    const categoryNode = createNodeFromShape(
      "ishikawa-category",
      { x: catX, y: catY },
      cat.title,
      {
        backgroundColor: cat.bg,
        borderColor: cat.color,
        textColor: "#0f172a",
      },
    );
    nodes.push(categoryNode);

    edges.push(
      createEdgeBetweenNodes(
        categoryNode.id,
        anchor.id,
        isTop ? "bottom-source" : "top-source",
        isTop ? "top-target" : "bottom-target",
        "straight",
        "",
        { color: cat.color, strokeWidth: 2.5, arrowDirection: "end" },
      ),
    );

    // 2 causas primarias por categoría
    cat.causes.forEach((causeLabel, causeIdx) => {
      const causeY = isTop ? 120 + causeIdx * 58 : 316 + causeIdx * 58;
      const causeNode = createNodeFromShape(
        "ishikawa-cause",
        { x: catX - 105, y: causeY },
        causeLabel,
        { borderColor: cat.color },
      );
      nodes.push(causeNode);
      edges.push(
        createEdgeBetweenNodes(
          causeNode.id,
          categoryNode.id,
          "right-source",
          "left-target",
          "straight",
          "",
          { color: cat.color, strokeWidth: 1.5, arrowDirection: "end" },
        ),
      );
    });
  });

  return { nodes, edges };
}

export function createIshikawa6MTemplate(): {
  nodes: AppFlowNode[];
  edges: AppFlowEdge[];
} {
  return buildIshikawaStructure(SIX_M_CATEGORIES, "Problema / Efecto");
}

export function createIshikawa4PTemplate(): {
  nodes: AppFlowNode[];
  edges: AppFlowEdge[];
} {
  return buildIshikawaStructure(FOUR_P_CATEGORIES, "Problema del Servicio");
}

/**
 * Inserta una nueva categoría alternando arriba/abajo y la conecta a la espina central si existe.
 */
export function createNextIshikawaCategory(
  existingNodes: AppFlowNode[],
  existingEdges: AppFlowEdge[],
): { nodes: AppFlowNode[]; edges: AppFlowEdge[] } {
  const existingCategories = existingNodes.filter(
    (node) => node.data.shape === "ishikawa-category",
  );
  const count = existingCategories.length;
  const isTop = count % 2 === 0;

  const head = existingNodes.find((n) => n.data.shape === "ishikawa-head");
  const anchors = existingNodes.filter(
    (n) => n.data.shape === "ishikawa-tail",
  );

  const spineY = head
    ? head.position.y + 55
    : anchors[0]
      ? anchors[0].position.y + 12
      : 260;

  const maxCatX = existingCategories.reduce(
    (max, node) => Math.max(max, node.position.x),
    120,
  );
  const newX = existingCategories.length === 0 ? 180 : maxCatX + 190;
  const newY = isTop ? Math.max(20, spineY - 220) : spineY + 170;

  const newCategory = createNodeFromShape(
    "ishikawa-category",
    { x: newX, y: newY },
    `Categoría ${count + 1}`,
  );

  const newNodes: AppFlowNode[] = [...existingNodes, newCategory];
  const newEdges: AppFlowEdge[] = [...existingEdges];

  // Conectar al ancla más cercana en X o crear una nueva ancla conectada a la cabeza
  const targetAnchor =
    anchors.length > 0
      ? anchors.reduce((closest, curr) =>
          Math.abs(curr.position.x - newX) < Math.abs(closest.position.x - newX)
            ? curr
            : closest,
        )
      : head;

  if (targetAnchor) {
    newEdges.push(
      createEdgeBetweenNodes(
        newCategory.id,
        targetAnchor.id,
        isTop ? "bottom-source" : "top-source",
        isTop ? "top-target" : "bottom-target",
        "straight",
        "",
        { color: "#2563eb", strokeWidth: 2.5, arrowDirection: "end" },
      ),
    );
  }

  return { nodes: newNodes, edges: newEdges };
}
