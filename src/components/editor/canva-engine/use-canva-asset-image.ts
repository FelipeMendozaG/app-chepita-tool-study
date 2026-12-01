"use client";

import * as React from "react";
import { assetService } from "@/lib/db/asset-service";

export function useCanvaAssetImage(assetId: string | undefined): {
  image: HTMLImageElement | null;
  status: "loading" | "loaded" | "error";
} {
  const [image, setImage] = React.useState<HTMLImageElement | null>(null);
  const [status, setStatus] = React.useState<"loading" | "loaded" | "error">(
    "loading",
  );

  React.useEffect(() => {
    let active = true;
    let objectUrl: string | null = null;

    if (!assetId) {
      return;
    }

    assetService
      .getAssetObjectUrl(assetId)
      .then((url) => {
        if (!active) {
          if (url) URL.revokeObjectURL(url);
          return;
        }
        if (!url) {
          setImage(null);
          setStatus("error");
          return;
        }
        objectUrl = url;
        const img = new window.Image();
        img.onload = () => {
          if (!active) return;
          setImage(img);
          setStatus("loaded");
        };
        img.onerror = () => {
          if (!active) return;
          setImage(null);
          setStatus("error");
        };
        img.src = url;
      })
      .catch(() => {
        if (active) {
          setImage(null);
          setStatus("error");
        }
      });

    return () => {
      active = false;
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [assetId]);

  if (!assetId) {
    return { image: null, status: "error" };
  }

  return { image, status };
}
