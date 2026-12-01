"use client";

import { db, type AssetRecord } from "@/lib/db/dexie-db";

export const ALLOWED_IMAGE_MIME_TYPES = [
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
] as const;

export const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB

export interface SerializedBackupAsset {
  id: string;
  name: string;
  mimeType: string;
  dataUrl: string;
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
      } else {
        reject(new Error("No se pudo convertir la imagen a Data URL."));
      }
    };
    reader.onerror = () =>
      reject(new Error("Error al leer los datos binarios de la imagen."));
    reader.readAsDataURL(blob);
  });
}

async function dataUrlToBlob(dataUrl: string): Promise<Blob> {
  const response = await fetch(dataUrl);
  return response.blob();
}

export const assetService = {
  async saveAsset(projectId: string, file: File): Promise<AssetRecord> {
    if (
      !(ALLOWED_IMAGE_MIME_TYPES as readonly string[]).includes(file.type)
    ) {
      throw new Error(
        "Formato de imagen no válido. Usa PNG, JPG, JPEG, WEBP o GIF.",
      );
    }

    if (file.size > MAX_IMAGE_BYTES) {
      throw new Error(
        "La imagen supera el límite máximo permitido de 10 MB.",
      );
    }

    const record: AssetRecord = {
      id: crypto.randomUUID(),
      projectId,
      name: (file.name || "imagen").slice(0, 160),
      mimeType: file.type,
      blob: file,
      createdAt: Date.now(),
    };

    await db.assets.add(record);
    return record;
  },

  async getAssetObjectUrl(assetId: string): Promise<string | null> {
    const record = await db.assets.get(assetId);
    if (!record) return null;
    return URL.createObjectURL(record.blob);
  },

  async getAssetDataUrl(assetId: string): Promise<string | null> {
    const record = await db.assets.get(assetId);
    if (!record) return null;
    return blobToDataUrl(record.blob);
  },

  async listProjectAssets(projectId: string): Promise<AssetRecord[]> {
    const records = await db.assets
      .where("projectId")
      .equals(projectId)
      .toArray();
    return records.sort((a, b) => b.createdAt - a.createdAt);
  },

  async deleteAsset(assetId: string): Promise<void> {
    await db.assets.delete(assetId);
  },

  async deleteProjectAssets(projectId: string): Promise<void> {
    await db.assets.where("projectId").equals(projectId).delete();
  },

  async cloneProjectAssets(
    sourceProjectId: string,
    targetProjectId: string,
  ): Promise<void> {
    const existing = await this.listProjectAssets(sourceProjectId);
    if (existing.length === 0) return;

    const now = Date.now();
    await db.assets.bulkAdd(
      existing.map((item) => ({
        id: item.id,
        projectId: targetProjectId,
        name: item.name,
        mimeType: item.mimeType,
        blob: item.blob,
        createdAt: now,
      })),
    );
  },

  async exportProjectAssetsBase64(
    projectId: string,
  ): Promise<SerializedBackupAsset[]> {
    const records = await this.listProjectAssets(projectId);
    return Promise.all(
      records.map(async (item) => ({
        id: item.id,
        name: item.name,
        mimeType: item.mimeType,
        dataUrl: await blobToDataUrl(item.blob),
      })),
    );
  },

  async importProjectAssetsBase64(
    projectId: string,
    assets: SerializedBackupAsset[],
  ): Promise<Record<string, string>> {
    const idMap: Record<string, string> = {};
    const now = Date.now();

    for (const item of assets) {
      if (!item.dataUrl.startsWith("data:image/")) continue;
      const blob = await dataUrlToBlob(item.dataUrl);
      const newId = crypto.randomUUID();
      idMap[item.id] = newId;
      await db.assets.add({
        id: newId,
        projectId,
        name: item.name.slice(0, 160),
        mimeType: item.mimeType,
        blob,
        createdAt: now,
      });
    }

    return idMap;
  },
};
