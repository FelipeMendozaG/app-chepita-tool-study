"use client";

import { FolderPlus, SearchX } from "lucide-react";
import { DIAGRAM_TYPE_LIST, type DiagramTypeId } from "@/lib/diagram-types";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface EmptyStateProps {
  hasProjects: boolean;
  onCreateProject: (defaultType?: DiagramTypeId) => void;
  onResetFilters: () => void;
}

export function EmptyState({
  hasProjects,
  onCreateProject,
  onResetFilters,
}: EmptyStateProps) {
  if (hasProjects) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card px-6 py-14 text-center">
        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-secondary text-muted-foreground">
          <SearchX className="h-6 w-6" />
        </div>
        <h2 className="text-lg font-semibold text-foreground">
          No encontramos proyectos coincidentes
        </h2>
        <p className="mt-1 max-w-md text-sm text-muted-foreground">
          Prueba con otro término de búsqueda o limpia el filtro de tipo de
          herramienta para ver todos tus diagramas.
        </p>
        <Button onClick={onResetFilters} variant="outline" className="mt-5">
          Limpiar búsqueda y filtros
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card px-6 py-12 text-center">
      <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
        <FolderPlus className="h-7 w-7" />
      </div>
      <h2 className="text-xl font-semibold text-foreground">
        Aún no tienes proyectos guardados
      </h2>
      <p className="mt-1.5 max-w-lg text-sm text-muted-foreground">
        Todos tus diagramas se guardan de forma privada y automática en tu
        navegador. Crea tu primer proyecto eligiendo una herramienta:
      </p>

      <div className="mt-6 grid w-full max-w-2xl grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
        {DIAGRAM_TYPE_LIST.map((diagramType) => {
          const Icon = diagramType.icon;
          return (
            <button
              key={diagramType.id}
              type="button"
              onClick={() => onCreateProject(diagramType.id)}
              className="flex items-center gap-2.5 rounded-xl border border-border bg-background px-3.5 py-2.5 text-left text-sm font-medium text-foreground transition-colors hover:border-primary/40 hover:bg-primary/5 cursor-pointer"
            >
              <span
                className={cn(
                  "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg",
                  diagramType.accentClassName,
                )}
              >
                <Icon className="h-4 w-4" />
              </span>
              <span className="truncate">{diagramType.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
