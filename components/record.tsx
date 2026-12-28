"use client";

import { motion, useScroll } from "framer-motion";
import { useRef } from "react";
import {
  achievements,
  experience,
  isReady,
  liveProjects,
  projects,
  STATUSES,
  type Project,
  type Status,
} from "@/lib/projects";
import { BADGE_MS } from "@/lib/run";
import { STAGES } from "@/lib/stages";
import { AskPanel } from "./ask-panel";
import { useRun } from "./run-provider";
import { CallLine, Item, SectionHeader, StepScope } from "./step";

function Internships() {
  const { motionOn } = useRun();
  const ref = useRef<HTMLOListElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 80%", "end 60%"] });

  return (
    <div>
      <SectionHeader id="internships-title" title="Prior internships" />
      <ol ref={ref} className="relative mt-7 space-y-4 pl-7 sm:pl-9">
        <li aria-hidden className="absolute inset-y-0 left-[4.5px] w-0.5 bg-line-strong">
          <motion.span
            className="absolute inset-0 origin-top bg-accent"
            style={{ scaleY: motionOn ? scrollYProgress : 1 }}
          />
        </li>
        {experience.map((job) => (
          <li key={job.company} className="relative">
            <span
              aria-hidden
              className="absolute top-6 -left-7 size-[11px] rounded-full bg-accent ring-4 ring-bg sm:-left-9"
            />
            <div className="rounded-xl border border-line bg-card p-4 transition-colors hover:border-line-strong sm:p-5">
              <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
                <h3 className="text-base font-semibold tracking-tight">{job.company}</h3>
                <span className="rounded-full border border-accent/40 bg-accent/10 px-2.5 py-0.5 text-xs text-accent">
                  {job.location}
                </span>
              </div>
              <p className="mt-1 text-sm text-muted">
                {job.role} ({job.dates})
              </p>
              <p className="mt-2.5 max-w-[84ch] text-sm leading-6 text-pretty">
                {job.summary}
              </p>
            </div>
          </li>
        ))}
      </ol>
      <p className="mt-5 text-sm leading-6 text-muted">{achievements.join(" · ")}</p>
    </div>
  );
}

const CLAIMS: Record<Status, string> = {
  in_service: "verified: live demo",
  partial: "verified: frontend only",
  not_deployed: "verified: repo (not deployed)",
  research: "research / confirm public link",
};

function Claim({ project, delay }: { project: Project; delay: number }) {
  const link = project.links.find(isReady)!;
  const pending = project.status === "in_service" && !liveProjects.includes(project);
  const { badge, dot } = STATUSES[pending ? "not_deployed" : project.status];

  return (
    <div className="flex h-full flex-col justify-between gap-3 rounded-xl border border-line bg-card p-4 transition-colors hover:border-line-strong">
      <div className="min-w-0">
        <a
          href={link.url}
          target="_blank"
          rel="noopener"
          className="inline-block font-medium underline-offset-4 hover:text-accent hover:underline"
        >
          {project.name}&nbsp;<span aria-hidden>↗</span>
        </a>
        <p className="mt-1 font-mono text-xs leading-4 text-muted [overflow-wrap:anywhere]">
          {link.url.replace("https://", "").replace(/\/$/, "")}
        </p>
      </div>
      <Item delay={delay}>
        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[0.6875rem] leading-5 whitespace-nowrap ${badge}`}
        >
          <span aria-hidden className={`size-1.5 shrink-0 rounded-full ${dot}`} />
          {pending ? "live link pending" : CLAIMS[project.status]}
        </span>
      </Item>
    </div>
  );
}

function VerifyClaims() {
  return (
    <StepScope stage={4}>
      <CallLine stage={4} />
      <h3 className="sr-only">Project status</h3>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {projects.map((project, i) => (
          <li key={project.id}>
            <Claim project={project} delay={i * BADGE_MS} />
          </li>
        ))}
      </ul>
    </StepScope>
  );
}

/** Stage 05: prior internships, verification, and the scripted Q&A panel. */
export function Record() {
  return (
    <section
      id={STAGES[4]}
      tabIndex={-1}
      aria-labelledby="internships-title"
      className="stage space-y-12 border-t border-line pt-10 pb-12 lg:pt-12 lg:pb-14"
    >
      <Internships />
      <VerifyClaims />
      <AskPanel />
    </section>
  );
}
