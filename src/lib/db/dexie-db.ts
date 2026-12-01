"use client";

import Dexie, { type EntityTable } from "dexie";
import type { DiagramTypeId } from "@/lib/diagram-types";

export interface ProjectRecord {
  id: string;
  title: string;
  type: DiagramTypeId;
  schemaVersion: number;
  data: Record<string, unknown>;
  createdAt: number;
  updatedAt: number;
}

export interface AssetRecord {
  id: string;
  projectId: string;
  name: string;
  mimeType: string;
  blob: Blob;
  createdAt: number;
}

class StudyChepitaDB extends Dexie {
  projects!: EntityTable<ProjectRecord, "id">;
  assets!: EntityTable<AssetRecord, "id">;

  constructor() {
    super("app-study-chepita-db");
    this.version(1).stores({
      projects: "&id, type, title, updatedAt, createdAt",
    });
    this.version(2).stores({
      projects: "&id, type, title, updatedAt, createdAt",
      assets: "&id, projectId, createdAt",
    });
  }
}

export const db = new StudyChepitaDB();
