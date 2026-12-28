"use client";

import Image from "next/image";
import { chapterIndex, RESUME_URL } from "@/lib/site";
import { Interests } from "./interests";
import { Beat, Scene, Type, typeMs } from "./scene";
import { useStory } from "./story-provider";

const NAME = "Parineeta Rao";
const INTRO =
  "Final-year AI & Data Science student in Mumbai. I build, evaluate and ship AI systems, then try to break them.";

const NAME_CHAR_MS = 65;
const INTRO_CHAR_MS = 14;

/* The order the hero builds itself in. */
const AT = (() => {
  const name = 700;
  const photo = name + typeMs(NAME, NAME_CHAR_MS) + 100;
  const intro = photo + 550;
  const likes = intro + typeMs(INTRO, INTRO_CHAR_MS) + 150;
  const status = likes + 450;
  const buttons = status + 300;
  return { name, photo, intro, likes, status, buttons, end: buttons + 600 };
})();

export function Hero({ hasPhoto }: { hasPhoto: boolean }) {
  const { nextChapter, playChapter } = useStory();

  return (
    <section id="intro" tabIndex={-1} aria-labelledby="hero-title" className="chapter">
      <Scene
        chapter="intro"
        ms={AT.end}
        className="grid gap-x-10 gap-y-5 pt-6 pb-12 md:grid-cols-[minmax(0,1fr)_340px] md:grid-rows-[1fr_1.35fr] md:pt-7 lg:grid-cols-[minmax(0,1fr)_380px] lg:pb-14 xl:grid-cols-[minmax(0,1fr)_500px]"
      >
        <div className="md:self-end">
          <p className="relative font-mono text-[0.8125rem] leading-relaxed text-muted">
            <span aria-hidden className="loading motion-only absolute inset-0 text-accent">
              Compiling coffee...
            </span>
            <Beat as="span" enter="fade" at={AT.name - 100}>
              Mumbai, India · B.Tech AI &amp; Data Science (2027)
            </Beat>
          </p>
          <h1
            id="hero-title"
            className="mt-2 text-[2.5rem] leading-[1.05] font-bold tracking-[-0.035em] sm:text-5xl md:max-xl:text-[2.75rem]"
          >
            <Type text={NAME} at={AT.name} charMs={NAME_CHAR_MS} cursor />
          </h1>
        </div>

        <div className="md:col-start-2 md:row-span-2 md:row-start-1">
          <Beat enter="fade" at={AT.photo}>
            {hasPhoto ? (
              <Image
                src="/parineeta.jpg"
                alt="Parineeta Rao"
                width={828}
                height={819}
                preload
                sizes="(min-width: 1280px) 500px, (min-width: 1024px) 380px, (min-width: 768px) 340px, 100vw"
                className="aspect-square w-full rounded-2xl border border-line object-cover"
              />
            ) : (
              <div className="grid aspect-square w-full place-items-center rounded-2xl border border-dashed border-line-strong bg-card font-mono text-xs text-muted">
                Photo placeholder
              </div>
            )}
          </Beat>
          <Beat at={AT.status}>
            <p className="mt-3.5 flex items-start gap-2.5 text-[0.8125rem] leading-5 text-pretty">
              <span aria-hidden className="mt-[0.4rem] size-2 shrink-0 rounded-full bg-ok" />
              Looking for an AI/ML, Data Science, or Forward Deployed Engineering internship in
              Mumbai
            </p>
          </Beat>
        </div>

        <div className="md:self-start">
          <p className="max-w-[36.5rem] text-base leading-6 text-muted">
            <Type text={INTRO} at={AT.intro} charMs={INTRO_CHAR_MS} cursor />
          </p>
          <Beat at={AT.likes}>
            <Interests />
          </Beat>
          <Beat at={AT.buttons} className="mt-6 flex flex-wrap gap-2">
            <button type="button" onClick={nextChapter} className="btn btn-accent">
              Next chapter (n) <span aria-hidden>→</span>
            </button>
            {chapterIndex("work") > 0 && (
              <button
                type="button"
                onClick={() => playChapter(chapterIndex("work"))}
                className="btn"
              >
                Skip to the work
              </button>
            )}
            <a href={RESUME_URL} download className="btn">
              Download resume
            </a>
          </Beat>
        </div>
      </Scene>
    </section>
  );
}
