"use client";

import { animate } from "framer-motion";
import { useEffect, useRef } from "react";
import { observations } from "@/lib/projects";
import { STAGES } from "@/lib/stages";
import { useRun } from "./run-provider";
import { CallLine, Item, SectionHeader, StepScope } from "./step";

/** Scales every number in a figure such as "65,000+" or "-49% / +3%", keeping signs and units. */
const scaleFigure = (figure: string, t: number) =>
  figure.replace(/\d[\d,]*/g, (digits) =>
    Math.round(Number(digits.replaceAll(",", "")) * t).toLocaleString("en-US"),
  );

function CountUp({ figure }: { figure: string }) {
  const { status } = useRun();
  const revealing = status(2) === "revealing";
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !revealing) return;
    const controls = animate(0, 1, {
      duration: 0.55,
      ease: "easeOut",
      onUpdate: (t) => {
        el.textContent = scaleFigure(figure, t);
      },
    });
    return () => {
      controls.stop();
      el.textContent = figure;
    };
  }, [figure, revealing]);

  return (
    <>
      <span ref={ref} aria-hidden>
        {figure}
      </span>
      <span className="sr-only">{figure}</span>
    </>
  );
}

export function Observations() {
  return (
    <section
      id={STAGES[2]}
      tabIndex={-1}
      aria-labelledby="observations-title"
      className="stage border-t border-line pt-10 pb-12 lg:pt-12 lg:pb-14"
    >
      <StepScope stage={2}>
        <CallLine stage={2} />
        <Item className="mt-8">
          <SectionHeader
            id="observations-title"
            eyebrow="STAGE 03 · Observations"
            title="Numbers from my projects"
            aside={
              <p className="flex items-center gap-2 rounded-full border border-line bg-card px-3 py-1.5 text-xs text-muted">
                <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-accent" />
                from my projects · not live market data
              </p>
            }
          />
        </Item>

        <ul className="mt-8 grid gap-4 min-[360px]:grid-cols-2 min-[360px]:max-sm:gap-3 xl:grid-cols-4">
          {observations.map(({ value, label, source }, i) => (
            <li key={label}>
              <Item
                delay={i * 60}
                className="flex h-full min-h-[9.5rem] flex-col rounded-xl border border-line bg-card p-4 transition-colors hover:border-line-strong sm:p-5"
              >
                <p className="font-mono text-xl leading-8 font-bold whitespace-nowrap sm:text-2xl">
                  <CountUp figure={value} />
                </p>
                <p className="mt-2 text-sm leading-5 text-muted">{label}</p>
                <p className="mt-auto pt-4">
                  <span className="inline-block rounded-full bg-accent/10 px-2.5 py-1 text-[0.6875rem] leading-4 text-accent sm:text-xs">
                    {source}
                  </span>
                </p>
              </Item>
            </li>
          ))}
        </ul>
      </StepScope>
    </section>
  );
}
