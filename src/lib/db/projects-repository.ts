"use client";

import type { DiagramTypeId } from "@/lib/diagram-types";
import { assetService } from "@/lib/db/asset-service";
import { db, type ProjectRecord } from "@/lib/db/dexie-db";
import {
  BACKUP_FORMAT_ID,
  BACKUP_SCHEMA_VERSION,
  parseProjectBackup,
  type ProjectBackupV1,
} from "@/lib/db/backup-schema";

function normalizeTitle(title: string): string {
  const trimmed = title.trim();
  if (!trimmed) {
    throw new Error("El título del proyecto no puede estar vacío.");
  }
  return trimmed.slice(0, 120);
}

function remapAssetIdsInData(
  data: Record<string, unknown>,
  idMap: Record<string, string>,
): Record<string, unknown> {
  if (Object.keys(idMap).length === 0) return data;
  const raw = JSON.stringify(data);
  let replaced = raw;
  for (const [oldId, newId] of Object.entries(idMap)) {
    replaced = replaced.split(oldId).join(newId);
  }
  return JSON.parse(replaced) as Record<string, unknown>;
}

export const projectsRepository = {
  async listProjects(): Promise<ProjectRecord[]> {
    return db.projects.orderBy("updatedAt").reverse().toArray();
  },

  async getProjectById(id: string): Promise<ProjectRecord | undefined> {
    return db.projects.get(id);
  },

  async createProject(input: {
    title: string;
    type: DiagramTypeId;
  }): Promise<ProjectRecord> {
    const now = Date.now();
    const record: ProjectRecord = {
      id: crypto.randomUUID(),
      title: normalizeTitle(input.title),
      type: input.type,
      schemaVersion: 1,
      data: {},
      createdAt: now,
      updatedAt: now,
    };
    await db.projects.add(record);
    return record;
  },

  async renameProject(id: string, title: string): Promise<ProjectRecord> {
    const existing = await db.projects.get(id);
    if (!existing) {
      throw new Error("No se encontró el proyecto solicitado.");
    }
    const updated: ProjectRecord = {
      ...existing,
      title: normalizeTitle(title),
      updatedAt: Date.now(),
    };
    await db.projects.put(updated);
    return updated;
  },

  async updateProjectData(
    id: string,
    data: Record<string, unknown>,
  ): Promise<ProjectRecord> {
    const existing = await db.projects.get(id);
    if (!existing) {
      throw new Error("No se encontró el proyecto solicitado.");
    }
    const updated: ProjectRecord = {
      ...existing,
      data: structuredClone(data),
      updatedAt: Date.now(),
    };
    await db.projects.put(updated);
    return updated;
  },

  async duplicateProject(id: string): Promise<ProjectRecord> {
    const existing = await db.projects.get(id);
    if (!existing) {
      throw new Error("No se encontró el proyecto a duplicar.");
    }
    const now = Date.now();
    const copyTitle = `${existing.title} (copia)`.slice(0, 120);
    const clonedData = structuredClone(existing.data);
    const newId = crypto.randomUUID();
    const duplicate: ProjectRecord = {
      id: newId,
      title: copyTitle,
      type: existing.type,
      schemaVersion: existing.schemaVersion,
      data: clonedData,
      createdAt: now,
      updatedAt: now,
    };
    await db.projects.add(duplicate);
    await assetService.cloneProjectAssets(existing.id, newId);
    return duplicate;
  },

  async deleteProject(id: string): Promise<void> {
    await db.projects.delete(id);
    await assetService.deleteProjectAssets(id);
  },

  async exportProjectBackup(id: string): Promise<ProjectBackupV1> {
    const existing = await db.projects.get(id);
    if (!existing) {
      throw new Error("No se encontró el proyecto para exportar.");
    }
    const assets = await assetService.exportProjectAssetsBase64(existing.id);

    return {
      format: BACKUP_FORMAT_ID,
      schemaVersion: BACKUP_SCHEMA_VERSION,
      exportedAt: new Date().toISOString(),
      project: {
        title: existing.title,
        type: existing.type,
        data: structuredClone(existing.data),
        createdAt: existing.createdAt,
        updatedAt: existing.updatedAt,
      },
      ...(assets.length > 0 ? { assets } : {}),
    };
  },

  async importProjectBackup(rawJson: unknown): Promise<ProjectRecord> {
    const parsed = parseProjectBackup(rawJson);
    if (!parsed.ok) {
      throw new Error(parsed.error);
    }
    const now = Date.now();
    const { project, assets } = parsed.value;
    const newProjectId = crypto.randomUUID();

    let nextData = structuredClone(project.data);
    if (assets && assets.length > 0) {
      const idMap = await assetService.importProjectAssetsBase64(
        newProjectId,
        assets,
      );
      nextData = remapAssetIdsInData(nextData, idMap);
    }

    const record: ProjectRecord = {
      id: newProjectId,
      title: project.title,
      type: project.type,
      schemaVersion: 1,
      data: nextData,
      createdAt: project.createdAt ?? now,
      updatedAt: now,
    };
    await db.projects.add(record);
    return record;
  },
};
