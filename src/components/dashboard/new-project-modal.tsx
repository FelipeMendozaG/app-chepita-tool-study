"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { Loader2, Plus } from "lucide-react";
import {
  DIAGRAM_TYPE_LIST,
  type DiagramTypeId,
} from "@/lib/diagram-types";
import { projectsRepository } from "@/lib/db/projects-repository";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

interface NewProjectModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultType?: DiagramTypeId;
}

function NewProjectForm({
  defaultType,
  onClose,
}: {
  defaultType: DiagramTypeId;
  onClose: () => void;
}) {
  const router = useRouter();
  const [title, setTitle] = React.useState("");
  const [selectedType, setSelectedType] =
    React.useState<DiagramTypeId>(defaultType);
  const [error, setError] = React.useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) {
      setError("Por favor, ingresa un título para tu proyecto.");
      return;
    }

    try {
      setIsSubmitting(true);
      setError(null);
      const created = await projectsRepository.createProject({
        title: trimmed,
        type: selectedType,
      });
      onClose();
      router.push(`/editor/${created.type}/${created.id}`);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudo guardar el proyecto en el almacenamiento local.",
      );
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="space-y-2">
        <label
          htmlFor="new-project-title"
          className="text-sm font-medium text-foreground"
        >
          Título del proyecto
        </label>
        <Input
          id="new-project-title"
          placeholder="Ej. Mapa de estudio — Sistemas Operativos"
          value={title}
          maxLength={120}
          autoFocus
          onChange={(event) => {
            setTitle(event.target.value);
            if (error) setError(null);
          }}
        />
        {error ? (
          <p className="text-xs font-medium text-destructive">{error}</p>
        ) : null}
      </div>

      <div className="space-y-2">
        <span className="text-sm font-medium text-foreground">
          Tipo de diagrama
        </span>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {DIAGRAM_TYPE_LIST.map((diagramType) => {
            const Icon = diagramType.icon;
            const isSelected = selectedType === diagramType.id;
            return (
              <button
                key={diagramType.id}
                type="button"
                onClick={() => setSelectedType(diagramType.id)}
                className={cn(
                  "flex items-start gap-3 rounded-xl border p-3 text-left transition-all cursor-pointer",
                  isSelected
                    ? "border-primary bg-primary/5 ring-2 ring-primary/20"
                    : "border-border bg-card hover:border-slate-300 hover:bg-slate-50/70",
                )}
              >
                <span
                  className={cn(
                    "mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg",
                    diagramType.accentClassName,
                  )}
                >
                  <Icon className="h-4 w-4" />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-medium text-foreground">
                    {diagramType.label}
                  </span>
                  <span className="mt-0.5 block text-xs text-muted-foreground line-clamp-2">
                    {diagramType.shortDescription}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <DialogFooter>
        <Button
          type="button"
          variant="outline"
          onClick={onClose}
          disabled={isSubmitting}
        >
          Cancelar
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Creando...
            </>
          ) : (
            <>
              <Plus className="h-4 w-4" />
              Crear proyecto
            </>
          )}
        </Button>
      </DialogFooter>
    </form>
  );
}

export function NewProjectModal({
  open,
  onOpenChange,
  defaultType = "concept-map",
}: NewProjectModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>Nuevo Proyecto</DialogTitle>
          <DialogDescription>
            Elige un nombre y el tipo de herramienta visual. Se guardará
            localmente en tu navegador.
          </DialogDescription>
        </DialogHeader>

        {open ? (
          <NewProjectForm
            key={defaultType}
            defaultType={defaultType}
            onClose={() => onOpenChange(false)}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
