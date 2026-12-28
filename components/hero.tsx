"use client";

import Image from "next/image";
import type { CSSProperties } from "react";
import { FADE_MS, taskTyped, TICK_MS } from "@/lib/run";
import { PLAN, RESUME_URL, STAGES, stageNumber, TASK } from "@/lib/stages";
import { Interests } from "./interests";
import { useRun } from "./run-provider";
import { CallLine, Item, StepScope, Typed } from "./step";

function PlanItem({ index, label }: { index: number; label: string }) {
  return (
    <li className="flex items-start gap-2.5">
      <svg aria-hidden viewBox="0 0 14 14" className="mt-[0.15rem] size-3.5 shrink-0" fill="none">
        <rect
          x="0.75"
          y="0.75"
          width="12.5"
          height="12.5"
          rx="2.5"
          className="stroke-faint"
          strokeWidth="1.25"
        />
        {/* Ticks one after another, once the task line has been typed. */}
        <g
          data-item
          data-tick
          style={{ "--d": `${taskTyped + FADE_MS + index * TICK_MS}ms` } as CSSProperties}
        >
          <rect x="0.75" y="0.75" width="12.5" height="12.5" rx="2.5" className="fill-accent" />
          <path d="M3.75 7.25l2.25 2.25 4.25-4.75" className="stroke-bg" strokeWidth="1.75" />
        </g>
      </svg>
      <span className="text-muted">{stageNumber(index)}.</span>
      <span>{label}</span>
    </li>
  );
}

function Portrait({ hasPhoto }: { hasPhoto: boolean }) {
  return (
    <div className="grid grid-cols-[10rem_minmax(0,1fr)] items-center gap-4 md:grid-cols-1">
      {hasPhoto ? (
        <Image
          src="/parineeta.jpg"
          alt="Parineeta Rao"
          width={828}
          height={819}
          preload
          sizes="(min-width: 1280px) 430px, (min-width: 1024px) 300px, (min-width: 768px) 280px, 160px"
          className="aspect-square w-full rounded-2xl border border-line object-cover"
        />
      ) : (
        <div className="grid aspect-square w-full place-items-center rounded-2xl border border-dashed border-line-strong bg-card font-mono text-xs text-muted">
          Photo placeholder
        </div>
      )}
      <p className="flex items-start gap-2.5 text-[0.8125rem] leading-5 text-pretty md:rounded-xl md:border md:border-line md:bg-card md:px-4 md:py-2.5">
        <span aria-hidden className="mt-[0.4rem] size-2 shrink-0 rounded-full bg-ok" />
        Looking for an AI/ML, Data Science, or Forward Deployed Engineering internship in Mumbai
      </p>
    </div>
  );
}

export function Hero({ hasPhoto }: { hasPhoto: boolean }) {
  const { status, stepForward, jumpTo, runAgent, skip, motionOn } = useRun();
  const now = status(0);

  return (
    <section
      id={STAGES[0]}
      tabIndex={-1}
      aria-labelledby="hero-title"
      className="stage grid gap-x-8 gap-y-5 pt-6 pb-12 md:grid-cols-[minmax(0,1fr)_280px] md:grid-rows-[auto_1fr] md:pt-7 lg:grid-cols-[minmax(0,1fr)_300px] lg:pb-16 xl:grid-cols-[minmax(0,1fr)_430px]"
    >
      <div>
        <p className="font-mono text-[0.8125rem] leading-relaxed text-muted">
          <span className="text-accent">STAGE 01</span> · Mumbai, India · B.Tech AI &amp; Data
          Science (2027)
        </p>
        <h1
          id="hero-title"
          className="mt-2 text-[2.5rem] leading-[1.05] font-bold tracking-[-0.035em] sm:text-5xl md:max-xl:text-[2.75rem]"
        >
          Parineeta Rao
        </h1>
        <p className="mt-3 max-w-[36.5rem] text-base leading-6 text-pretty text-muted">
          Final-year AI &amp; Data Science student in Mumbai. I build, evaluate, and ship AI
          systems.
        </p>
        <Interests />
      </div>

      <div className="md:col-start-2 md:row-span-2 md:row-start-1">
        <Portrait hasPhoto={hasPhoto} />
      </div>

      <StepScope
        stage={0}
        className="self-start rounded-xl border border-line bg-card p-4 font-mono text-[0.8125rem] leading-normal"
      >
        <CallLine stage={0} loading="Compiling coffee..." />
        <div className="mt-3 flex items-baseline justify-between gap-4">
          <h2 className="font-bold">TASK</h2>
          <button type="button" onClick={skip} className="link-quiet font-sans">
            Skip animation
          </button>
        </div>
        <p className="mt-1">
          <Typed
            parts={[{ text: TASK }]}
            state={now === "done" ? "shown" : now === "revealing" ? "typing" : "hidden"}
          />
          <span aria-hidden className="cursor-block" />
        </p>
        <Item delay={taskTyped + 100}>
          <h2 className="mt-3 border-t border-line pt-3 font-bold">
            PLAN <span className="font-normal text-muted">· drafted with Claude, edited by me</span>
          </h2>
          <ol className="mt-1.5 space-y-1">
            {PLAN.map((label, i) => (
              <PlanItem key={label} index={i} label={label} />
            ))}
          </ol>
        </Item>
        <div className="mt-4 flex flex-wrap items-center gap-2 font-sans">
          <button
            type="button"
            onClick={runAgent}
            disabled={!motionOn}
            title={
              motionOn ? "Play the whole run and scroll along" : "Turn motion on to play the run"
            }
            className="btn btn-accent max-sm:flex-1"
          >
            Run agent
          </button>
          <button type="button" onClick={stepForward} className="btn max-sm:flex-1">
            Step forward (n) <span aria-hidden>→</span>
          </button>
          <a href={RESUME_URL} download className="btn max-sm:flex-1">
            Download resume
          </a>
          <a
            href={`#${STAGES[1]}`}
            onClick={(event) => {
              event.preventDefault();
              jumpTo(1);
            }}
            className="btn max-sm:flex-1"
          >
            Skip to projects
          </a>
        </div>
      </StepScope>
    </section>
  );
}
