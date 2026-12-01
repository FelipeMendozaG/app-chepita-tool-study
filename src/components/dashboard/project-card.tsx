"use client";

import Link from "next/link";
import {
  Clock,
  Copy,
  Download,
  ExternalLink,
  MoreVertical,
  Pencil,
  Trash2,
} from "lucide-react";
import { DIAGRAM_TYPES } from "@/lib/diagram-types";
import type { ProjectRecord } from "@/lib/db/dexie-db";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface ProjectCardProps {
  project: ProjectRecord;
  onRename: (project: ProjectRecord) => void;
  onDuplicate: (project: ProjectRecord) => void;
  onExportJson: (project: ProjectRecord) => void;
  onDelete: (project: ProjectRecord) => void;
}

const dateFormatter = new Intl.DateTimeFormat("es-ES", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

export function ProjectCard({
  project,
  onRename,
  onDuplicate,
  onExportJson,
  onDelete,
}: ProjectCardProps) {
  const meta = DIAGRAM_TYPES[project.type];
  const Icon = meta.icon;
  const editorHref = `/editor/${project.type}/${project.id}`;

  return (
    <Card className="group flex flex-col justify-between transition-all hover:border-slate-300 hover:shadow-sm">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <Badge className={cn("font-medium", meta.badgeClassName)}>
            <Icon className="h-3.5 w-3.5" />
            {meta.label}
          </Badge>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                aria-label={`Acciones para ${project.title}`}
                className="h-8 w-8 text-muted-foreground"
              >
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem asChild>
                <Link href={editorHref}>
                  <ExternalLink className="h-4 w-4" />
                  Abrir
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => onRename(project)}>
                <Pencil className="h-4 w-4" />
                Renombrar
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => onDuplicate(project)}>
                <Copy className="h-4 w-4" />
                Duplicar
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => onExportJson(project)}>
                <Download className="h-4 w-4" />
                Exportar respaldo (.json)
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onSelect={() => onDelete(project)}
                className="text-destructive focus:bg-destructive/10 focus:text-destructive"
              >
                <Trash2 className="h-4 w-4" />
                Eliminar
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <Link
          href={editorHref}
          className="mt-2 block text-base font-semibold leading-snug text-foreground transition-colors group-hover:text-primary line-clamp-2"
        >
          {project.title}
        </Link>
      </CardHeader>

      <CardContent className="pb-3">
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Clock className="h-3.5 w-3.5 shrink-0" />
          <span>Actualizado: {dateFormatter.format(project.updatedAt)}</span>
        </div>
      </CardContent>

      <CardFooter className="pt-0">
        <Button asChild variant="secondary" size="sm" className="w-full">
          <Link href={editorHref}>Abrir en editor</Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
