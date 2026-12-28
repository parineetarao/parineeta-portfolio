"use client";

import { useEffect, type CSSProperties } from "react";
import { projects, STATUSES, task, timeline, type Status } from "@/lib/projects";
import { chapterIndex } from "@/lib/site";
import { Beat, Scene, Type, typeMs, useSceneStatus } from "./scene";
import { useStory } from "./story-provider";

const statusCounts = (Object.keys(STATUSES) as Status[])
  .map((s) => [projects.filter((p) => p.status === s).length, STATUSES[s].label.toLowerCase()])
  .filter(([count]) => count)
  .map(([count, label]) => `${count} ${label}`)
  .join(", ");
const featured = projects.filter((p) => p.featured);

/* Every result below is read from portfolio.json. */
const CALLS = [
  { call: "compile(coffee)", result: "ready" },
  { call: 'read_resume("resume.pdf")', result: `${timeline[0].title}, ${timeline[0].place}` },
  { call: 'load_projects("portfolio.json")', result: `${projects.length} projects found` },
  { call: "check_status(projects)", result: statusCounts },
  { call: `pick_top(${featured.length}, for="AI roles")`, result: featured.map((p) => p.name).join(", ") },
];

const COMMAND = `agent run --task "${task}"`;
const CMD_MS = 20;
const START = 250 + typeMs(COMMAND, CMD_MS) + 250;
const WORK_MS = 520;
const STEP_MS = 780;
const callAt = (i: number) => START + 350 + i * STEP_MS;
const END = callAt(CALLS.length);

/** Set when the visitor starts the run with a button. Any input of theirs clears it. */
let following = false;

export function useRunAgent() {
  const { playChapter, motionOn } = useStory();
  return () => {
    playChapter(chapterIndex("work"));
    following = motionOn;
  };
}

/** After a run the visitor asked for, moves on to the projects it found. */
function FollowThrough() {
  const status = useSceneStatus();

  useEffect(() => {
    const stop = () => {
      following = false;
    };
    const events = ["wheel", "touchstart", "pointerdown", "keydown"] as const;
    events.forEach((type) => addEventListener(type, stop, { passive: true }));
    return () => events.forEach((type) => removeEventListener(type, stop));
  }, []);

  useEffect(() => {
    if (status !== "done" || !following) return;
    following = false;
    document.getElementById("work-title")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [status]);

  return null;
}

export function AgentLog() {
  const { motionOn } = useStory();
  const runAgent = useRunAgent();
  return (
    <Scene chapter="work" ms={END + 500} hold={END + 350}>
      <FollowThrough />
      <Beat className="overflow-hidden rounded-xl border border-line-strong bg-card font-mono text-[0.8125rem] leading-6">
        <div className="flex items-center justify-between gap-4 border-b border-line px-4 py-2 text-xs text-muted">
          <p>agent · scripted from portfolio.json, no live LLM</p>
          {motionOn && (
            <button
              type="button"
              onClick={runAgent}
              className="link-quiet shrink-0 max-lg:-my-2 max-lg:py-3.5"
            >
              Run again
            </button>
          )}
        </div>
        <div className="px-4 py-4 sm:px-5">
          <p className="[overflow-wrap:anywhere]">
            <span aria-hidden className="mr-2 text-accent">
              $
            </span>
            <Type text={COMMAND} at={250} charMs={CMD_MS} cursor />
          </p>
          <Beat enter="fade" at={START}>
            <p className="mt-1 text-accent">agent running...</p>
          </Beat>
          <ol className="mt-2 space-y-1.5">
            {CALLS.map(({ call, result }, i) => {
              const at = callAt(i);
              return (
                <Beat as="li" key={call} enter="fade" at={at} className="relative pl-6">
                  <span
                    aria-hidden
                    style={{ "--until": `${at + WORK_MS}ms` } as CSSProperties}
                    className="spinner absolute top-[0.4rem] left-0 size-3 rounded-full border-[1.5px] border-line-strong border-t-accent"
                  />
                  <Beat
                    as="span"
                    enter="fade"
                    at={at + WORK_MS}
                    aria-hidden
                    className="absolute top-0 left-0 text-ok"
                  >
                    ✓
                  </Beat>
                  <p className="[overflow-wrap:anywhere]">
                    <span className="text-muted">calling tool:</span> {call}
                  </p>
                  <Beat enter="fade" at={at + WORK_MS}>
                    <p className="text-muted">
                      <span aria-hidden>└ </span>
                      {result}
                    </p>
                  </Beat>
                </Beat>
              );
            })}
          </ol>
          <Beat enter="fade" at={END}>
            <p className="mt-2 text-accent">rendering projects ↓</p>
          </Beat>
        </div>
      </Beat>
    </Scene>
  );
}
