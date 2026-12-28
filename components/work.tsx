"use client";

import { useRef, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { isReady, projects, STATUSES, type Project } from "@/lib/projects";
import { AgentLog } from "./agent-log";
import { ProjectDemo } from "./demos";
import { Beat, ChapterSection, Scene } from "./scene";
import { useStory } from "./story-provider";

type Voice = "human" | "engineer";
const VOICES: { id: Voice; label: string }[] = [
  { id: "human", label: "Human" },
  { id: "engineer", label: "Engineer" },
];

/* A card tells its story in this order. The status badge is the last word. */
const AT = {
  head: 0,
  problem: 200,
  approach: 420,
  result: 640,
  eval: 820,
  limits: 960,
  links: 1080,
  demo: 1200,
  badge: 1450,
};

function VoiceToggle({
  name,
  voice,
  onChange,
}: {
  name: string;
  voice: Voice;
  onChange: (voice: Voice) => void;
}) {
  return (
    <div
      role="group"
      aria-label={`How ${name} is explained`}
      className="relative grid grid-cols-2 rounded-lg border border-line-strong bg-bg p-0.5 text-xs"
    >
      <span
        aria-hidden
        className={`absolute inset-y-0.5 left-0.5 w-[calc(50%-2px)] rounded-md bg-line-strong transition-transform duration-200 ${
          voice === "engineer" ? "translate-x-full" : ""
        }`}
      />
      {VOICES.map(({ id, label }) => (
        <button
          key={id}
          type="button"
          aria-pressed={voice === id}
          onClick={() => onChange(id)}
          className={`relative h-8 cursor-pointer px-2.5 transition-colors ${
            voice === id ? "text-fg" : "text-muted hover:text-fg"
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

function Row({ label, at, children }: { label: string; at: number; children: ReactNode }) {
  return (
    <Beat at={at} className="gap-4 sm:grid sm:grid-cols-[6.5rem_minmax(0,1fr)]">
      <dt className="font-mono text-xs leading-6 text-muted">{label}</dt>
      <dd className="max-w-[84ch] text-sm leading-6 text-pretty">{children}</dd>
    </Beat>
  );
}

const undocumented = <span className="text-muted">Not documented here yet.</span>;

function ProjectCard({ project }: { project: Project }) {
  const [voice, setVoice] = useState<Voice>("human");
  const status = STATUSES[project.status];

  return (
    <Beat
      as="article"
      id={project.id}
      tabIndex={-1}
      aria-labelledby={`${project.id}-title`}
      className="scroll-mt-16 rounded-xl border border-line bg-card p-4 transition-colors outline-none hover:border-line-strong focus:border-accent sm:p-5 lg:scroll-mt-24"
    >
      <header className="flex flex-wrap items-start justify-between gap-3 border-b border-line pb-4">
        <div className="min-w-0">
          <h3 id={`${project.id}-title`} className="text-lg leading-6 font-semibold tracking-tight">
            {project.name}
          </h3>
          <p className="mt-1.5 font-mono text-xs leading-relaxed text-muted">
            {project.stack.join(" · ")}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Beat as="span" enter="land" at={AT.badge}>
            <span
              className={`rounded-full border px-2.5 py-0.5 text-xs whitespace-nowrap ${status.badge}`}
            >
              {status.label}
            </span>
          </Beat>
          <VoiceToggle name={project.name} voice={voice} onChange={setVoice} />
        </div>
      </header>

      <dl className="mt-4 space-y-2 sm:space-y-1">
        <Row label="PROBLEM" at={AT.problem}>
          {project.problem}
        </Row>
        <Row label="APPROACH" at={AT.approach}>
          {/* Both versions share one grid cell, so switching never changes the card height. */}
          <span className="grid">
            {VOICES.map(({ id }) => (
              <span
                key={id}
                className={`col-start-1 row-start-1 transition-opacity duration-200 ${
                  voice === id ? "" : "invisible opacity-0"
                }`}
              >
                {project.approach[id]}
              </span>
            ))}
          </span>
        </Row>
        <Row label="RESULT" at={AT.result}>
          {project.result}
        </Row>
        <Row label="EVAL" at={AT.eval}>
          {project.eval ?? undocumented}
        </Row>
        <Row label="KNOWN LIMITS" at={AT.limits}>
          {project.limits ?? undocumented}
        </Row>
        <Row label="LINKS" at={AT.links}>
          <span className="flex flex-wrap gap-x-5">
            {project.links.map(({ label, url }) =>
              isReady({ url }) ? (
                <a
                  key={label}
                  href={url}
                  target="_blank"
                  rel="noopener"
                  aria-label={`${project.name}: ${label}`}
                  className="text-accent underline-offset-4 hover:underline"
                >
                  [ {label} ↗ ]
                </a>
              ) : (
                <span key={label} className="text-muted">
                  [ {label} link pending ]
                </span>
              ),
            )}
          </span>
        </Row>
      </dl>

      <Beat at={AT.demo}>
        <ProjectDemo project={project} />
      </Beat>
    </Beat>
  );
}

export function Work() {
  const { showAll, setShowAll } = useStory();
  const button = useRef<HTMLButtonElement>(null);
  const cards = [...projects.filter((p) => p.featured), ...projects.filter((p) => !p.featured)];
  const extra = projects.filter((p) => !p.featured).length;

  const toggle = () => {
    flushSync(() => setShowAll(!showAll));
    // Collapsing removes everything above the button, so keep it in view.
    if (showAll) button.current?.scrollIntoView({ block: "center", behavior: "instant" });
  };

  return (
    <ChapterSection id="work" labelledBy="work-title">
      <AgentLog />
      <Scene chapter="work" ms={600} hold={350} className="mt-10">
        <Beat>
          <h2
            id="work-title"
            className="scroll-mt-20 text-4xl leading-[1.1] font-bold tracking-[-0.03em] sm:text-5xl"
          >
            Projects
          </h2>
        </Beat>
      </Scene>

      <div id="projects" className="mt-6 space-y-5">
        {cards.map((project) => (
          <Scene
            key={project.id}
            chapter="work"
            line={0.8}
            ms={2000}
            hold={700}
            data-collapsed={project.featured || showAll ? undefined : ""}
          >
            <ProjectCard project={project} />
          </Scene>
        ))}
      </div>

      {extra > 0 && (
        <Scene chapter="work" ms={500} hold={100} className="mt-6">
          <Beat>
            <button
              ref={button}
              type="button"
              aria-expanded={showAll}
              aria-controls="projects"
              onClick={toggle}
              className="btn"
            >
              {showAll ? "Show fewer" : `View ${extra} more`}
              <span aria-hidden>{showAll ? "↑" : "↓"}</span>
            </button>
          </Beat>
        </Scene>
      )}
    </ChapterSection>
  );
}
