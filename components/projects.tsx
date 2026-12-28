"use client";

import { useState, type ReactNode } from "react";
import {
  isReady,
  matchesFilter,
  projects,
  STATUSES,
  type Project,
  type Status,
} from "@/lib/projects";
import { CARD_MS } from "@/lib/run";
import { STAGES } from "@/lib/stages";
import { ProjectDemo } from "./demos";
import { useRun } from "./run-provider";
import { CallLine, Item, SectionHeader, StepScope } from "./step";

type Voice = "human" | "engineer";
const VOICES: { id: Voice; label: string }[] = [
  { id: "human", label: "Human" },
  { id: "engineer", label: "Engineer" },
];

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

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="gap-4 sm:grid sm:grid-cols-[6.5rem_minmax(0,1fr)]">
      <dt className="font-mono text-xs leading-6 text-muted">{label}</dt>
      <dd className="max-w-[84ch] text-sm leading-6 text-pretty">{children}</dd>
    </div>
  );
}

const undocumented = <span className="text-muted">Not documented here yet.</span>;

function ProjectCard({ project }: { project: Project }) {
  const [voice, setVoice] = useState<Voice>("human");
  const status = STATUSES[project.status];

  return (
    <article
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
          <span
            className={`rounded-full border px-2.5 py-0.5 text-xs whitespace-nowrap ${status.badge}`}
          >
            {status.label}
          </span>
          <VoiceToggle name={project.name} voice={voice} onChange={setVoice} />
        </div>
      </header>

      <dl className="mt-4 space-y-2 sm:space-y-1">
        <Row label="PROBLEM">{project.problem}</Row>
        <Row label="APPROACH">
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
        <Row label="RESULT">{project.result}</Row>
        <Row label="EVAL">{project.eval ?? undocumented}</Row>
        <Row label="KNOWN LIMITS">{project.limits ?? undocumented}</Row>
        <Row label="LINKS">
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

      <ProjectDemo project={project} />
    </article>
  );
}

export function Projects() {
  const { filter, setFilter } = useRun();
  const shown = projects.filter((p) => matchesFilter(p, filter));
  const activeStatus = filter && "status" in filter ? filter.status : null;
  const tool = filter && "label" in filter ? filter : null;

  const pills: { status: Status | null; label: string; count: number }[] = [
    { status: null, label: "All", count: projects.length },
    ...(Object.keys(STATUSES) as Status[]).map((status) => ({
      status,
      label: STATUSES[status].label,
      count: projects.filter((p) => p.status === status).length,
    })),
  ];

  return (
    <section
      id={STAGES[1]}
      tabIndex={-1}
      aria-labelledby="projects-title"
      className="stage border-t border-line pt-10 pb-12 lg:pt-12 lg:pb-14"
    >
      <StepScope stage={1}>
        <CallLine stage={1} />
        <Item className="mt-8">
          <SectionHeader id="projects-title" title="Projects" />
          <div
            role="group"
            aria-label="Filter projects by status"
            className="mt-5 flex flex-wrap gap-2"
          >
            {pills.map(({ status, label, count }) => {
              const on = !tool && activeStatus === status;
              return (
                <button
                  key={label}
                  type="button"
                  aria-pressed={on}
                  onClick={() => setFilter(status && { status })}
                  className={`flex h-9 cursor-pointer items-center gap-2 rounded-full border px-3.5 text-[0.8125rem] transition-colors ${
                    on
                      ? "border-accent bg-accent/10 text-fg"
                      : "border-line-strong text-muted hover:border-faint hover:text-fg"
                  }`}
                >
                  {on && status && (
                    <span aria-hidden className={`size-1.5 rounded-full ${STATUSES[status].dot}`} />
                  )}
                  {label} ({count})
                </button>
              );
            })}
            {tool && (
              <button
                type="button"
                aria-label={`Clear filter: ${tool.label}`}
                onClick={() => setFilter(null)}
                className="flex h-9 cursor-pointer items-center gap-2 rounded-full border border-accent bg-accent/10 px-3.5 text-[0.8125rem]"
              >
                {tool.label} ({tool.ids.length}) <span aria-hidden>×</span>
              </button>
            )}
          </div>
        </Item>

        <div className="mt-6 space-y-5">
          {shown.map((project, i) => (
            <Item key={project.id} delay={i * CARD_MS}>
              <ProjectCard project={project} />
            </Item>
          ))}
        </div>
      </StepScope>
    </section>
  );
}
