"use client";

import dynamic from "next/dynamic";

const EditorShell = dynamic(
  () => import("@/components/editor/editor-shell"),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-screen flex-col bg-background">
        <div className="h-14 border-b border-border bg-card" />
        <div className="flex flex-1 gap-4 p-4">
          <div className="hidden w-72 animate-pulse rounded-xl bg-card lg:block" />
          <div className="flex-1 animate-pulse rounded-xl bg-card" />
          <div className="hidden w-80 animate-pulse rounded-xl bg-card lg:block" />
        </div>
      </div>
    ),
  },
);

interface EditorClientLoaderProps {
  routeType: string;
  projectId: string;
}

export function EditorClientLoader({
  routeType,
  projectId,
}: EditorClientLoaderProps) {
  return <EditorShell routeType={routeType} projectId={projectId} />;
}
