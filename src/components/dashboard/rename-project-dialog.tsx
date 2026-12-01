"use client";

import * as React from "react";
import { Loader2 } from "lucide-react";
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

interface RenameProjectDialogProps {
  open: boolean;
  initialTitle: string;
  onOpenChange: (open: boolean) => void;
  onConfirm: (newTitle: string) => Promise<void>;
}

function RenameProjectForm({
  initialTitle,
  onClose,
  onConfirm,
}: {
  initialTitle: string;
  onClose: () => void;
  onConfirm: (newTitle: string) => Promise<void>;
}) {
  const [title, setTitle] = React.useState(initialTitle);
  const [error, setError] = React.useState<string | null>(null);
  const [isSaving, setIsSaving] = React.useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = title.trim();
    if (!trimmed) {
      setError("El título no puede estar vacío.");
      return;
    }

    try {
      setIsSaving(true);
      setError(null);
      await onConfirm(trimmed);
      onClose();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudo renombrar el proyecto.",
      );
      setIsSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Input
          value={title}
          maxLength={120}
          autoFocus
          placeholder="Título del proyecto"
          onChange={(event) => {
            setTitle(event.target.value);
            if (error) setError(null);
          }}
        />
        {error ? (
          <p className="text-xs font-medium text-destructive">{error}</p>
        ) : null}
      </div>

      <DialogFooter>
        <Button
          type="button"
          variant="outline"
          onClick={onClose}
          disabled={isSaving}
        >
          Cancelar
        </Button>
        <Button type="submit" disabled={isSaving}>
          {isSaving ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Guardando...
            </>
          ) : (
            "Guardar nombre"
          )}
        </Button>
      </DialogFooter>
    </form>
  );
}

export function RenameProjectDialog({
  open,
  initialTitle,
  onOpenChange,
  onConfirm,
}: RenameProjectDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Renombrar proyecto</DialogTitle>
          <DialogDescription>
            Ingresa el nuevo nombre para este proyecto.
          </DialogDescription>
        </DialogHeader>

        {open ? (
          <RenameProjectForm
            key={initialTitle}
            initialTitle={initialTitle}
            onClose={() => onOpenChange(false)}
            onConfirm={onConfirm}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
