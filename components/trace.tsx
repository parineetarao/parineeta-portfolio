"use client";

import { AnimatePresence, motion, useTransform } from "framer-motion";
import { useEffect, useState } from "react";
import type { Status } from "@/lib/run";
import { LAST_STAGE, STAGES, stageLabel, stageNumber } from "@/lib/stages";
import { useRun } from "./run-provider";
import { StatusIcon } from "./step";
import { MotionToggle } from "./top-bar";

const STATUS_TEXT: Record<Status, string> = {
  pending: "pending",
  running: "running",
  revealing: "done",
  done: "done",
};

function TraceHeader() {
  return (
    <div className="mb-2.5 flex items-center justify-between gap-2">
      <p className="text-sm font-semibold tracking-wide whitespace-nowrap">RUN TRACE</p>
      <span className="rounded-full border border-accent/40 bg-accent/10 px-2 py-0.5 font-mono text-[0.6875rem] text-accent">
        SIMULATED
      </span>
    </div>
  );
}

function TraceSteps({ onSelect }: { onSelect?: () => void }) {
  const { progress, active, status, motionOn, replay } = useRun();
  const scaleY = useTransform(progress, (p) => p / LAST_STAGE);

  return (
    <ol className="relative">
      {/* Rows are 2.25rem tall, so the line runs from first icon centre to last icon centre. */}
      <li aria-hidden className="absolute inset-y-[1.125rem] left-[7px] w-0.5 bg-line-strong">
        <motion.span
          className="absolute inset-0 origin-top bg-accent"
          style={{ scaleY: motionOn ? scaleY : active / LAST_STAGE }}
        />
      </li>
      {STAGES.map((name, i) => {
        const current = i === active;
        return (
          <li key={name}>
            <a
              href={`#${name}`}
              aria-current={current ? "step" : undefined}
              title={motionOn ? "Go to this step and replay it" : undefined}
              onClick={(event) => {
                event.preventDefault();
                onSelect?.();
                replay(i);
              }}
              className={`relative flex h-9 items-center gap-2.5 font-mono text-[0.8125rem] transition-colors before:absolute before:inset-y-1 before:-right-1.5 before:left-5 before:rounded-md before:transition-colors ${
                current
                  ? "font-medium text-accent before:bg-accent/10"
                  : "text-muted hover:text-fg hover:before:bg-line/60"
              }`}
            >
              <span aria-hidden className="grid h-6 w-4 shrink-0 place-items-center bg-card">
                <StatusIcon status={status(i)} />
              </span>
              <span className="relative">{stageNumber(i)}</span>
              <span className="relative">
                {stageLabel(name)}
                <span className="sr-only"> ({STATUS_TEXT[status(i)]})</span>
              </span>
            </a>
          </li>
        );
      })}
    </ol>
  );
}

function RunControls({ onSelect }: { onSelect?: () => void }) {
  const { runAgent, skip, motionOn } = useRun();
  return (
    <div className="mt-3 flex items-center justify-between gap-2 border-t border-line pt-3.5">
      <button
        type="button"
        disabled={!motionOn}
        onClick={() => {
          onSelect?.();
          runAgent();
        }}
        className="btn h-8 px-3 text-[0.8125rem]"
      >
        Run agent
      </button>
      <button
        type="button"
        onClick={() => {
          onSelect?.();
          skip();
        }}
        className="link-quiet text-[0.8125rem] whitespace-nowrap"
      >
        Skip animation
      </button>
    </div>
  );
}

export function TraceSidebar() {
  return (
    <aside className="hidden w-[280px] shrink-0 border-l border-line pr-6 pl-[0.9375rem] lg:block">
      <nav
        aria-label="Run trace, simulated"
        className="sticky top-[5.25rem] mt-6 w-[240px] rounded-xl border border-line bg-card p-4"
      >
        <TraceHeader />
        <TraceSteps />
        <RunControls />
      </nav>
    </aside>
  );
}

export function TraceStrip() {
  const { active, progress, status, motionOn, stepForward, skip } = useRun();
  const [open, setOpen] = useState(false);
  const scaleX = useTransform(progress, (p) => p / LAST_STAGE);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <nav
      aria-label="Run trace, simulated"
      className="sticky top-0 z-20 border-b border-line bg-card lg:hidden"
    >
      <div className="flex h-12 items-stretch">
        <button
          type="button"
          aria-expanded={open}
          aria-controls="trace-drawer"
          onClick={() => setOpen(!open)}
          className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 pr-3 pl-4 text-left font-mono text-[0.8125rem] -outline-offset-2 sm:px-6"
        >
          <span aria-hidden className="grid w-4 shrink-0 place-items-center">
            <StatusIcon status={status(active)} />
          </span>
          <span className="text-muted">
            {stageNumber(active)}/{stageNumber(LAST_STAGE)}
          </span>
          <span className="truncate text-accent">{stageLabel(STAGES[active])}</span>
          <svg
            aria-hidden
            viewBox="0 0 12 12"
            className={`ml-auto size-3 shrink-0 text-muted transition-transform ${open ? "rotate-180" : ""}`}
          >
            <path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.5" />
          </svg>
        </button>
        <button
          type="button"
          aria-label="Skip animation"
          onClick={skip}
          className="cursor-pointer border-l border-line px-3.5 text-sm text-muted -outline-offset-2 hover:text-fg"
        >
          Skip
        </button>
        <button
          type="button"
          onClick={() => {
            setOpen(false);
            stepForward();
          }}
          disabled={active === LAST_STAGE}
          className="cursor-pointer border-l border-line px-3.5 text-sm font-medium -outline-offset-2 disabled:cursor-default disabled:text-faint"
        >
          Next
        </button>
      </div>
      <motion.span
        aria-hidden
        className="absolute inset-x-0 -bottom-px h-0.5 origin-left bg-accent"
        style={{ scaleX: motionOn ? scaleX : active / LAST_STAGE }}
      />
      <AnimatePresence>
        {open && (
          <motion.div
            id="trace-drawer"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: motionOn ? 0.18 : 0 }}
            className="absolute inset-x-0 top-full max-h-[calc(100dvh-3rem)] overflow-y-auto border-y border-line bg-card px-4 pt-4 pb-5 shadow-2xl shadow-black sm:px-6"
          >
            <TraceHeader />
            <TraceSteps onSelect={() => setOpen(false)} />
            <RunControls onSelect={() => setOpen(false)} />
            <MotionToggle className="mt-4 w-full" />
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
