"use client";

import type { CSSProperties } from "react";
import { liveProjects, plan, projects } from "@/lib/projects";
import { chapterIndex } from "@/lib/site";
import { Beat, ChapterSection, Scene, SceneHeader } from "./scene";
import { useStory } from "./story-provider";

const nameOf = (id: string) => projects.find((p) => p.id === id)?.name ?? id;

const STEP_MS = 620;
const TICK_MS = 420;

export function Plan() {
  const { showCard, playChapter } = useStory();
  const options = [
    { label: "Yes, and set up an interview", go: () => playChapter(chapterIndex("contact")) },
    { label: "Yes, but show me the projects again", go: () => playChapter(chapterIndex("work")) },
    { label: "Not yet, keep reading", go: () => playChapter(chapterIndex("update")) },
  ];

  return (
    <ChapterSection id="plan" labelledBy="plan-title">
      <SceneHeader chapter="plan" caption="calling tool: make_plan(stack)" id="plan-title">
        Claude&apos;s plan
      </SceneHeader>

      <Scene
        chapter="plan"
        ms={plan.length * STEP_MS + 1300}
        className="mt-8 rounded-xl"
      >
        <Beat className="rounded-xl border border-line-strong bg-card">
          <p className="border-b border-line px-4 py-2.5 text-sm leading-6 sm:px-5">
            If you hand Parineeta an AI problem, here is what gets used, and where it was used
            before.{" "}
            <span className="font-mono text-xs text-muted">(scripted, no live LLM)</span>
          </p>
          <ol className="px-4 sm:px-5">
            {plan.map((group, i) => {
              const at = 250 + i * STEP_MS;
              return (
                <Beat
                  as="li"
                  key={group.title}
                  at={at}
                  className="relative border-b border-line py-4 pl-9 last:border-b-0"
                >
                  <span
                    aria-hidden
                    className="absolute top-[1.1875rem] left-0 grid size-[1.125rem] place-items-center rounded-[4px] border border-faint"
                  >
                    <span
                      style={{ "--until": `${at + TICK_MS}ms` } as CSSProperties}
                      className="spinner absolute size-2.5 rounded-full border-[1.5px] border-line-strong border-t-accent"
                    />
                    <Beat as="span" enter="fade" at={at + TICK_MS} className="absolute -inset-px">
                      <svg viewBox="0 0 18 18" className="size-full rounded-[4px] bg-accent">
                        <path d="M4.5 9.3 7.7 12.5 13.5 6" fill="none" stroke="#090b0c" strokeWidth="2" />
                      </svg>
                    </Beat>
                  </span>
                  <div className="gap-x-8 lg:grid lg:grid-cols-[17rem_minmax(0,1fr)]">
                    <div>
                      <h3 className="text-base leading-6 font-semibold tracking-tight text-pretty">
                        {group.step}
                      </h3>
                      <p className="text-[0.8125rem] leading-6 text-muted">{group.title}</p>
                    </div>
                    <div className="max-lg:mt-2">
                      <p className="font-mono text-[0.8125rem] leading-6 text-accent">
                        {group.tools.map((t) => t.name).join(", ")}
                      </p>
                      <p className="text-[0.8125rem] leading-6 text-muted">
                        Used in{" "}
                        {group.usedIn.map((id, k) => (
                          <span key={id}>
                            {k > 0 && ", "}
                            <button
                              type="button"
                              onClick={() => showCard(id)}
                              className="link-quiet py-0"
                            >
                              {nameOf(id)}
                            </button>
                          </span>
                        ))}
                        {group.showLiveCount && ` and ${liveProjects.length} live deploys`}
                      </p>
                    </div>
                  </div>
                </Beat>
              );
            })}
          </ol>
          <Beat
            at={plan.length * STEP_MS + 450}
            className="border-t border-line-strong px-2 py-3.5 font-mono text-[0.8125rem] leading-6 sm:px-3"
          >
            <p className="px-2">Would you like to proceed?</p>
            <ol className="mt-1.5">
              {options.map(({ label, go }, i) => (
                <li key={label}>
                  <button
                    type="button"
                    onClick={go}
                    className={`group w-full cursor-pointer rounded-md px-2 py-1 text-left transition-colors hover:bg-line hover:text-fg ${
                      i === 0 ? "text-accent" : "text-muted"
                    }`}
                  >
                    <span
                      aria-hidden
                      className={`mr-2 text-accent ${i === 0 ? "" : "opacity-0 group-hover:opacity-100"}`}
                    >
                      &gt;
                    </span>
                    {i + 1}. {label}
                  </button>
                </li>
              ))}
            </ol>
          </Beat>
        </Beat>
      </Scene>
    </ChapterSection>
  );
}
