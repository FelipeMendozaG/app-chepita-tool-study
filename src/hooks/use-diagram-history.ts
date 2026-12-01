"use client";

import * as React from "react";
import type { AppFlowEdge, AppFlowNode } from "@/lib/node-engine/node-types";

export interface DiagramSnapshot {
  nodes: AppFlowNode[];
  edges: AppFlowEdge[];
}

interface HistoryState {
  past: DiagramSnapshot[];
  present: DiagramSnapshot;
  future: DiagramSnapshot[];
}

const MAX_HISTORY = 50;

function cloneSnapshot(snapshot: DiagramSnapshot): DiagramSnapshot {
  return {
    nodes: snapshot.nodes.map((node) => ({
      ...node,
      position: { ...node.position },
      style: node.style ? { ...node.style } : undefined,
      data: { ...node.data },
    })),
    edges: snapshot.edges.map((edge) => ({
      ...edge,
      data: edge.data ? { ...edge.data } : undefined,
    })),
  };
}

export function useDiagramHistory(initial: DiagramSnapshot) {
  const [history, setHistory] = React.useState<HistoryState>(() => ({
    past: [],
    present: cloneSnapshot(initial),
    future: [],
  }));
  const historyRef = React.useRef<HistoryState>(history);

  const commitHistory = React.useCallback((next: HistoryState) => {
    historyRef.current = next;
    setHistory(next);
  }, []);

  const pushSnapshot = React.useCallback(
    (next: DiagramSnapshot) => {
      const prev = historyRef.current;
      const cloned = cloneSnapshot(next);
      commitHistory({
        past: [...prev.past.slice(-(MAX_HISTORY - 1)), prev.present],
        present: cloned,
        future: [],
      });
    },
    [commitHistory],
  );

  const undo = React.useCallback((): DiagramSnapshot | null => {
    const prev = historyRef.current;
    if (prev.past.length === 0) return null;
    const previous = prev.past[prev.past.length - 1];
    commitHistory({
      past: prev.past.slice(0, -1),
      present: previous,
      future: [prev.present, ...prev.future].slice(0, MAX_HISTORY),
    });
    return cloneSnapshot(previous);
  }, [commitHistory]);

  const redo = React.useCallback((): DiagramSnapshot | null => {
    const prev = historyRef.current;
    if (prev.future.length === 0) return null;
    const next = prev.future[0];
    commitHistory({
      past: [...prev.past, prev.present].slice(-MAX_HISTORY),
      present: next,
      future: prev.future.slice(1),
    });
    return cloneSnapshot(next);
  }, [commitHistory]);

  return {
    canUndo: history.past.length > 0,
    canRedo: history.future.length > 0,
    pushSnapshot,
    undo,
    redo,
  };
}
