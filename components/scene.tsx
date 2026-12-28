"use client";

import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ElementType,
  type HTMLAttributes,
  type ReactNode,
} from "react";
import { chapterIndex } from "@/lib/site";
import { useStory, type SceneStatus } from "./story-provider";

const SceneContext = createContext<SceneStatus>("done");
export const useSceneStatus = () => useContext(SceneContext);

/** Hidden until it scrolls into view, then plays the entrances of the beats inside it. */
export function Scene({
  chapter,
  ms,
  hold = ms,
  line = 0.88,
  as: Tag = "div",
  children,
  ...rest
}: {
  chapter: string;
  ms: number;
  hold?: number;
  /** Starts when the scene's top passes this fraction of the viewport height. */
  line?: number;
  as?: ElementType;
} & HTMLAttributes<HTMLElement>) {
  const { register } = useStory();
  const ref = useRef<HTMLElement>(null);
  const [status, setStatus] = useState<SceneStatus>("pending");

  useEffect(
    () =>
      register({
        el: ref.current!,
        chapter: chapterIndex(chapter),
        ms,
        hold,
        line,
        set: setStatus,
        status: "pending",
        startedAt: -Infinity,
      }),
    [chapter, hold, line, ms, register],
  );

  return (
    <SceneContext value={status}>
      <Tag ref={ref} data-scene={status} {...rest}>
        {children}
      </Tag>
    </SceneContext>
  );
}

/** One piece of a scene, entering `at` ms after the scene starts. Variants live in globals.css. */
export function Beat({
  at = 0,
  enter = "rise",
  as: Tag = "div",
  style,
  children,
  ...rest
}: {
  at?: number;
  enter?: "rise" | "fade" | "land" | "pulse" | "grow";
  as?: ElementType;
} & HTMLAttributes<HTMLElement>) {
  return (
    <Tag data-beat={enter} style={{ "--at": `${at}ms`, ...style } as CSSProperties} {...rest}>
      {children}
    </Tag>
  );
}

export const typeMs = (text: string, charMs: number) => text.length * charMs;

/**
 * Types text out when its scene plays. The full text is always in the DOM: the part not reached
 * yet is only transparent, so layout, screen readers and no-JS visitors are unaffected.
 */
export function Type({
  text,
  at = 0,
  charMs = 18,
  cursor = false,
}: {
  text: string;
  at?: number;
  charMs?: number;
  /** "stay" keeps the cursor after the text is finished. */
  cursor?: boolean | "stay";
}) {
  const status = useSceneStatus();
  const [count, setCount] = useState(-1);

  useEffect(() => {
    setCount(-1);
    if (status !== "playing") return;
    let frame = 0;
    const timer = setTimeout(() => {
      const start = performance.now();
      const step = (now: number) => {
        const next = Math.min(text.length, Math.floor((now - start) / charMs));
        setCount(next);
        if (next < text.length) frame = requestAnimationFrame(step);
      };
      step(start);
    }, at);
    return () => {
      clearTimeout(timer);
      cancelAnimationFrame(frame);
    };
  }, [at, charMs, status, text]);

  const shown = status === "done" ? text.length : status === "pending" ? 0 : Math.max(count, 0);
  const writing = status === "playing" && count >= 0 && count < text.length;
  const finished = status === "done" || count >= text.length;

  return (
    <>
      {text.slice(0, shown)}
      {cursor && (writing || (cursor === "stay" && finished)) && (
        <span aria-hidden className="cursor-anchor">
          <span className="cursor-block" />
        </span>
      )}
      <span className="untyped">{text.slice(shown)}</span>
    </>
  );
}

const CAPTION_CHAR_MS = 26;

/** Opens a chapter: the narrator line types out, then the headline arrives. */
export function SceneHeader({
  chapter,
  caption,
  id,
  children,
}: {
  chapter: string;
  caption: string;
  id: string;
  children: ReactNode;
}) {
  const typed = typeMs(caption, CAPTION_CHAR_MS);
  return (
    <Scene chapter={chapter} ms={typed + 700} hold={typed + 350}>
      <p className="font-mono text-[0.8125rem] leading-6 text-accent">
        <Beat
          as="span"
          enter="fade"
          aria-hidden
          className="mr-2.5 inline-block size-[7px] rounded-full bg-accent align-middle"
        />
        <Type text={caption} charMs={CAPTION_CHAR_MS} cursor />
      </p>
      <Beat at={typed + 80}>
        <h2
          id={id}
          className="mt-1 text-4xl leading-[1.1] font-bold tracking-[-0.03em] text-balance sm:text-5xl"
        >
          {children}
        </h2>
      </Beat>
    </Scene>
  );
}

/** A chapter's outer section: jump target, spacing and label. */
export function ChapterSection({
  id,
  labelledBy,
  className = "",
  children,
}: {
  id: string;
  labelledBy: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      tabIndex={-1}
      aria-labelledby={labelledBy}
      className={`chapter border-t border-line pt-10 pb-12 lg:pt-12 lg:pb-14 ${className}`}
    >
      {children}
    </section>
  );
}
