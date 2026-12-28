"use client";

import { liveProjects, projects, toolkit, type ToolGroup } from "@/lib/projects";
import { STAGES } from "@/lib/stages";
import { useRun } from "./run-provider";
import { CallLine, Item, SectionHeader, StepScope } from "./step";

const ICONS: Record<string, string> = {
  agent: "M5 9h14v10H5zM12 9V5M9.5 13v2M14.5 13v2M2.5 13v3M21.5 13v3",
  chip: "M6 6h12v12H6zM10 10h4v4h-4zM9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3",
  database:
    "M5 6c0-1.7 3.1-3 7-3s7 1.3 7 3-3.1 3-7 3-7-1.3-7-3zM5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12c0 1.7 3.1 3 7 3s7-1.3 7-3",
  flask: "M9 3h6M10 3v6L5 19a1.5 1.5 0 0 0 1.4 2h11.2A1.5 1.5 0 0 0 19 19L14 9V3M7.5 15h9",
};

const nameOf = (id: string) => projects.find((p) => p.id === id)!.name;

const pill = "rounded-md border px-2.5 py-1 font-mono text-xs leading-5";
const proof =
  "cursor-pointer text-fg underline decoration-line-strong underline-offset-4 transition-colors hover:text-accent hover:decoration-accent";

function ToolCard({ group }: { group: ToolGroup }) {
  const { showProjects, showCard } = useRun();
  return (
    <>
      <div className="flex items-center gap-3">
        <span className="grid size-8 shrink-0 place-items-center rounded-md border border-line bg-line/50 text-muted">
          <svg
            aria-hidden
            viewBox="0 0 24 24"
            className="size-[1.125rem]"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d={ICONS[group.icon]} />
          </svg>
        </span>
        <h3 className="text-base font-semibold tracking-tight">{group.title}</h3>
      </div>

      <ul className="mt-4 mb-6 flex flex-wrap gap-2">
        {group.tools.map(({ name, projects: ids }) => (
          <li key={name}>
            {ids.length > 0 ? (
              <button
                type="button"
                title={`Show projects using ${name}`}
                onClick={() => showProjects({ label: name, ids })}
                className={`${pill} cursor-pointer border-line-strong transition-colors hover:border-accent hover:text-accent`}
              >
                {name}
              </button>
            ) : (
              <span className={`${pill} inline-block border-line bg-line/40 text-muted`}>
                {name}
              </span>
            )}
          </li>
        ))}
      </ul>

      <p className="mt-auto border-t border-line pt-3.5 font-mono text-xs leading-6 text-muted">
        Used in:{" "}
        {group.usedIn.map((id, i) => (
          <span key={id}>
            {i > 0 && " · "}
            <button type="button" onClick={() => showCard(id)} className={proof}>
              {nameOf(id)}
            </button>
          </span>
        ))}
        {group.showLiveCount && (
          <>
            {" · "}
            <button
              type="button"
              onClick={() =>
                showProjects({ label: "Live deploys", ids: liveProjects.map((p) => p.id) })
              }
              className={proof}
            >
              {liveProjects.length} live deploys
            </button>
          </>
        )}{" "}
        <span aria-hidden>↗</span>
      </p>
    </>
  );
}

export function Toolkit() {
  return (
    <section
      id={STAGES[3]}
      tabIndex={-1}
      aria-labelledby="toolkit-title"
      className="stage border-t border-line pt-10 pb-12 lg:pt-12 lg:pb-14"
    >
      <StepScope stage={3}>
        <CallLine stage={3} />
        <Item className="mt-8">
          <SectionHeader id="toolkit-title" eyebrow="STAGE 04 · Toolkit" title="What I build with">
            Tools grouped by where I actually used them, not a random logo wall.
          </SectionHeader>
        </Item>
        <div className="mt-8 grid gap-4 md:grid-cols-2 lg:max-xl:grid-cols-1">
          {toolkit.map((group, i) => (
            <Item key={group.title} delay={80 + i * 90} className="h-full">
              <div className="flex h-full flex-col rounded-xl border border-line bg-card p-4 transition-colors hover:border-line-strong sm:p-5">
                <ToolCard group={group} />
              </div>
            </Item>
          ))}
        </div>
      </StepScope>
    </section>
  );
}
