"use client";

import * as React from "react";

export type SaveStatus = "saved" | "saving" | "error";

interface UseDebouncedSaveOptions<T> {
  delayMs?: number;
  onSave: (value: T) => Promise<void>;
}

export function useDebouncedSave<T>({
  delayMs = 450,
  onSave,
}: UseDebouncedSaveOptions<T>) {
  const [status, setStatus] = React.useState<SaveStatus>("saved");
  const timerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingValueRef = React.useRef<{ hasValue: boolean; value?: T }>({
    hasValue: false,
  });
  const onSaveRef = React.useRef(onSave);

  React.useEffect(() => {
    onSaveRef.current = onSave;
  }, [onSave]);

  const executeSave = React.useCallback(async (value: T) => {
    try {
      setStatus("saving");
      await onSaveRef.current(value);
      setStatus("saved");
    } catch {
      setStatus("error");
    }
  }, []);

  const scheduleSave = React.useCallback(
    (value: T) => {
      pendingValueRef.current = { hasValue: true, value };
      setStatus("saving");

      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }

      timerRef.current = setTimeout(() => {
        const pending = pendingValueRef.current;
        pendingValueRef.current = { hasValue: false };
        timerRef.current = null;
        if (pending.hasValue) {
          void executeSave(pending.value as T);
        }
      }, delayMs);
    },
    [delayMs, executeSave],
  );

  const flush = React.useCallback(async () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    if (pendingValueRef.current.hasValue) {
      const val = pendingValueRef.current.value as T;
      pendingValueRef.current = { hasValue: false };
      await executeSave(val);
    }
  }, [executeSave]);

  React.useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  return { status, scheduleSave, flush };
}
