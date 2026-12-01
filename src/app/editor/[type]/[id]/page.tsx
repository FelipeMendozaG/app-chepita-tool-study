import { Suspense } from "react";
import { EditorClientLoader } from "@/components/editor/editor-client-loader";

function EditorFallback() {
  return (
    <div className="flex h-screen flex-col bg-background">
      <div className="h-14 border-b border-border bg-card" />
      <div className="flex flex-1 gap-4 p-4">
        <div className="hidden w-72 animate-pulse rounded-xl bg-card lg:block" />
        <div className="flex-1 animate-pulse rounded-xl bg-card" />
        <div className="hidden w-80 animate-pulse rounded-xl bg-card lg:block" />
      </div>
    </div>
  );
}

async function EditorRouteContent({
  params,
}: {
  params: Promise<{ type: string; id: string }>;
}) {
  const { type, id } = await params;
  return <EditorClientLoader routeType={type} projectId={id} />;
}

export default function EditorPage({
  params,
}: PageProps<"/editor/[type]/[id]">) {
  return (
    <Suspense fallback={<EditorFallback />}>
      <EditorRouteContent params={params} />
    </Suspense>
  );
}
