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

class StudyChepitaDB extends Dexie {
  projects!: EntityTable<ProjectRecord, "id">;

  constructor() {
    super("app-study-chepita-db");
    this.version(1).stores({
      projects: "&id, type, title, updatedAt, createdAt",
    });
  }
}

export const db = new StudyChepitaDB();
