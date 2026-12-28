import { existsSync } from "node:fs";
import { join } from "node:path";
import { AskDialog } from "@/components/ask-dialog";
import { Contact } from "@/components/contact";
import { DevChecklist } from "@/components/dev-checklist";
import { Hero } from "@/components/hero";
import { ProgressMenu, ProgressStrip } from "@/components/progress-menu";
import { StoryProvider } from "@/components/story-provider";
import { Toaster } from "@/components/toaster";
import { TopBar } from "@/components/top-bar";

export default function Page() {
  // Drop the file into /public and the placeholder is replaced on the next build.
  const hasPhoto = existsSync(join(process.cwd(), "public", "parineeta.jpg"));

  return (
    <StoryProvider>
      <TopBar />
      <ProgressStrip />
      <div className="mx-auto flex max-w-[1440px]">
        <main className="min-w-0 flex-1 px-4 sm:px-6">
          <Hero hasPhoto={hasPhoto} />
          <Contact />
        </main>
        <ProgressMenu />
      </div>
      <AskDialog />
      <Toaster />
      {process.env.NODE_ENV === "development" && <DevChecklist />}
    </StoryProvider>
  );
}
