"use client";

import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { CHAR_MS, type Status } from "@/lib/run";
import { CALL_COMMENTS, STAGES } from "@/lib/stages";
import { useRun } from "./run-provider";

type Part = { text: string; className?: string };

/**
 * Types text out one character at a time. The full text is always in the DOM: the part not
 * reached yet is only transparent, so layout, screen readers and no-JS visitors are unaffected.
 */
export function Typed({
  parts,
  state,
  charMs = CHAR_MS,
}: {
  parts: Part[];
  state: "hidden" | "typing" | "shown";
  charMs?: number;
}) {
  const [count, setCount] = useState(0);
  const total = parts.reduce((sum, { text }) => sum + text.length, 0);

  useEffect(() => {
    if (state !== "typing") return;
    const start = performance.now();
    setCount(0);
    let frame = requestAnimationFrame(function step(now) {
      const next = Math.min(total, Math.floor((now - start) / charMs));
      setCount(next);
      if (next < total) frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [charMs, state, total]);

  let left = state === "shown" ? total : state === "hidden" ? 0 : count;
  return parts.map(({ text, className }, i) => {
    const shown = text.slice(0, Math.max(left, 0));
    left -= text.length;
    return (
      <span key={i} className={className}>
        {shown}
        <span className="untyped">{text.slice(shown.length)}</span>
      </span>
    );
  });
}

export function StatusIcon({ status }: { status: Status }) {
  if (status === "running") {
    return (
      <span className="spinner block size-3.5 rounded-full border-2 border-line-strong border-t-accent" />
    );
  }
  if (status === "pending") {
    return <span className="block size-[11px] rounded-full border-2 border-faint" />;
  }
  return (
    <svg viewBox="0 0 16 16" className="size-4 text-ok" fill="none">
      <path
        d="M3 8.5l3.3 3.3L13 4.8"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** A stage's tool call. Types out while the stage runs; click to replay the stage. */
export function CallLine({ stage, loading }: { stage: number; loading?: string }) {
  const { status, replay, motionOn } = useRun();
  const now = status(stage);
  const name = STAGES[stage];
  const comment = CALL_COMMENTS[name];

  const parts: Part[] = [
    { text: name, className: "text-fg" },
    { text: "()" },
    ...(comment ? [{ text: `  # ${comment}` }] : []),
  ];

  return (
    <button
      type="button"
      data-call={stage}
      onClick={() => replay(stage)}
      title={motionOn ? "Replay this step" : undefined}
      className="group flex w-full cursor-pointer items-start gap-2.5 rounded-lg border border-line bg-bg px-3.5 py-2 text-left font-mono text-[0.8125rem] leading-6 text-muted transition-colors hover:border-line-strong"
    >
      <span aria-hidden className="text-accent">
        &gt;
      </span>
      <span className="relative min-w-0 flex-1 whitespace-pre-wrap [overflow-wrap:anywhere]">
        <Typed
          parts={parts}
          state={now === "pending" ? "hidden" : now === "running" ? "typing" : "shown"}
        />
        {loading && now === "pending" && (
          <span aria-hidden className="motion-only absolute inset-0">
            {loading}
          </span>
        )}
      </span>
      <span
        aria-hidden
        className="motion-only hidden text-xs text-muted opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 sm:inline"
      >
        replay
      </span>
      <span aria-hidden className="grid h-6 w-4 shrink-0 place-items-center">
        <StatusIcon status={loading && now === "pending" ? "running" : now} />
      </span>
    </button>
  );
}

/** Scope for a stage's content: everything marked with Item inside it waits for the run. */
export function StepScope({
  stage,
  className,
  children,
}: {
  stage: number;
  className?: string;
  children: ReactNode;
}) {
  const { status } = useRun();
  return (
    <div data-stage={stage} data-status={status(stage)} className={className}>
      {children}
    </div>
  );
}

/** Fades and slides in `delay` ms after its stage starts revealing. */
export function Item({
  delay = 0,
  className,
  children,
}: {
  delay?: number;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div data-item style={{ "--d": `${delay}ms` } as CSSProperties} className={className}>
      {children}
    </div>
  );
}

export function SectionHeader({
  id,
  eyebrow,
  title,
  aside,
  children,
}: {
  id: string;
  eyebrow?: string;
  title: string;
  aside?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4">
      <div>
        {eyebrow && <p className="mb-2 font-mono text-xs text-accent">{eyebrow}</p>}
        <h2
          id={id}
          className="text-2xl leading-tight font-bold tracking-[-0.025em] text-balance sm:text-3xl"
        >
          {title}
        </h2>
        {children && <p className="mt-3 max-w-[60ch] text-muted">{children}</p>}
      </div>
      {aside}
    </div>
  );
}
