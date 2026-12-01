"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, FolderKanban, Plus, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { NewProjectModal } from "@/components/dashboard/new-project-modal";

interface MainNavbarProps {
  onNewProjectClick?: () => void;
}

export function MainNavbar({ onNewProjectClick }: MainNavbarProps) {
  const pathname = usePathname();
  const [internalModalOpen, setInternalModalOpen] = React.useState(false);

  const handleOpenNewProject = () => {
    if (onNewProjectClick) {
      onNewProjectClick();
    } else {
      setInternalModalOpen(true);
    }
  };

  const navItems = [
    {
      href: "/",
      label: "Mis Proyectos",
      icon: FolderKanban,
      active: pathname === "/",
    },
    {
      href: "/prompts",
      label: "Guía de Prompts",
      icon: BookOpen,
      active: pathname.startsWith("/prompts"),
    },
  ];

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-border bg-card/95 backdrop-blur-xs">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-6">
            <Link
              href="/"
              className="flex items-center gap-2.5 font-semibold tracking-tight text-foreground"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <Sparkles className="h-4 w-4" />
              </span>
              <span className="text-base sm:text-lg">Chepita Study</span>
            </Link>

            <nav
              aria-label="Navegación principal"
              className="flex items-center gap-1"
            >
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={cn(
                      "inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors",
                      item.active
                        ? "bg-primary/10 text-primary"
                        : "text-muted-foreground hover:bg-accent hover:text-foreground",
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    <span className="hidden sm:inline">{item.label}</span>
                    <span className="sm:hidden">
                      {item.href === "/" ? "Proyectos" : "Prompts"}
                    </span>
                  </Link>
                );
              })}
            </nav>
          </div>

          <Button onClick={handleOpenNewProject} size="default">
            <Plus className="h-4 w-4" />
            <span className="hidden xs:inline sm:inline">Nuevo Proyecto</span>
            <span className="sm:hidden">Nuevo</span>
          </Button>
        </div>
      </header>

      {!onNewProjectClick ? (
        <NewProjectModal
          open={internalModalOpen}
          onOpenChange={setInternalModalOpen}
        />
      ) : null}
    </>
  );
}
