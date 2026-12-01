"use client";

import * as React from "react";
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  Plus,
  XCircle,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
  FORMAT_QUICK_OPTIONS,
  TONE_QUICK_OPTIONS,
  type PromptBlockGuide,
} from "@/types/prompt";

interface PromptBlockFieldProps {
  guide: PromptBlockGuide;
  value: string;
  onChange: (value: string) => void;
}

export function PromptBlockField({
  guide,
  value,
  onChange,
}: PromptBlockFieldProps) {
  const [guideOpen, setGuideOpen] = React.useState(false);

  const isFilled = value.trim().length > 0;

  const handleInsertChip = (chip: string) => {
    const trimmed = value.trim();
    if (!trimmed) {
      onChange(chip);
      return;
    }
    if (trimmed.includes(chip)) return;
    onChange(`${trimmed}\n${chip}`);
  };

  const quickOptions =
    guide.key === "tone"
      ? TONE_QUICK_OPTIONS
      : guide.key === "format"
        ? FORMAT_QUICK_OPTIONS
        : null;

  return (
    <Card className="transition-colors focus-within:border-primary/60">
      <CardHeader className="space-y-2 pb-3">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span
              className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                isFilled
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground"
              }`}
            >
              {guide.step}
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-sm font-semibold text-foreground">
                  {guide.title}
                </h3>
                {guide.requiredForOptimal ? (
                  <Badge variant="secondary" className="text-[10px] font-medium">
                    Clave
                  </Badge>
                ) : null}
              </div>
              <p className="text-xs text-muted-foreground">{guide.question}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setGuideOpen((prev) => !prev)}
            className="inline-flex items-center gap-1 rounded-md border border-border bg-background px-2 py-1 text-[11px] font-medium text-muted-foreground transition hover:bg-muted hover:text-foreground"
          >
            <HelpCircle className="h-3.5 w-3.5 text-primary" />
            <span>Guía y ejemplos</span>
            {guideOpen ? (
              <ChevronUp className="h-3 w-3" />
            ) : (
              <ChevronDown className="h-3 w-3" />
            )}
          </button>
        </div>

        {guideOpen ? (
          <div className="space-y-2 rounded-lg border border-border bg-muted/40 p-3 text-xs">
            <p className="text-foreground">
              <span className="font-semibold">¿Para qué sirve? </span>
              {guide.whyItMatters}
            </p>
            <div className="grid gap-2 sm:grid-cols-2">
              <div className="rounded-md border border-emerald-500/30 bg-emerald-500/5 p-2">
                <div className="mb-1 flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-400">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Buen ejemplo
                </div>
                <p className="text-[11px] leading-relaxed text-muted-foreground">
                  {guide.goodExample}
                </p>
              </div>
              <div className="rounded-md border border-rose-500/30 bg-rose-500/5 p-2">
                <div className="mb-1 flex items-center gap-1 font-semibold text-rose-700 dark:text-rose-400">
                  <XCircle className="h-3.5 w-3.5" />
                  Ejemplo vago
                </div>
                <p className="text-[11px] leading-relaxed text-muted-foreground">
                  {guide.badExample}
                </p>
              </div>
            </div>
          </div>
        ) : null}
      </CardHeader>

      <CardContent className="space-y-2.5 pt-0">
        {quickOptions ? (
          <div className="flex flex-wrap gap-1.5">
            {quickOptions.map((option) => {
              const active = value
                .toLowerCase()
                .includes(option.toLowerCase());
              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => handleInsertChip(option)}
                  className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition ${
                    active
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border bg-background text-muted-foreground hover:border-primary/50 hover:text-foreground"
                  }`}
                >
                  {option}
                </button>
              );
            })}
          </div>
        ) : null}

        <textarea
          rows={guide.key === "task" || guide.key === "context" ? 3 : 2}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={guide.placeholder}
          className="w-full resize-y rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground/70 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
        />

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-medium text-muted-foreground">
            Sugerencias:
          </span>
          {guide.chips.map((chip) => (
            <button
              key={chip}
              type="button"
              onClick={() => handleInsertChip(chip)}
              title="Insertar sugerencia"
              className="inline-flex max-w-full items-center gap-1 rounded-md border border-dashed border-border bg-muted/40 px-2 py-0.5 text-left text-[11px] text-muted-foreground transition hover:border-primary hover:bg-primary/5 hover:text-foreground"
            >
              <Plus className="h-3 w-3 shrink-0 text-primary" />
              <span className="truncate">{chip}</span>
            </button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
