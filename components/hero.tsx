"use client";

import { useLayoutEffect, useRef, type CSSProperties } from "react";
import { task } from "@/lib/projects";
import { chapterIndex, RESUME_URL } from "@/lib/site";
import { useRunAgent } from "./agent-log";
import { Portrait } from "./portrait";
import { Beat, Scene, Type, typeMs, useSceneStatus } from "./scene";
import { useStory } from "./story-provider";

const HELLO = "Hey, I'm";
const NAME = "Parineeta Rao";
const LINE = "I like to build, evaluate and ship AI systems.";
const NAME_MS = 62;
const LINE_MS = 32;
const TASK_MS = 34;

/* Typed in the centre, moved left, then both sides build at once. */
const AT = (() => {
  const hello = 350;
  const name = hello + typeMs(HELLO, NAME_MS) + 80;
  const shift = name + typeMs(NAME, NAME_MS) + 350;
  const photo = shift + 550;
  const line = shift + 950;
  const box = line + typeMs(LINE, LINE_MS) + 200;
  const taskText = box + 350;
  const run = taskText + typeMs(task, TASK_MS) + 150;
  return { hello, name, shift, photo, line, box, taskText, run };
})();
const BUILD_MS = 2600;
const RESOLVE_MS = 900;
const END = Math.max(AT.run + 700, AT.photo + BUILD_MS + RESOLVE_MS + 300);

function Greeting() {
  const status = useSceneStatus();
  const slot = useRef<HTMLDivElement>(null);

  // How far the greeting's final place is from the middle of the screen.
  useLayoutEffect(() => {
    if (status !== "playing") return;
    const el = slot.current!;
    const box = el.getBoundingClientRect();
    const zoom = Math.min(1.2, (document.documentElement.clientWidth - 32) / box.width);
    el.style.setProperty("--dx", `${document.documentElement.clientWidth / 2 - (box.left + box.width / 2)}px`);
    el.style.setProperty("--dy", `${innerHeight / 2 - (box.top + box.height / 2)}px`);
    el.style.setProperty("--zoom", `${Math.max(1, zoom)}`);
  }, [status]);

  return (
    <div ref={slot} className="w-fit">
      <h1
        id="hero-title"
        style={{ "--at": `${AT.shift}ms` } as CSSProperties}
        className="greeting text-[clamp(2.5rem,5vw,4.75rem)] leading-[1.04] font-bold tracking-[-0.04em] whitespace-nowrap"
      >
        <span className="block">
          <Type text={HELLO} at={AT.hello} charMs={NAME_MS} cursor />
        </span>{" "}
        <span className="block">
          <Type text={NAME} at={AT.name} charMs={NAME_MS} cursor />
        </span>
      </h1>
    </div>
  );
}

export function Hero({ hasPhoto }: { hasPhoto: boolean }) {
  const { playChapter } = useStory();
  const runAgent = useRunAgent();

  return (
    <section id="intro" tabIndex={-1} aria-labelledby="hero-title" className="chapter">
      <Scene
        chapter="intro"
        ms={END}
        className="grid items-center gap-x-10 gap-y-8 pt-8 pb-12 md:min-h-[calc(100svh-7rem)] md:grid-cols-[minmax(0,1fr)_340px] lg:min-h-[calc(100svh-3.75rem)] lg:grid-cols-[minmax(0,1fr)_380px] lg:py-6 xl:grid-cols-[minmax(0,1fr)_500px]"
      >
        <div>
          <Greeting />
          <p className="mt-4 text-lg leading-7 text-muted">
            <Type text={LINE} at={AT.line} charMs={LINE_MS} cursor />
          </p>

          <Beat
            at={AT.box}
            className="mt-7 max-w-[36rem] rounded-xl border border-line-strong bg-card p-3.5 sm:p-4"
          >
            <p className="font-mono text-xs leading-5 text-muted">task</p>
            <div className="mt-1.5 flex flex-wrap items-center justify-between gap-x-4 gap-y-3">
              <p className="font-mono text-sm leading-6">
                <span aria-hidden className="mr-2 text-accent">
                  &gt;
                </span>
                <Type text={task} at={AT.taskText} charMs={TASK_MS} cursor="stay" />
              </p>
              <Beat at={AT.run}>
                <button
                  type="button"
                  onClick={runAgent}
                  className="btn btn-accent"
                >
                  Run agent <span aria-hidden>↵</span>
                </button>
              </Beat>
            </div>
          </Beat>
          <Beat at={AT.run + 200} className="mt-4 flex flex-wrap gap-x-5 text-[0.8125rem] leading-6">
            <a href={RESUME_URL} download className="link-quiet">
              Download resume
            </a>
            <button
              type="button"
              onClick={() => playChapter(chapterIndex("contact"))}
              className="link-quiet"
            >
              Jump to the verdict
            </button>
          </Beat>
        </div>

        <div>
          {hasPhoto ? (
            <Portrait at={AT.photo} buildMs={BUILD_MS} resolveMs={RESOLVE_MS} />
          ) : (
            <div className="grid aspect-square w-full place-items-center border border-dashed border-line-strong bg-card font-mono text-xs text-muted">
              Photo placeholder
            </div>
          )}
          <Beat at={AT.run}>
            <p className="mt-3.5 flex items-start gap-2.5 text-[0.8125rem] leading-5 text-pretty">
              <span aria-hidden className="mt-[0.4rem] size-2 shrink-0 rounded-full bg-ok" />
              Looking for an AI/ML, Data Science, or Forward Deployed Engineering internship in
              Mumbai
            </p>
          </Beat>
        </div>
      </Scene>
    </section>
  );
}
