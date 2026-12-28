"use client";

import { headlineTyped } from "@/lib/run";
import { EMAIL, GITHUB_URL, HEADLINE, LINKEDIN_URL, RESUME_URL, STAGES } from "@/lib/stages";
import { useRun } from "./run-provider";
import { CallLine, Item, StepScope, Typed } from "./step";

// Kept whole so the headline never breaks inside "20-minute".
const HEADLINE_PARTS = HEADLINE.split(/(20-minute)/).map((text) => ({
  text,
  className: text === "20-minute" ? "whitespace-nowrap" : undefined,
}));

export function Decision() {
  const { status, showToast } = useRun();
  const now = status(5);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      showToast(`Copied ${EMAIL}`);
    } catch {
      showToast(`Couldn't copy. Email me at ${EMAIL}`, false);
    }
  };

  return (
    <>
      <section
        id={STAGES[5]}
        tabIndex={-1}
        aria-labelledby="decision-title"
        className="stage border-t border-line pt-10 pb-12 lg:pt-12 lg:pb-14"
      >
        <StepScope stage={5}>
          <CallLine stage={5} />
          <div className="mt-5 rounded-2xl border border-accent/70 bg-card p-5 shadow-[0_0_56px_-10px] shadow-accent/40 sm:p-8">
            <p className="inline-block rounded-full border border-line-strong px-3 py-1 font-mono text-xs leading-5 text-accent">
              STAGE 06 · FINAL · decision()
            </p>
            <h2
              id="decision-title"
              className="mt-5 max-w-[42rem] text-[1.75rem] leading-[1.1] font-bold tracking-[-0.03em] sm:text-4xl"
            >
              <Typed
                parts={HEADLINE_PARTS}
                state={now === "done" ? "shown" : now === "revealing" ? "typing" : "hidden"}
              />
            </h2>
            <Item delay={headlineTyped + 100}>
              <p className="mt-5 max-w-[41rem] leading-7 text-pretty text-muted sm:text-base">
                <span className="text-fg">What I&apos;m looking for:</span> An AI/ML, Data Science,
                or Forward Deployed Engineering internship in Mumbai (3–6 months) where I can build,
                evaluate, and ship reliable systems.
              </p>
            </Item>
            <Item delay={headlineTyped + 300} className="mt-7 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={copyEmail}
                className="btn btn-solid max-sm:h-auto max-sm:min-h-11 max-sm:w-full max-sm:px-2 max-sm:py-2 max-sm:text-[0.8125rem] max-sm:whitespace-normal"
              >
                Copy email · {EMAIL}
              </button>
              <a href={LINKEDIN_URL} target="_blank" rel="noopener" className="btn max-sm:flex-1">
                LinkedIn <span aria-hidden>↗</span>
              </a>
              <a href={GITHUB_URL} target="_blank" rel="noopener" className="btn max-sm:flex-1">
                GitHub <span aria-hidden>↗</span>
              </a>
              <a href={RESUME_URL} download className="btn max-sm:w-full">
                Download resume
              </a>
            </Item>
          </div>
        </StepScope>
      </section>
      <footer className="border-t border-line pt-6 pb-10 font-mono text-xs leading-5 text-muted">
        <div className="flex flex-wrap justify-between gap-x-8 gap-y-1.5">
          <p>Parineeta Rao · K.J. Somaiya Institute of Technology, Mumbai</p>
          <p>Simulated agent trace · static JSON · zero fake timings</p>
        </div>
        <div className="mt-1.5 flex flex-wrap justify-between gap-x-8 gap-y-1.5">
          <p>No LLMs were harmed in the making of this page (several were red-teamed).</p>
          <p>{"// TODO: sleep"}</p>
        </div>
      </footer>
    </>
  );
}
