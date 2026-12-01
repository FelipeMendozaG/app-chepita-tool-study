"use client";

import * as React from "react";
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
import { showToast } from "@/components/ui/toast";
import { promptService } from "@/lib/promptService";
import {
  PROMPT_CATEGORIES,
  type PromptBlocks,
  type PromptCategory,
  type SavedPromptRecord,
} from "@/types/prompt";

interface SavePromptDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  blocks: PromptBlocks;
  editingPrompt: SavedPromptRecord | null;
  onSaved: (record: SavedPromptRecord) => void;
}

function SavePromptDialogForm({
  blocks,
  editingPrompt,
  onClose,
  onSaved,
}: {
  blocks: PromptBlocks;
  editingPrompt: SavedPromptRecord | null;
  onClose: () => void;
  onSaved: (record: SavedPromptRecord) => void;
}) {
  const [title, setTitle] = React.useState(editingPrompt?.title ?? "");
  const [description, setDescription] = React.useState(
    editingPrompt?.description ?? "",
  );
  const [category, setCategory] = React.useState<PromptCategory>(
    editingPrompt?.category ?? "Estudio",
  );
  const [saveMode, setSaveMode] = React.useState<"update" | "new">(
    editingPrompt ? "update" : "new",
  );
  const [isSaving, setIsSaving] = React.useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      showToast({
        kind: "error",
        title: "Ingresa un título para guardar el prompt.",
      });
      return;
    }

    setIsSaving(true);
    try {
      let record: SavedPromptRecord;
      if (editingPrompt && saveMode === "update") {
        record = await promptService.updatePrompt(editingPrompt.id, {
          title,
          description,
          category,
          blocks,
        });
        showToast({
          kind: "success",
          title: `Prompt "${record.title}" actualizado.`,
        });
      } else {
        record = await promptService.savePrompt({
          title,
          description,
          category,
          blocks,
        });
        showToast({
          kind: "success",
          title: `Prompt "${record.title}" guardado en Mis Prompts.`,
        });
      }
      onSaved(record);
      onClose();
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : "No se pudo guardar el prompt.";
      showToast({ kind: "error", title: msg });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <DialogHeader>
        <DialogTitle>
          {editingPrompt ? "Guardar cambios del prompt" : "Guardar prompt propio"}
        </DialogTitle>
        <DialogDescription>
          Guárdalo localmente en tu navegador para reutilizarlo o editarlo más
          adelante.
        </DialogDescription>
      </DialogHeader>

      {editingPrompt ? (
        <div className="grid grid-cols-2 gap-2 rounded-lg border border-border bg-muted/40 p-1">
          <button
            type="button"
            onClick={() => setSaveMode("update")}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition ${
              saveMode === "update"
                ? "bg-background text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Actualizar prompt actual
          </button>
          <button
            type="button"
            onClick={() => setSaveMode("new")}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition ${
              saveMode === "new"
                ? "bg-background text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Guardar como nuevo
          </button>
        </div>
      ) : null}

      <div className="space-y-1.5">
        <label className="text-xs font-medium text-foreground">
          Título *
        </label>
        <Input
          autoFocus
          maxLength={120}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Ej. Tutor para examen de Cálculo II"
        />
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-medium text-foreground">
          Categoría
        </label>
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value as PromptCategory)}
          className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm text-foreground"
        >
          {PROMPT_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-medium text-foreground">
          Descripción breve (opcional)
        </label>
        <Input
          maxLength={300}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Para qué materia o caso de uso sirve..."
        />
      </div>

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onClose}>
          Cancelar
        </Button>
        <Button type="submit" disabled={isSaving}>
          {isSaving ? "Guardando..." : "Guardar"}
        </Button>
      </DialogFooter>
    </form>
  );
}

export function SavePromptDialog({
  open,
  onOpenChange,
  blocks,
  editingPrompt,
  onSaved,
}: SavePromptDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        {open ? (
          <SavePromptDialogForm
            key={editingPrompt?.id ?? "new"}
            blocks={blocks}
            editingPrompt={editingPrompt}
            onClose={() => onOpenChange(false)}
            onSaved={onSaved}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
