import Link from "next/link";
import { ArrowLeft, BookOpen, Sparkles } from "lucide-react";
import { MainNavbar } from "@/components/layout/main-navbar";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export default function PromptsPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <MainNavbar />

      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col justify-center px-4 py-12 sm:px-6">
        <Card className="border-dashed">
          <CardHeader className="items-center text-center">
            <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <BookOpen className="h-6 w-6" />
            </div>
            <CardTitle className="text-xl sm:text-2xl">
              Guía de Prompts
            </CardTitle>
            <CardDescription className="max-w-lg text-center">
              Esta sección está reservada para la futura biblioteca local de
              prompts y plantillas de estudio (Feature 7). Aquí podrás guardar,
              organizar y reutilizar tus mejores prompts en tu navegador.
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col items-center gap-4 pb-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-secondary/70 px-3.5 py-1 text-xs font-medium text-muted-foreground">
              <Sparkles className="h-3.5 w-3.5 text-primary" />
              Próximamente en Feature 7 — Persistencia local en IndexedDB
            </div>

            <Button asChild variant="outline">
              <Link href="/">
                <ArrowLeft className="h-4 w-4" />
                Volver a Mis Proyectos
              </Link>
            </Button>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
