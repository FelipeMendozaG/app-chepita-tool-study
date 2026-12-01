"use client";

import { FileCode2, FileImage, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface ExportPlaceholderModalProps {
  open: boolean;
  projectTitle: string;
  onOpenChange: (open: boolean) => void;
}

const PLANNED_FORMATS = [
  { label: "PDF", description: "Documento vectorial listo para imprimir", icon: FileText },
  { label: "PNG / JPG / JPEG", description: "Imágenes de alta resolución", icon: FileImage },
  { label: "HTML autocontenido", description: "Archivo web independiente sin internet", icon: FileCode2 },
];

export function ExportPlaceholderModal({
  open,
  projectTitle,
  onOpenChange,
}: ExportPlaceholderModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Exportar diagrama</DialogTitle>
          <DialogDescription>
            Las opciones de exportación local para{" "}
            <span className="font-medium text-foreground">
              &ldquo;{projectTitle}&rdquo;
            </span>{" "}
            se habilitarán en la Feature 2.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-2.5">
          {PLANNED_FORMATS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.label}
                className="flex items-center gap-3 rounded-xl border border-dashed border-border bg-secondary/40 px-3.5 py-2.5"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Icon className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-sm font-medium text-foreground">
                    {item.label}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {item.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        <DialogFooter>
          <Button type="button" onClick={() => onOpenChange(false)}>
            Entendido
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
