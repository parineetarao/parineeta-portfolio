import { existsSync } from "node:fs";
import { join } from "node:path";
import { AskDialog } from "@/components/ask-dialog";
import { Decision } from "@/components/decision";
import { DevChecklist } from "@/components/dev-checklist";
import { Hero } from "@/components/hero";
import { Observations } from "@/components/observations";
import { Projects } from "@/components/projects";
import { Record } from "@/components/record";
import { RunProvider } from "@/components/run-provider";
import { Toolkit } from "@/components/toolkit";
import { Toaster } from "@/components/toaster";
import { TopBar } from "@/components/top-bar";
import { TraceSidebar, TraceStrip } from "@/components/trace";

export default function Page() {
  // Drop the file into /public and the placeholder is replaced on the next build.
  const hasPhoto = existsSync(join(process.cwd(), "public", "parineeta.jpg"));

  return (
    <RunProvider>
      <a
        href="#read_projects"
        className="btn btn-accent sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:inline-flex focus:h-9 focus:px-3.5"
      >
        Skip to projects
      </a>
      <TopBar />
      <TraceStrip />
      <div className="mx-auto flex max-w-[1440px]">
        <main className="min-w-0 flex-1 px-4 sm:px-6">
          <Hero hasPhoto={hasPhoto} />
          <Projects />
          <Observations />
          <Toolkit />
          <Record />
          <Decision />
        </main>
        <TraceSidebar />
      </div>
      <AskDialog />
      <Toaster />
      {process.env.NODE_ENV === "development" && <DevChecklist />}
    </RunProvider>
  );
}
