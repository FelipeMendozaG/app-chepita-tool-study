import { isDiagramTypeId, type DiagramTypeId } from "@/lib/diagram-types";
import type { SerializedBackupAsset } from "@/lib/db/asset-service";

export const BACKUP_FORMAT_ID = "app-study-chepita-backup" as const;
export const BACKUP_SCHEMA_VERSION = 1 as const;

export interface ProjectBackupPayload {
  title: string;
  type: DiagramTypeId;
  data: Record<string, unknown>;
  createdAt?: number;
  updatedAt?: number;
}

export interface ProjectBackupV1 {
  format: typeof BACKUP_FORMAT_ID;
  schemaVersion: typeof BACKUP_SCHEMA_VERSION;
  exportedAt: string;
  project: ProjectBackupPayload;
  assets?: SerializedBackupAsset[];
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Valida que un objeto JSON desconocido cumpla con el contrato ProjectBackupV1.
 * Retorna el payload validado o un mensaje de error en español.
 */
export function parseProjectBackup(
  raw: unknown,
): { ok: true; value: ProjectBackupV1 } | { ok: false; error: string } {
  if (!isPlainObject(raw)) {
    return {
      ok: false,
      error: "El archivo no contiene un objeto JSON válido.",
    };
  }

  if (raw.format !== BACKUP_FORMAT_ID) {
    return {
      ok: false,
      error: "El archivo no corresponde a un respaldo de Chepita Study.",
    };
  }

  if (raw.schemaVersion !== BACKUP_SCHEMA_VERSION) {
    return {
      ok: false,
      error: "La versión del archivo de respaldo no es compatible.",
    };
  }

  if (typeof raw.exportedAt !== "string" || !raw.exportedAt.trim()) {
    return {
      ok: false,
      error: "El respaldo no incluye una fecha de exportación válida.",
    };
  }

  if (!isPlainObject(raw.project)) {
    return {
      ok: false,
      error: "El respaldo no contiene la información del proyecto.",
    };
  }

  const { title, type, data, createdAt, updatedAt } = raw.project;

  if (typeof title !== "string" || title.trim().length === 0) {
    return {
      ok: false,
      error: "El proyecto del respaldo debe tener un título válido.",
    };
  }

  if (typeof type !== "string" || !isDiagramTypeId(type)) {
    return {
      ok: false,
      error: "El tipo de diagrama del respaldo no es reconocido.",
    };
  }

  if (!isPlainObject(data)) {
    return {
      ok: false,
      error: "Los datos internos del diagrama en el respaldo son inválidos.",
    };
  }

  const normalizedCreatedAt =
    typeof createdAt === "number" && Number.isFinite(createdAt)
      ? createdAt
      : undefined;
  const normalizedUpdatedAt =
    typeof updatedAt === "number" && Number.isFinite(updatedAt)
      ? updatedAt
      : undefined;

  const assets: SerializedBackupAsset[] | undefined = Array.isArray(raw.assets)
    ? raw.assets.filter(
        (item): item is SerializedBackupAsset =>
          isPlainObject(item) &&
          typeof item.id === "string" &&
          typeof item.name === "string" &&
          typeof item.mimeType === "string" &&
          typeof item.dataUrl === "string",
      )
    : undefined;

  return {
    ok: true,
    value: {
      format: BACKUP_FORMAT_ID,
      schemaVersion: BACKUP_SCHEMA_VERSION,
      exportedAt: raw.exportedAt,
      project: {
        title: title.trim().slice(0, 120),
        type,
        data,
        createdAt: normalizedCreatedAt,
        updatedAt: normalizedUpdatedAt,
      },
      ...(assets && assets.length > 0 ? { assets } : {}),
    },
  };
}
