import {
  createEdgeBetweenNodes,
  createNodeFromShape,
} from "@/lib/node-engine/diagram-templates";
import type { AppFlowEdge, AppFlowNode } from "@/lib/node-engine/node-types";

/**
 * Genera un flujo de proceso base de 3 etapas con Contenedores de Fase / Carril en capa de fondo.
 */
export function createBasicProcessTemplate(): {
  nodes: AppFlowNode[];
  edges: AppFlowEdge[];
} {
  const lane1 = createNodeFromShape(
    "swimlane",
    { x: 40, y: 40 },
    "Etapa 1: Solicitud",
    { headerColor: "#dbeafe", backgroundColor: "#eff6ff", borderColor: "#93c5fd" },
  );
  lane1.width = 270;
  lane1.height = 420;
  lane1.style = { width: 270, height: 420 };

  const lane2 = createNodeFromShape(
    "swimlane",
    { x: 330, y: 40 },
    "Etapa 2: Validación",
    { headerColor: "#fef3c7", backgroundColor: "#fffbeb", borderColor: "#fcd34d" },
  );
  lane2.width = 290;
  lane2.height = 420;
  lane2.style = { width: 290, height: 420 };

  const lane3 = createNodeFromShape(
    "swimlane",
    { x: 640, y: 40 },
    "Etapa 3: Cierre y Entrega",
    { headerColor: "#dcfce7", backgroundColor: "#f0fdf4", borderColor: "#86efac" },
  );
  lane3.width = 270;
  lane3.height = 420;
  lane3.style = { width: 270, height: 420 };

  const start = createNodeFromShape(
    "flow-start-end",
    { x: 93, y: 115 },
    "Inicio",
    { backgroundColor: "#dcfce7", borderColor: "#16a34a", textColor: "#14532d" },
  );
  const task1 = createNodeFromShape(
    "flow-process",
    { x: 85, y: 215 },
    "Registrar solicitud",
  );
  const doc1 = createNodeFromShape(
    "document",
    { x: 87, y: 325 },
    "Formulario",
  );

  const decision = createNodeFromShape(
    "flow-decision",
    { x: 387, y: 190 },
    "¿Datos válidos?",
  );
  const db = createNodeFromShape(
    "database",
    { x: 397, y: 335 },
    "Guardar registro",
  );

  const subprocess = createNodeFromShape(
    "subprocess",
    { x: 683, y: 214 },
    "Generar entrega",
  );
  const end = createNodeFromShape(
    "flow-start-end",
    { x: 693, y: 340 },
    "Fin",
    { backgroundColor: "#fee2e2", borderColor: "#dc2626", textColor: "#7f1d1d" },
  );

  const nodes: AppFlowNode[] = [
    lane1,
    lane2,
    lane3,
    start,
    task1,
    doc1,
    decision,
    db,
    subprocess,
    end,
  ];

  const edges: AppFlowEdge[] = [
    createEdgeBetweenNodes(start.id, task1.id, "bottom-source", "top-target", "step"),
    createEdgeBetweenNodes(task1.id, doc1.id, "bottom-source", "top-target", "step"),
    createEdgeBetweenNodes(task1.id, decision.id, "right-source", "left-target", "step"),
    createEdgeBetweenNodes(
      decision.id,
      db.id,
      "bottom-source",
      "top-target",
      "step",
      "Registrar",
    ),
    createEdgeBetweenNodes(
      decision.id,
      subprocess.id,
      "right-source",
      "left-target",
      "step",
      "Sí",
    ),
    createEdgeBetweenNodes(subprocess.id, end.id, "bottom-source", "top-target", "step"),
  ];

  return { nodes, edges };
}
