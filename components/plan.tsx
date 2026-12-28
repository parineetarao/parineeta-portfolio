"use client";

import type { CSSProperties } from "react";
import { plan } from "@/lib/projects";
import { Beat, ChapterSection, Scene, Type, typeMs } from "./scene";

const CALL = "calling tool: make_plan(";
const NAME = "Claude's plan";
const CHAR_MS = 26;
const nameAt = typeMs(CALL, CHAR_MS);
const START = nameAt + typeMs(NAME, CHAR_MS) + 150;
const STEP_MS = 520;
const TICK_MS = 380;
const stepAt = (i: number) => START + 250 + i * STEP_MS;

/** The plan is the output of one tool call, so it stays the size of one. */
export function Plan() {
  return (
    <ChapterSection id="plan" labelledBy="plan-title">
      <Scene chapter="plan" ms={stepAt(plan.length) + 500}>
        <Beat className="max-w-[60rem] rounded-xl border border-line-strong bg-card px-4 py-4 font-mono text-[0.8125rem] leading-6 sm:px-5">
          <h2 id="plan-title" className="text-muted">
            <span aria-hidden className="mr-2.5 inline-block size-[7px] rounded-full bg-accent align-middle" />
            <Type text={CALL} charMs={CHAR_MS} cursor />
            <span className="text-accent">
              <Type text={NAME} at={nameAt} charMs={CHAR_MS} cursor />
            </span>
            <Type text=")" at={START - 150} charMs={CHAR_MS} />
          </h2>
          <Beat enter="fade" at={START}>
            <p className="mt-1">
              <span aria-hidden className="text-muted">
                └{" "}
              </span>
              If you hand Parineeta a problem:{" "}
              <span className="text-xs text-muted">(scripted, no live LLM)</span>
            </p>
          </Beat>
          <ol className="mt-2.5 space-y-2.5">
            {plan.map(({ step, tools }, i) => {
              const at = stepAt(i);
              return (
                <Beat as="li" key={step} enter="fade" at={at} className="relative pl-6">
                  <span
                    aria-hidden
                    style={{ "--until": `${at + TICK_MS}ms` } as CSSProperties}
                    className="spinner absolute top-[0.4rem] left-0 size-3 rounded-full border-[1.5px] border-line-strong border-t-accent"
                  />
                  <Beat
                    as="span"
                    enter="fade"
                    at={at + TICK_MS}
                    aria-hidden
                    className="absolute top-0 left-0 text-ok"
                  >
                    ✓
                  </Beat>
                  <p>{step}</p>
                  <p className="text-xs leading-5 text-muted">{tools.join(", ")}</p>
                </Beat>
              );
            })}
          </ol>
        </Beat>
      </Scene>
    </ChapterSection>
  );
}
