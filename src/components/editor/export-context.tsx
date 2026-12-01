"use client";

import * as React from "react";
import type { ExportTarget } from "@/lib/export/export-types";

interface ExportRegistryContextValue {
  registerExportTarget: (
    target: ExportTarget | null,
    expectedPrevious?: ExportTarget | null,
  ) => void;
  getExportTarget: () => ExportTarget | null;
}

const ExportRegistryContext =
  React.createContext<ExportRegistryContextValue | null>(null);

export function ExportRegistryProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const targetRef = React.useRef<ExportTarget | null>(null);

  const registerExportTarget = React.useCallback(
    (target: ExportTarget | null, expectedPrevious?: ExportTarget | null) => {
      if (
        expectedPrevious !== undefined &&
        targetRef.current !== expectedPrevious
      ) {
        return;
      }
      targetRef.current = target;
    },
    [],
  );

  const getExportTarget = React.useCallback(() => targetRef.current, []);

  const value = React.useMemo(
    () => ({ registerExportTarget, getExportTarget }),
    [registerExportTarget, getExportTarget],
  );

  return (
    <ExportRegistryContext.Provider value={value}>
      {children}
    </ExportRegistryContext.Provider>
  );
}

export function useExportRegistry() {
  const ctx = React.useContext(ExportRegistryContext);
  if (!ctx) {
    throw new Error(
      "useExportRegistry debe usarse dentro de ExportRegistryProvider.",
    );
  }
  return ctx;
}

/**
 * Permite que cualquier motor de diagramación (React Flow, BMC, Konva o DOM)
 * registre su objetivo exportable automáticamente al montar.
 */
export function useRegisterExportTarget(target: ExportTarget | null) {
  const { registerExportTarget } = useExportRegistry();

  React.useEffect(() => {
    registerExportTarget(target);
    return () => {
      registerExportTarget(null, target);
    };
  }, [registerExportTarget, target]);
}
