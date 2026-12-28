import { existsSync } from "node:fs";
import { join } from "node:path";
import { About } from "@/components/about";
import { AskDialog } from "@/components/ask-dialog";
import { Contact } from "@/components/contact";
import { DevChecklist } from "@/components/dev-checklist";
import { Hero } from "@/components/hero";
import { HowIWork } from "@/components/how-i-work";
import { Journey } from "@/components/journey";
import { OffTheClock } from "@/components/off-the-clock";
import { ProgressMenu, ProgressStrip } from "@/components/progress-menu";
import { RightNow } from "@/components/right-now";
import { StoryProvider } from "@/components/story-provider";
import { Toaster } from "@/components/toaster";
import { TopBar } from "@/components/top-bar";
import { Work } from "@/components/work";

export default function Page() {
  // Drop the file into /public and the placeholder is replaced on the next build.
  const hasPhoto = existsSync(join(process.cwd(), "public", "parineeta.jpg"));

  return (
    <StoryProvider>
      <a
        href="#about"
        className="btn btn-solid fixed top-3 left-4 z-50 -translate-y-20 focus:translate-y-0"
      >
        Skip to content
      </a>
      <TopBar />
      <ProgressStrip />
      <div className="mx-auto flex max-w-[1440px]">
        <main className="min-w-0 flex-1 px-4 sm:px-6">
          <Hero hasPhoto={hasPhoto} />
          <About hasPhoto={hasPhoto} />
          <Work />
          <Journey />
          <HowIWork />
          <RightNow />
          <OffTheClock />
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
