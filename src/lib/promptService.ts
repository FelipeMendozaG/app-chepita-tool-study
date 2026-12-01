"use client";

import { db } from "@/lib/db/dexie-db";
import {
  PROMPT_CATEGORIES,
  type PromptBlocks,
  type PromptCategory,
  type SavedPromptRecord,
} from "@/types/prompt";

export interface SavePromptInput {
  title: string;
  description?: string;
  category: PromptCategory;
  blocks: PromptBlocks;
}

function sanitizeTitle(title: string): string {
  const trimmed = title.trim();
  if (!trimmed) {
    throw new Error("El título del prompt es obligatorio.");
  }
  return trimmed.slice(0, 120);
}

function sanitizeCategory(category: PromptCategory): PromptCategory {
  return PROMPT_CATEGORIES.includes(category) ? category : "General";
}

export const promptService = {
  async listSavedPrompts(): Promise<SavedPromptRecord[]> {
    const list = await db.prompts.toArray();
    return list.sort((a, b) => b.updatedAt - a.updatedAt);
  },

  async savePrompt(input: SavePromptInput): Promise<SavedPromptRecord> {
    const now = Date.now();
    const record: SavedPromptRecord = {
      id: crypto.randomUUID(),
      title: sanitizeTitle(input.title),
      description: (input.description ?? "").trim().slice(0, 300),
      category: sanitizeCategory(input.category),
      blocks: { ...input.blocks },
      createdAt: now,
      updatedAt: now,
    };
    await db.prompts.add(record);
    return record;
  },

  async updatePrompt(
    id: string,
    patch: Partial<SavePromptInput>,
  ): Promise<SavedPromptRecord> {
    const existing = await db.prompts.get(id);
    if (!existing) {
      throw new Error("No se encontró el prompt guardado para actualizar.");
    }
    const updated: SavedPromptRecord = {
      ...existing,
      title:
        patch.title !== undefined
          ? sanitizeTitle(patch.title)
          : existing.title,
      description:
        patch.description !== undefined
          ? patch.description.trim().slice(0, 300)
          : existing.description,
      category:
        patch.category !== undefined
          ? sanitizeCategory(patch.category)
          : existing.category,
      blocks: patch.blocks ? { ...patch.blocks } : existing.blocks,
      updatedAt: Date.now(),
    };
    await db.prompts.put(updated);
    return updated;
  },

  async duplicatePrompt(id: string): Promise<SavedPromptRecord> {
    const existing = await db.prompts.get(id);
    if (!existing) {
      throw new Error("No se encontró el prompt para duplicar.");
    }
    const now = Date.now();
    const copy: SavedPromptRecord = {
      ...existing,
      id: crypto.randomUUID(),
      title: `${existing.title} (copia)`.slice(0, 120),
      blocks: { ...existing.blocks },
      createdAt: now,
      updatedAt: now,
    };
    await db.prompts.add(copy);
    return copy;
  },

  async deletePrompt(id: string): Promise<void> {
    await db.prompts.delete(id);
  },
};
