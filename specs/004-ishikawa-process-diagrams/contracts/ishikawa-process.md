# Interface Contracts: Ishikawa & Process Extensions

**Feature**: `004-ishikawa-process-diagrams` | **Date**: 2026-12-01

## 1. Template Builders
- `src/lib/node-engine/ishikawa-templates.ts`:
  - `createIshikawaTemplate(variant: "6m" | "4p"): { nodes: AppFlowNode[]; edges: AppFlowEdge[] }`
  - `createNextIshikawaCategory(nodes: AppFlowNode[], edges: AppFlowEdge[]): { nodes: AppFlowNode[]; edges: AppFlowEdge[] }` (alternates top/bottom and connects to central spine if present)
- `src/lib/node-engine/process-templates.ts`:
  - `createProcessBaseTemplate(): { nodes: AppFlowNode[]; edges: AppFlowEdge[] }` (3 Swimlanes at `zIndex: -10` + connected process nodes)

## 2. EditorShell Routing Integration
`EditorShell` (`src/components/editor/editor-shell.tsx`) enables `NodeDiagramWorkspace` for:
- `"concept-map"`
- `"flowchart"`
- `"ishikawa"`
- `"process"`
