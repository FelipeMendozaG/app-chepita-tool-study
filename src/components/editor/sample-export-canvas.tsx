"use client";

import * as React from "react";
import { DIAGRAM_TYPES, type DiagramTypeId } from "@/lib/diagram-types";
import { useRegisterExportTarget } from "@/components/editor/export-context";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

interface SampleExportCanvasProps {
  projectTitle: string;
  diagramType: DiagramTypeId;
}

export function SampleExportCanvas({
  projectTitle,
  diagramType,
}: SampleExportCanvasProps) {
  const containerRef = React.useRef<HTMLDivElement | null>(null);
  const [exportElement, setExportElement] = React.useState<HTMLElement | null>(
    null,
  );

  const setRef = React.useCallback((node: HTMLDivElement | null) => {
    containerRef.current = node;
    setExportElement(node);
  }, []);

  const exportTarget = React.useMemo(
    () =>
      exportElement
        ? ({ kind: "dom", element: exportElement } as const)
        : null,
    [exportElement],
  );

  useRegisterExportTarget(exportTarget);

  const meta = DIAGRAM_TYPES[diagramType];
  const Icon = meta.icon;

  return (
    <div className="flex h-full w-full items-center justify-center overflow-auto">
      <div
        ref={setRef}
        className="relative w-full max-w-2xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
      >
        {/* Encabezado del diagrama de muestra */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Vista de muestra exportable
            </p>
            <h2 className="mt-0.5 text-lg font-bold text-slate-900 sm:text-xl">
              {projectTitle}
            </h2>
          </div>
          <Badge className={cn("font-medium", meta.badgeClassName)}>
            <Icon className="h-3.5 w-3.5" />
            {meta.label}
          </Badge>
        </div>

        {/* Gráfico vectorial simple + nodos de ejemplo con colores */}
        <div className="relative mt-6">
          <svg
            viewBox="0 0 600 180"
            className="h-auto w-full"
            role="img"
            aria-label="Diagrama vectorial de muestra"
          >
            <defs>
              <marker
                id="sample-arrow"
                markerWidth="8"
                markerHeight="8"
                refX="7"
                refY="4"
                orient="auto"
              >
                <path d="M0,0 L8,4 L0,8 Z" fill="#64748b" />
              </marker>
            </defs>

            {/* Conectores */}
            <path
              d="M 165 90 C 205 90, 205 42, 240 42"
              fill="none"
              stroke="#64748b"
              strokeWidth="2.2"
              markerEnd="url(#sample-arrow)"
            />
            <path
              d="M 165 90 C 205 90, 205 138, 240 138"
              fill="none"
              stroke="#64748b"
              strokeWidth="2.2"
              markerEnd="url(#sample-arrow)"
            />
            <path
              d="M 380 42 C 415 42, 415 90, 445 90"
              fill="none"
              stroke="#64748b"
              strokeWidth="2.2"
              markerEnd="url(#sample-arrow)"
            />
            <path
              d="M 380 138 C 415 138, 415 90, 445 90"
              fill="none"
              stroke="#64748b"
              strokeWidth="2.2"
              markerEnd="url(#sample-arrow)"
            />

            {/* Nodo raíz */}
            <rect
              x="16"
              y="60"
              width="148"
              height="60"
              rx="12"
              fill="#eff6ff"
              stroke="#3b82f6"
              strokeWidth="2"
            />
            <text
              x="90"
              y="86"
              textAnchor="middle"
              fill="#1e3a8a"
              fontSize="13"
              fontWeight="700"
            >
              Tema Central
            </text>
            <text
              x="90"
              y="104"
              textAnchor="middle"
              fill="#3b82f6"
              fontSize="11"
            >
              Idea principal
            </text>

            {/* Nodo rama 1 */}
            <rect
              x="244"
              y="14"
              width="136"
              height="56"
              rx="12"
              fill="#ecfdf5"
              stroke="#10b981"
              strokeWidth="2"
            />
            <text
              x="312"
              y="39"
              textAnchor="middle"
              fill="#065f46"
              fontSize="13"
              fontWeight="700"
            >
              Concepto A
            </text>
            <text
              x="312"
              y="55"
              textAnchor="middle"
              fill="#059669"
              fontSize="11"
            >
              Estructura clave
            </text>

            {/* Nodo rama 2 */}
            <rect
              x="244"
              y="110"
              width="136"
              height="56"
              rx="12"
              fill="#fffbeb"
              stroke="#f59e0b"
              strokeWidth="2"
            />
            <text
              x="312"
              y="135"
              textAnchor="middle"
              fill="#92400e"
              fontSize="13"
              fontWeight="700"
            >
              Concepto B
            </text>
            <text
              x="312"
              y="151"
              textAnchor="middle"
              fill="#d97706"
              fontSize="11"
            >
              Relación causal
            </text>

            {/* Nodo resultado */}
            <rect
              x="448"
              y="60"
              width="136"
              height="60"
              rx="12"
              fill="#f5f3ff"
              stroke="#8b5cf6"
              strokeWidth="2"
            />
            <text
              x="516"
              y="86"
              textAnchor="middle"
              fill="#4c1d95"
              fontSize="13"
              fontWeight="700"
            >
              Síntesis Final
            </text>
            <text
              x="516"
              y="104"
              textAnchor="middle"
              fill="#7c3aed"
              fontSize="11"
            >
              Listo para exportar
            </text>
          </svg>
        </div>
      </div>
    </div>
  );
}
