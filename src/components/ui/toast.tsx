"use client";

import * as React from "react";
import { AlertCircle, CheckCircle2, X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ToastItem {
  id: string;
  kind: "success" | "error";
  title: string;
  description?: string;
}

type ToastListener = (toast: ToastItem) => void;

const listeners = new Set<ToastListener>();

/**
 * Emite una notificación toast global en el cliente.
 */
export function showToast(input: Omit<ToastItem, "id">) {
  const item: ToastItem = {
    ...input,
    id: crypto.randomUUID(),
  };
  listeners.forEach((listener) => listener(item));
}

export function ToastContainer() {
  const [items, setItems] = React.useState<ToastItem[]>([]);

  React.useEffect(() => {
    const handleAdd: ToastListener = (toast) => {
      setItems((prev) => [...prev, toast]);
      setTimeout(() => {
        setItems((prev) => prev.filter((item) => item.id !== toast.id));
      }, 4500);
    };

    listeners.add(handleAdd);
    return () => {
      listeners.delete(handleAdd);
    };
  }, []);

  if (items.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed bottom-20 right-4 z-[100] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2 lg:bottom-4"
    >
      {items.map((item) => (
        <div
          key={item.id}
          role="status"
          className={cn(
            "pointer-events-auto flex items-start gap-3 rounded-xl border bg-card p-3.5 text-sm shadow-lg",
            item.kind === "success"
              ? "border-emerald-200 text-emerald-950"
              : "border-red-200 text-red-950",
          )}
        >
          {item.kind === "success" ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
          ) : (
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
          )}
          <div className="min-w-0 flex-1">
            <p className="font-semibold leading-snug">{item.title}</p>
            {item.description ? (
              <p className="mt-0.5 text-xs text-muted-foreground">
                {item.description}
              </p>
            ) : null}
          </div>
          <button
            type="button"
            aria-label="Cerrar notificación"
            onClick={() =>
              setItems((prev) => prev.filter((entry) => entry.id !== item.id))
            }
            className="rounded p-0.5 text-muted-foreground hover:text-foreground cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}
