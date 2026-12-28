"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { CHAPTERS } from "@/lib/site";
import { useStory } from "./story-provider";
import { MotionToggle } from "./top-bar";

function ChapterList({ onSelect }: { onSelect?: () => void }) {
  const { active, playChapter } = useStory();
  return (
    <ol className="relative">
      <li aria-hidden className="absolute inset-y-4 left-[3px] max-lg:inset-y-[1.375rem] w-px bg-line-strong">
        <span
          className="absolute inset-0 origin-top bg-accent transition-transform duration-300"
          style={{ transform: `scaleY(${active / (CHAPTERS.length - 1)})` }}
        />
      </li>
      {CHAPTERS.map(({ id, label }, i) => (
        <li key={id}>
          <a
            href={`#${id}`}
            aria-current={i === active ? "true" : undefined}
            onClick={(event) => {
              event.preventDefault();
              onSelect?.();
              playChapter(i);
            }}
            className={`relative flex h-8 items-center max-lg:h-11 gap-3 text-[0.8125rem] whitespace-nowrap transition-colors xl:text-sm ${
              i === active ? "font-medium text-fg" : "text-muted hover:text-fg"
            }`}
          >
            <span
              aria-hidden
              className={`size-[7px] shrink-0 rounded-full ring-4 ring-(--menu-bg) transition-colors ${
                i <= active ? "bg-accent" : "bg-faint"
              }`}
            />
            {label}
          </a>
        </li>
      ))}
    </ol>
  );
}

export function ProgressMenu() {
  const { skip, replay, motionOn } = useStory();
  return (
    <aside className="hidden w-[10.5rem] shrink-0 border-l border-line pr-6 pl-6 xl:w-60 xl:pl-10 [--menu-bg:var(--color-bg)] lg:block">
      <nav aria-label="Chapters" className="sticky top-[5.25rem] mt-6">
        <ChapterList />
        {motionOn && (
          <div className="mt-4 flex flex-col items-start gap-1 border-t border-line pt-3 text-[0.8125rem] xl:text-sm">
            <button type="button" onClick={skip} className="link-quiet">
              Skip animation
            </button>
            <button type="button" onClick={replay} className="link-quiet">
              Replay
            </button>
          </div>
        )}
      </nav>
    </aside>
  );
}

export function ProgressStrip() {
  const { active, skip, replay, nextChapter, motionOn } = useStory();
  const [open, setOpen] = useState(false);
  const last = CHAPTERS.length - 1;

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [open]);

  const action =
    "cursor-pointer border-l border-line px-3 text-[0.8125rem] -outline-offset-2 transition-colors";

  return (
    <nav
      aria-label="Chapters"
      className="sticky top-0 z-20 border-b border-line bg-card [--menu-bg:var(--color-card)] lg:hidden"
    >
      <div className="flex h-12 items-stretch">
        <button
          type="button"
          aria-expanded={open}
          aria-controls="chapter-drawer"
          onClick={() => setOpen(!open)}
          className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 pr-3 pl-4 text-left text-[0.8125rem] -outline-offset-2 sm:px-6"
        >
          <span className="font-mono text-muted">
            {active + 1}/{last + 1}
          </span>
          <span className="truncate font-medium">{CHAPTERS[active].label}</span>
          <svg
            aria-hidden
            viewBox="0 0 12 12"
            className={`ml-auto size-3 shrink-0 text-muted transition-transform ${open ? "rotate-180" : ""}`}
          >
            <path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.5" />
          </svg>
        </button>
        {motionOn && (
          <>
            <button
              type="button"
              aria-label="Replay"
              onClick={replay}
              className={`${action} text-muted hover:text-fg`}
            >
              <svg
                aria-hidden
                viewBox="0 0 16 16"
                className="size-4"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M3 8a5 5 0 1 0 1.7-3.75M3 2.5v2.5h2.5" />
              </svg>
            </button>
            <button
              type="button"
              aria-label="Skip animation"
              onClick={skip}
              className={`${action} text-muted hover:text-fg`}
            >
              Skip
            </button>
          </>
        )}
        <button
          type="button"
          aria-label="Next chapter"
          onClick={() => {
            setOpen(false);
            nextChapter();
          }}
          disabled={active === last}
          className={`${action} font-medium disabled:cursor-default disabled:text-faint`}
        >
          Next
        </button>
      </div>
      <span
        aria-hidden
        className="absolute inset-x-0 -bottom-px h-0.5 origin-left bg-accent transition-transform duration-300"
        style={{ transform: `scaleX(${active / last})` }}
      />
      <AnimatePresence>
        {open && (
          <motion.div
            id="chapter-drawer"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: motionOn ? 0.18 : 0 }}
            className="absolute inset-x-0 top-full max-h-[calc(100dvh-3rem)] overflow-y-auto border-y border-line bg-card px-4 pt-3 pb-5 shadow-2xl shadow-black sm:px-6"
          >
            <ChapterList onSelect={() => setOpen(false)} />
            <MotionToggle className="mt-4 w-full" />
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
