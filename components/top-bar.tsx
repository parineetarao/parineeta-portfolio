"use client";

import type { ReactNode } from "react";
import { RESUME_URL } from "@/lib/stages";
import { useRun } from "./run-provider";

function Key({ children }: { children: ReactNode }) {
  return (
    <kbd className="rounded border border-line-strong bg-card px-1.5 font-mono text-xs leading-5 text-muted">
      {children}
    </kbd>
  );
}

export function MotionToggle({ className = "" }: { className?: string }) {
  const { motionOn, toggleMotion } = useRun();
  return (
    <button
      type="button"
      onClick={toggleMotion}
      title={motionOn ? "Reduce motion" : "Allow motion"}
      className={`btn ${className}`}
    >
      Motion: {motionOn ? "on" : "off"}
    </button>
  );
}

export function TopBar() {
  const { stepForward, setAskOpen } = useRun();
  return (
    <header className="z-30 border-b border-line bg-bg lg:sticky lg:top-0">
      <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6 lg:h-[3.75rem]">
        <p className="whitespace-nowrap text-[0.9375rem] font-semibold tracking-tight sm:text-base">
          parineeta.rao
          <span className="max-[359px]:hidden">
            <span className="mx-1.5 font-normal text-faint sm:mx-2.5">/</span>
            agent-run
          </span>
        </p>
        <div className="flex items-center gap-2 sm:gap-2.5">
          <button type="button" onClick={stepForward} className="btn hidden lg:inline-flex">
            Step <Key>n</Key>
          </button>
          <button type="button" onClick={() => setAskOpen(true)} className="btn max-sm:px-3">
            Ask{" "}
            <span className="max-lg:hidden">
              <Key>/</Key>
            </span>
          </button>
          <MotionToggle className="hidden lg:inline-flex" />
          <a href={RESUME_URL} target="_blank" rel="noopener" className="btn btn-solid max-sm:px-3">
            Resume
          </a>
        </div>
      </div>
    </header>
  );
}
