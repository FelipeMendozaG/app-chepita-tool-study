"use client";

import * as React from "react";
import { useLiveQuery } from "dexie-react-hooks";
import {
  BookOpen,
  Copy,
  FolderHeart,
  Pencil,
  Search,
  Sparkles,
  Trash2,
} from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { showToast } from "@/components/ui/toast";
import { db } from "@/lib/db/dexie-db";
import { promptService } from "@/lib/promptService";
import { PROMPT_TEMPLATES } from "@/lib/templates/promptTemplates";
import {
  PROMPT_CATEGORIES,
  type PromptCategory,
  type PromptTemplate,
  type SavedPromptRecord,
} from "@/types/prompt";

interface PromptLibraryProps {
  onLoadTemplate: (template: PromptTemplate) => void;
  onLoadSavedPrompt: (record: SavedPromptRecord) => void;
  activeSavedId?: string | null;
}

type LibraryTab = "recommended" | "saved";

export function PromptLibrary({
  onLoadTemplate,
  onLoadSavedPrompt,
  activeSavedId,
}: PromptLibraryProps) {
  const [tab, setTab] = React.useState<LibraryTab>("recommended");
  const [search, setSearch] = React.useState("");
  const [categoryFilter, setCategoryFilter] = React.useState<
    PromptCategory | "Todas"
  >("Todas");
  const [pendingDelete, setPendingDelete] =
    React.useState<SavedPromptRecord | null>(null);

  const savedPrompts = useLiveQuery(
    async () => {
      const list = await db.prompts.toArray();
      return list.sort((a, b) => b.updatedAt - a.updatedAt);
    },
    [],
    [] as SavedPromptRecord[],
  );

  const normalizedQuery = search.trim().toLowerCase();

  const filteredTemplates = React.useMemo(() => {
    return PROMPT_TEMPLATES.filter((tpl) => {
      if (categoryFilter !== "Todas" && tpl.category !== categoryFilter) {
        return false;
      }
      if (!normalizedQuery) return true;
      return (
        tpl.title.toLowerCase().includes(normalizedQuery) ||
        tpl.description.toLowerCase().includes(normalizedQuery) ||
        tpl.category.toLowerCase().includes(normalizedQuery)
      );
    });
  }, [categoryFilter, normalizedQuery]);

  const filteredSaved = React.useMemo(() => {
    return savedPrompts.filter((item) => {
      if (categoryFilter !== "Todas" && item.category !== categoryFilter) {
        return false;
      }
      if (!normalizedQuery) return true;
      return (
        item.title.toLowerCase().includes(normalizedQuery) ||
        item.description.toLowerCase().includes(normalizedQuery) ||
        item.category.toLowerCase().includes(normalizedQuery)
      );
    });
  }, [categoryFilter, normalizedQuery, savedPrompts]);

  const handleDuplicate = async (record: SavedPromptRecord) => {
    try {
      await promptService.duplicatePrompt(record.id);
      showToast({
        kind: "success",
        title: `Prompt "${record.title}" duplicado.`,
      });
    } catch {
      showToast({ kind: "error", title: "No se pudo duplicar el prompt." });
    }
  };

  const handleConfirmDelete = async () => {
    if (!pendingDelete) return;
    try {
      await promptService.deletePrompt(pendingDelete.id);
      showToast({
        kind: "success",
        title: `Prompt "${pendingDelete.title}" eliminado.`,
      });
    } catch {
      showToast({ kind: "error", title: "No se pudo eliminar el prompt." });
    } finally {
      setPendingDelete(null);
    }
  };

  return (
    <div className="space-y-4">
      {/* Pestañas Plantillas Guía / Mis Prompts */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="grid grid-cols-2 gap-1 rounded-lg bg-muted p-1 sm:w-auto">
          <button
            type="button"
            onClick={() => setTab("recommended")}
            className={`flex items-center justify-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition ${
              tab === "recommended"
                ? "bg-background text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <BookOpen className="h-3.5 w-3.5 text-primary" />
            Plantillas Guía ({PROMPT_TEMPLATES.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("saved")}
            className={`flex items-center justify-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition ${
              tab === "saved"
                ? "bg-background text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <FolderHeart className="h-3.5 w-3.5 text-primary" />
            Mis Prompts ({savedPrompts.length})
          </button>
        </div>

        {/* Buscador y filtro */}
        <div className="flex flex-1 flex-col gap-2 sm:max-w-md sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por título o tema..."
              className="h-8 pl-8 text-xs"
            />
          </div>
          <select
            value={categoryFilter}
            onChange={(e) =>
              setCategoryFilter(e.target.value as PromptCategory | "Todas")
            }
            className="h-8 rounded-md border border-input bg-background px-2.5 text-xs text-foreground"
          >
            <option value="Todas">Todas las categorías</option>
            {PROMPT_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>
      </div>

      {tab === "recommended" ? (
        filteredTemplates.length === 0 ? (
          <div className="rounded-lg border border-dashed border-border p-8 text-center text-xs text-muted-foreground">
            No hay plantillas recomendadas que coincidan con tu búsqueda.
          </div>
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {filteredTemplates.map((tpl) => (
              <Card key={tpl.id} className="flex flex-col justify-between">
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between gap-2">
                    <CardTitle className="text-sm font-semibold leading-snug">
                      {tpl.title}
                    </CardTitle>
                    <Badge variant="secondary" className="shrink-0 text-[10px]">
                      {tpl.category}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="flex flex-1 flex-col justify-between gap-3 pt-0">
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    {tpl.description}
                  </p>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => onLoadTemplate(tpl)}
                    className="w-full gap-1.5"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-primary" />
                    Usar y adaptar plantilla
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )
      ) : filteredSaved.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border p-8 text-center text-xs text-muted-foreground">
          {savedPrompts.length === 0
            ? 'Aún no tienes prompts guardados. Arma uno en el Constructor y pulsa "Guardar".'
            : "Ningún prompt guardado coincide con los filtros actuales."}
        </div>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {filteredSaved.map((item) => {
            const isActive = activeSavedId === item.id;
            return (
              <Card
                key={item.id}
                className={`flex flex-col justify-between ${
                  isActive ? "border-primary" : ""
                }`}
              >
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between gap-2">
                    <CardTitle className="text-sm font-semibold leading-snug">
                      {item.title}
                    </CardTitle>
                    <Badge variant="outline" className="shrink-0 text-[10px]">
                      {item.category}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="flex flex-1 flex-col justify-between gap-3 pt-0">
                  <div className="space-y-1">
                    {item.description ? (
                      <p className="line-clamp-2 text-xs text-muted-foreground">
                        {item.description}
                      </p>
                    ) : null}
                    <p className="text-[11px] text-muted-foreground/80">
                      Actualizado:{" "}
                      {new Date(item.updatedAt).toLocaleDateString("es-ES", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Button
                      type="button"
                      size="sm"
                      variant="default"
                      onClick={() => onLoadSavedPrompt(item)}
                      className="flex-1 gap-1.5"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Editar
                    </Button>
                    <Button
                      type="button"
                      size="icon"
                      variant="outline"
                      className="h-8 w-8"
                      title="Duplicar prompt"
                      onClick={() => handleDuplicate(item)}
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      type="button"
                      size="icon"
                      variant="outline"
                      className="h-8 w-8 text-destructive hover:text-destructive"
                      title="Eliminar prompt"
                      onClick={() => setPendingDelete(item)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      <AlertDialog
        open={Boolean(pendingDelete)}
        onOpenChange={(open) => {
          if (!open) setPendingDelete(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar prompt guardado?</AlertDialogTitle>
            <AlertDialogDescription>
              Se eliminará permanentemente &ldquo;{pendingDelete?.title}&rdquo;
              de tu biblioteca local en este navegador.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmDelete}>
              Eliminar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
