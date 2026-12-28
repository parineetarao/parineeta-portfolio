"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { questions } from "@/lib/projects";
import { useStory } from "./story-provider";

function StreamedAnswer({ text, className }: { text: string; className: string }) {
  const { motionOn } = useStory();
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!motionOn || count >= text.length) return;
    const timer = setTimeout(() => setCount(count + 3), 24);
    return () => clearTimeout(timer);
  }, [count, motionOn, text]);

  const shown = motionOn ? count : text.length;
  return (
    <span className={className}>
      {text.slice(0, shown)}
      <span className="opacity-0">{text.slice(shown)}</span>
    </span>
  );
}

/** The command panel behind the Ask button and the "/" key. */
export function AskPanel({ action }: { action?: ReactNode }) {
  const titleId = useId();
  const [selected, setSelected] = useState<number | null>(null);
  const output = useRef<HTMLDivElement>(null);

  // On a small phone the answer can start below the visible part of the dialog.
  useEffect(() => {
    if (selected !== null) output.current?.scrollIntoView({ block: "nearest" });
  }, [selected]);

  const entry = selected === null ? null : questions[selected];
  const answer = entry?.answer.trim() || "answer not written yet";
  const missing = !entry?.answer.trim();

  return (
    <div
      role="group"
      aria-labelledby={titleId}
      className="rounded-xl border border-line bg-card p-4 sm:p-5"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <h3 id={titleId} className="text-base font-semibold tracking-tight">
            Ask my portfolio
          </h3>
          <span className="rounded-full bg-line px-2.5 max-sm:rounded-lg py-1 font-mono text-[0.6875rem] leading-4 text-muted">
            scripted from portfolio JSON · no live LLM
          </span>
        </div>
        {action}
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {questions.map(({ question }, i) => (
          <button
            key={question}
            type="button"
            aria-pressed={selected === i}
            onClick={() => setSelected(i)}
            className={`cursor-pointer rounded-2xl border px-3.5 py-1.5 text-left text-[0.8125rem] leading-5 transition-colors max-lg:py-3 ${
              selected === i
                ? "border-accent bg-accent/10"
                : "border-line-strong hover:border-faint hover:bg-line/50"
            }`}
          >
            {question}
          </button>
        ))}
      </div>

      <div
        ref={output}
        className="mt-4 min-h-[15rem] rounded-lg border border-line bg-bg p-3.5 font-mono text-[0.8125rem] leading-6 text-muted sm:min-h-[8.5rem] sm:p-4"
      >
        {entry ? (
          <div key={selected} aria-hidden>
            <p>
              <span className="text-accent">&gt; retrieve</span> {entry.retrieve}
              {entry.sources.length > 0 && ` [${entry.sources.join(", ")}]`}{" "}
              <span className="text-accent">→ answer</span>
            </p>
            <p className="mt-1.5 max-w-[80ch]">
              <StreamedAnswer text={answer} className={missing ? "text-partial" : "text-fg"} />
            </p>
          </div>
        ) : (
          <p>
            <span className="text-accent">&gt;</span> Pick a question above.
          </p>
        )}
      </div>
      {/* Announced once, in full, instead of character by character. */}
      <p aria-live="polite" className="sr-only">
        {entry && answer}
      </p>
    </div>
  );
}
