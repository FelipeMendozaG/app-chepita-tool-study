import { MainNavbar } from "@/components/layout/main-navbar";
import { PromptBuilderWorkspace } from "@/components/prompt-builder/PromptBuilderWorkspace";

export default function PromptsPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <MainNavbar />
      <main className="flex flex-1 flex-col">
        <PromptBuilderWorkspace />
      </main>
    </div>
  );
}
