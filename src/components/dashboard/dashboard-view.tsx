"use client";

import * as React from "react";
import { useLiveQuery } from "dexie-react-hooks";
import {
  AlertCircle,
  CheckCircle2,
  Plus,
  Search,
  Upload,
  X,
} from "lucide-react";
import {
  DIAGRAM_TYPE_LIST,
  type DiagramTypeId,
} from "@/lib/diagram-types";
import { type ProjectRecord } from "@/lib/db/dexie-db";
import { projectsRepository } from "@/lib/db/projects-repository";
import { cn } from "@/lib/utils";
import { MainNavbar } from "@/components/layout/main-navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DeleteProjectDialog } from "@/components/dashboard/delete-project-dialog";
import { EmptyState } from "@/components/dashboard/empty-state";
import { NewProjectModal } from "@/components/dashboard/new-project-modal";
import { ProjectCard } from "@/components/dashboard/project-card";
import { RenameProjectDialog } from "@/components/dashboard/rename-project-dialog";

type FilterType = "all" | DiagramTypeId;

interface FeedbackBanner {
  kind: "success" | "error";
  message: string;
}

export default function DashboardView() {
  const projects = useLiveQuery(() => projectsRepository.listProjects(), []);

  const [searchQuery, setSearchQuery] = React.useState("");
  const [selectedFilter, setSelectedFilter] = React.useState<FilterType>("all");
  const [newModalOpen, setNewModalOpen] = React.useState(false);
  const [newModalDefaultType, setNewModalDefaultType] =
    React.useState<DiagramTypeId>("concept-map");
  const [renamingProject, setRenamingProject] =
    React.useState<ProjectRecord | null>(null);
  const [deletingProject, setDeletingProject] =
    React.useState<ProjectRecord | null>(null);
  const [feedback, setFeedback] = React.useState<FeedbackBanner | null>(null);

  const fileInputRef = React.useRef<HTMLInputElement | null>(null);

  const allProjects = React.useMemo(() => projects ?? [], [projects]);
  const isLoading = projects === undefined;

  const filteredProjects = React.useMemo(() => {
    const normalizedSearch = searchQuery.trim().toLowerCase();
    return allProjects.filter((project) => {
      const matchesType =
        selectedFilter === "all" || project.type === selectedFilter;
      const matchesTitle =
        normalizedSearch.length === 0 ||
        project.title.toLowerCase().includes(normalizedSearch);
      return matchesType && matchesTitle;
    });
  }, [allProjects, searchQuery, selectedFilter]);

  function openNewProjectModal(defaultType: DiagramTypeId = "concept-map") {
    setNewModalDefaultType(defaultType);
    setNewModalOpen(true);
  }

  async function handleDuplicate(project: ProjectRecord) {
    try {
      const copy = await projectsRepository.duplicateProject(project.id);
      setFeedback({
        kind: "success",
        message: `Se duplicó "${copy.title}" correctamente.`,
      });
    } catch (err) {
      setFeedback({
        kind: "error",
        message:
          err instanceof Error
            ? err.message
            : "No se pudo duplicar el proyecto.",
      });
    }
  }

  async function handleExportJson(project: ProjectRecord) {
    try {
      const backup = await projectsRepository.exportProjectBackup(project.id);
      const blob = new Blob([JSON.stringify(backup, null, 2)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const safeSlug = project.title
        .toLowerCase()
        .replace(/[^a-z0-9-_]+/gi, "-")
        .replace(/^-+|-+$/g, "");
      const link = document.createElement("a");
      link.href = url;
      link.download = `${safeSlug || "proyecto"}-respaldo.json`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      setFeedback({
        kind: "success",
        message: `Respaldo de "${project.title}" exportado en formato .json.`,
      });
    } catch (err) {
      setFeedback({
        kind: "error",
        message:
          err instanceof Error
            ? err.message
            : "No se pudo exportar el respaldo del proyecto.",
      });
    }
  }

  async function handleImportFileChange(
    event: React.ChangeEvent<HTMLInputElement>,
  ) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    try {
      const text = await file.text();
      let parsedJson: unknown;
      try {
        parsedJson = JSON.parse(text);
      } catch {
        throw new Error(
          "El archivo seleccionado no tiene un formato JSON válido.",
        );
      }

      const imported = await projectsRepository.importProjectBackup(parsedJson);
      setFeedback({
        kind: "success",
        message: `Proyecto "${imported.title}" importado y guardado localmente.`,
      });
    } catch (err) {
      setFeedback({
        kind: "error",
        message:
          err instanceof Error
            ? err.message
            : "No se pudo importar el archivo seleccionado.",
      });
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <MainNavbar onNewProjectClick={() => openNewProjectModal()} />

      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 py-8 sm:px-6">
        <section className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              Mis Proyectos
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Todos tus diagramas se almacenan localmente en tu navegador, sin
              conexión ni servidores externos.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              className="hidden"
              onChange={handleImportFileChange}
            />
            <Button
              variant="outline"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="h-4 w-4" />
              Importar proyecto (.json)
            </Button>
            <Button onClick={() => openNewProjectModal()}>
              <Plus className="h-4 w-4" />
              Nuevo Proyecto
            </Button>
          </div>
        </section>

        {feedback ? (
          <div
            role="status"
            className={cn(
              "flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm",
              feedback.kind === "success"
                ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                : "border-red-200 bg-red-50 text-red-900",
            )}
          >
            <div className="flex items-center gap-2.5">
              {feedback.kind === "success" ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
              ) : (
                <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
              )}
              <span>{feedback.message}</span>
            </div>
            <button
              type="button"
              aria-label="Cerrar notificación"
              onClick={() => setFeedback(null)}
              className="rounded-md p-1 opacity-70 hover:opacity-100 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ) : null}

        <section className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Buscar proyecto por título..."
              aria-label="Buscar proyecto por título"
              className="pl-9 pr-9"
            />
            {searchQuery ? (
              <button
                type="button"
                aria-label="Limpiar búsqueda"
                onClick={() => setSearchQuery("")}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            ) : null}
          </div>

          <div
            role="group"
            aria-label="Filtrar por tipo de herramienta"
            className="flex flex-wrap items-center gap-2"
          >
            <button
              type="button"
              onClick={() => setSelectedFilter("all")}
              className={cn(
                "rounded-full border px-3 py-1 text-xs font-medium transition-colors cursor-pointer",
                selectedFilter === "all"
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-background text-muted-foreground hover:bg-accent hover:text-foreground",
              )}
            >
              Todos ({allProjects.length})
            </button>
            {DIAGRAM_TYPE_LIST.map((diagramType) => {
              const Icon = diagramType.icon;
              const isActive = selectedFilter === diagramType.id;
              return (
                <button
                  key={diagramType.id}
                  type="button"
                  onClick={() => setSelectedFilter(diagramType.id)}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors cursor-pointer",
                    isActive
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-background text-muted-foreground hover:bg-accent hover:text-foreground",
                  )}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {diagramType.label}
                </button>
              );
            })}
          </div>
        </section>

        {isLoading ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-44 animate-pulse rounded-xl border border-border bg-card"
              />
            ))}
          </div>
        ) : filteredProjects.length === 0 ? (
          <EmptyState
            hasProjects={allProjects.length > 0}
            onCreateProject={(defaultType) => openNewProjectModal(defaultType)}
            onResetFilters={() => {
              setSearchQuery("");
              setSelectedFilter("all");
            }}
          />
        ) : (
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredProjects.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                onRename={(item) => setRenamingProject(item)}
                onDuplicate={(item) => void handleDuplicate(item)}
                onExportJson={(item) => void handleExportJson(item)}
                onDelete={(item) => setDeletingProject(item)}
              />
            ))}
          </section>
        )}
      </main>

      <NewProjectModal
        open={newModalOpen}
        onOpenChange={setNewModalOpen}
        defaultType={newModalDefaultType}
      />

      <RenameProjectDialog
        open={Boolean(renamingProject)}
        initialTitle={renamingProject?.title ?? ""}
        onOpenChange={(open) => {
          if (!open) setRenamingProject(null);
        }}
        onConfirm={async (newTitle) => {
          if (!renamingProject) return;
          await projectsRepository.renameProject(renamingProject.id, newTitle);
          setFeedback({
            kind: "success",
            message: `Proyecto renombrado a "${newTitle}".`,
          });
        }}
      />

      <DeleteProjectDialog
        open={Boolean(deletingProject)}
        projectTitle={deletingProject?.title ?? ""}
        onOpenChange={(open) => {
          if (!open) setDeletingProject(null);
        }}
        onConfirm={async () => {
          if (!deletingProject) return;
          const deletedTitle = deletingProject.title;
          await projectsRepository.deleteProject(deletingProject.id);
          setFeedback({
            kind: "success",
            message: `Proyecto "${deletedTitle}" eliminado.`,
          });
        }}
      />
    </div>
  );
}
