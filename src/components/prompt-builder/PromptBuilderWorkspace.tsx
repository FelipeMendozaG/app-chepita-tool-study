"use client";

import * as React from "react";
import { BookMarked, Eye, Hammer, Library, X } from "lucide-react";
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
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { showToast, ToastContainer } from "@/components/ui/toast";
import { PromptBlockField } from "@/components/prompt-builder/PromptBlockField";
import { PromptLibrary } from "@/components/prompt-builder/PromptLibrary";
import { PromptPreviewPanel } from "@/components/prompt-builder/PromptPreviewPanel";
import { SavePromptDialog } from "@/components/prompt-builder/SavePromptDialog";
import { assemblePrompt, evaluatePromptQuality } from "@/lib/promptEngine";
import {
  createEmptyPromptBlocks,
  PROMPT_BLOCK_GUIDES,
  type PromptBlockKey,
  type PromptBlocks,
  type PromptStyleMode,
  type PromptTemplate,
  type SavedPromptRecord,
} from "@/types/prompt";

type MobileTab = "builder" | "preview" | "library";
type DesktopTab = "builder" | "library";

type PendingConfirmAction =
  | { kind: "clear" }
  | { kind: "load-template"; template: PromptTemplate }
  | { kind: "load-saved"; record: SavedPromptRecord };

export function PromptBuilderWorkspace() {
  const [blocks, setBlocks] = React.useState<PromptBlocks>(
    createEmptyPromptBlocks,
  );
  const [styleMode, setStyleMode] = React.useState<PromptStyleMode>("markdown");
  const [editingPrompt, setEditingPrompt] =
    React.useState<SavedPromptRecord | null>(null);
  const [activeTitle, setActiveTitle] = React.useState("");

  const [desktopTab, setDesktopTab] = React.useState<DesktopTab>("builder");
  const [mobileTab, setMobileTab] = React.useState<MobileTab>("builder");
  const [libraryDrawerOpen, setLibraryDrawerOpen] = React.useState(false);
  const [saveDialogOpen, setSaveDialogOpen] = React.useState(false);
  const [pendingConfirm, setPendingConfirm] =
    React.useState<PendingConfirmAction | null>(null);

  const hasAnyContent = React.useMemo(
    () => Object.values(blocks).some((val) => val.trim().length > 0),
    [blocks],
  );

  const assembledPrompt = React.useMemo(
    () => assemblePrompt(blocks, styleMode),
    [blocks, styleMode],
  );

  const quality = React.useMemo(
    () => evaluatePromptQuality(blocks, assembledPrompt),
    [assembledPrompt, blocks],
  );

  const handleBlockChange = (key: PromptBlockKey, nextValue: string) => {
    setBlocks((prev) => ({ ...prev, [key]: nextValue }));
  };

  const applyTemplateNow = (template: PromptTemplate) => {
    setBlocks({ ...template.blocks });
    setEditingPrompt(null);
    setActiveTitle(template.title);
    setDesktopTab("builder");
    setMobileTab("builder");
    setLibraryDrawerOpen(false);
    showToast({
      kind: "success",
      title: `Plantilla "${template.title}" cargada para adaptar.`,
    });
  };

  const applySavedPromptNow = (record: SavedPromptRecord) => {
    setBlocks({ ...record.blocks });
    setEditingPrompt(record);
    setActiveTitle(record.title);
    setDesktopTab("builder");
    setMobileTab("builder");
    setLibraryDrawerOpen(false);
    showToast({
      kind: "success",
      title: `Prompt "${record.title}" cargado en el constructor.`,
    });
  };

  const clearFormNow = () => {
    setBlocks(createEmptyPromptBlocks());
    setEditingPrompt(null);
    setActiveTitle("");
    showToast({
      kind: "success",
      title: "Formulario limpiado.",
    });
  };

  const requestLoadTemplate = (template: PromptTemplate) => {
    if (hasAnyContent) {
      setPendingConfirm({ kind: "load-template", template });
      return;
    }
    applyTemplateNow(template);
  };

  const requestLoadSavedPrompt = (record: SavedPromptRecord) => {
    if (hasAnyContent) {
      setPendingConfirm({ kind: "load-saved", record });
      return;
    }
    applySavedPromptNow(record);
  };

  const requestClearForm = () => {
    if (!hasAnyContent) return;
    setPendingConfirm({ kind: "clear" });
  };

  const handleConfirmAction = () => {
    if (!pendingConfirm) return;
    if (pendingConfirm.kind === "clear") {
      clearFormNow();
    } else if (pendingConfirm.kind === "load-template") {
      applyTemplateNow(pendingConfirm.template);
    } else if (pendingConfirm.kind === "load-saved") {
      applySavedPromptNow(pendingConfirm.record);
    }
    setPendingConfirm(null);
  };

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-5 px-4 py-6 sm:px-6">
      {/* Cabecera de sección y navegación */}
      <div className="flex flex-col gap-3 border-b border-border pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
            Constructor y Guía Interactiva de Prompts
          </h1>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Estructura tus instrucciones paso a paso para ChatGPT, Gemini,
            Claude o agentes de IA.
          </p>
        </div>

        {/* Controles escritorio (lg+) */}
        <div className="hidden items-center gap-2 lg:flex">
          <div className="inline-flex rounded-lg bg-muted p-1">
            <button
              type="button"
              onClick={() => setDesktopTab("builder")}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition ${
                desktopTab === "builder"
                  ? "bg-background text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Hammer className="h-3.5 w-3.5" />
              Constructor
            </button>
            <button
              type="button"
              onClick={() => setDesktopTab("library")}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition ${
                desktopTab === "library"
                  ? "bg-background text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Library className="h-3.5 w-3.5" />
              Biblioteca
            </button>
          </div>

          {desktopTab === "builder" ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setLibraryDrawerOpen(true)}
              className="gap-1.5"
            >
              <BookMarked className="h-4 w-4 text-primary" />
              Plantillas y Guardados
            </Button>
          ) : null}
        </div>
      </div>

      {/* Banner de edición activa */}
      {editingPrompt ? (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-primary/30 bg-primary/5 px-3 py-2 text-xs">
          <div className="flex items-center gap-2">
            <Badge variant="default" className="text-[10px]">
              Editando guardado
            </Badge>
            <span className="font-semibold text-foreground">
              {editingPrompt.title}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setEditingPrompt(null)}
            className="inline-flex items-center gap-1 text-muted-foreground hover:text-foreground"
          >
            <X className="h-3.5 w-3.5" />
            Desvincular
          </button>
        </div>
      ) : null}

      {/* Navegación por 3 pestañas en móvil/tablet (< lg) */}
      <div className="grid grid-cols-3 gap-1 rounded-lg bg-muted p-1 lg:hidden">
        <button
          type="button"
          onClick={() => setMobileTab("builder")}
          className={`flex items-center justify-center gap-1.5 rounded-md px-2 py-2 text-xs font-medium transition ${
            mobileTab === "builder"
              ? "bg-background text-foreground shadow-xs"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          <Hammer className="h-3.5 w-3.5" />
          Constructor
        </button>
        <button
          type="button"
          onClick={() => setMobileTab("preview")}
          className={`flex items-center justify-center gap-1.5 rounded-md px-2 py-2 text-xs font-medium transition ${
            mobileTab === "preview"
              ? "bg-background text-foreground shadow-xs"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          <Eye className="h-3.5 w-3.5" />
          Vista Previa
        </button>
        <button
          type="button"
          onClick={() => setMobileTab("library")}
          className={`flex items-center justify-center gap-1.5 rounded-md px-2 py-2 text-xs font-medium transition ${
            mobileTab === "library"
              ? "bg-background text-foreground shadow-xs"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          <Library className="h-3.5 w-3.5" />
          Biblioteca
        </button>
      </div>

      {/* Contenido escritorio (lg+) */}
      <div className="hidden lg:block">
        {desktopTab === "builder" ? (
          <div className="grid grid-cols-[minmax(0,1fr)_400px] gap-6 xl:grid-cols-[minmax(0,1fr)_440px]">
            <div className="space-y-4">
              {PROMPT_BLOCK_GUIDES.map((guide) => (
                <PromptBlockField
                  key={guide.key}
                  guide={guide}
                  value={blocks[guide.key]}
                  onChange={(val) => handleBlockChange(guide.key, val)}
                />
              ))}
            </div>

            <div className="sticky top-20 self-start">
              <PromptPreviewPanel
                assembledPrompt={assembledPrompt}
                quality={quality}
                styleMode={styleMode}
                onStyleModeChange={setStyleMode}
                activeTitle={activeTitle}
                onOpenSaveDialog={() => setSaveDialogOpen(true)}
                onClearForm={requestClearForm}
              />
            </div>
          </div>
        ) : (
          <PromptLibrary
            onLoadTemplate={requestLoadTemplate}
            onLoadSavedPrompt={requestLoadSavedPrompt}
            activeSavedId={editingPrompt?.id}
          />
        )}
      </div>

      {/* Contenido móvil/tablet (< lg) */}
      <div className="lg:hidden">
        {mobileTab === "builder" ? (
          <div className="space-y-4">
            {PROMPT_BLOCK_GUIDES.map((guide) => (
              <PromptBlockField
                key={guide.key}
                guide={guide}
                value={blocks[guide.key]}
                onChange={(val) => handleBlockChange(guide.key, val)}
              />
            ))}
          </div>
        ) : null}

        {mobileTab === "preview" ? (
          <PromptPreviewPanel
            assembledPrompt={assembledPrompt}
            quality={quality}
            styleMode={styleMode}
            onStyleModeChange={setStyleMode}
            activeTitle={activeTitle}
            onOpenSaveDialog={() => setSaveDialogOpen(true)}
            onClearForm={requestClearForm}
          />
        ) : null}

        {mobileTab === "library" ? (
          <PromptLibrary
            onLoadTemplate={requestLoadTemplate}
            onLoadSavedPrompt={requestLoadSavedPrompt}
            activeSavedId={editingPrompt?.id}
          />
        ) : null}
      </div>

      {/* Cajón lateral rápido de Biblioteca en escritorio */}
      <Sheet open={libraryDrawerOpen} onOpenChange={setLibraryDrawerOpen}>
        <SheetContent
          side="right"
          className="w-full overflow-y-auto sm:max-w-xl"
        >
          <SheetHeader className="mb-4">
            <SheetTitle>Biblioteca de Prompts</SheetTitle>
            <SheetDescription>
              Elige una plantilla guía para adaptar o recupera tus prompts
              guardados.
            </SheetDescription>
          </SheetHeader>
          <PromptLibrary
            onLoadTemplate={requestLoadTemplate}
            onLoadSavedPrompt={requestLoadSavedPrompt}
            activeSavedId={editingPrompt?.id}
          />
        </SheetContent>
      </Sheet>

      {/* Modal Guardar / Actualizar */}
      <SavePromptDialog
        open={saveDialogOpen}
        onOpenChange={setSaveDialogOpen}
        blocks={blocks}
        editingPrompt={editingPrompt}
        onSaved={(record) => {
          setEditingPrompt(record);
          setActiveTitle(record.title);
        }}
      />

      {/* Confirmación de reemplazo o limpieza */}
      <AlertDialog
        open={Boolean(pendingConfirm)}
        onOpenChange={(open) => {
          if (!open) setPendingConfirm(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {pendingConfirm?.kind === "clear"
                ? "¿Limpiar todos los campos?"
                : "¿Reemplazar el borrador actual?"}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {pendingConfirm?.kind === "clear"
                ? "Se vaciarán los 7 bloques del constructor actual."
                : "Tienes contenido escrito en el constructor. Al cargar la selección se reemplazará el borrador actual."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmAction}>
              {pendingConfirm?.kind === "clear" ? "Limpiar" : "Reemplazar"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <ToastContainer />
    </div>
  );
}
