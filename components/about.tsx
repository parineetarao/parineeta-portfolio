import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";
import { about } from "@/lib/projects";
import { Icon } from "./icons";
import { Placeholder, Underlined } from "./marks";
import { Beat, ChapterSection, Scene, SceneHeader } from "./scene";

const ICONS: Record<string, string> = {
  city: "pin",
  degree: "cap",
  role: "search",
  coffee: "coffee",
  people: "chat",
};
const SPOTS: Record<string, { tilt: number; span?: string }> = {
  city: { tilt: 1 },
  degree: { tilt: -0.8 },
  role: { tilt: 0.9, span: "max-sm:col-span-2" },
  coffee: { tilt: -1.1, span: "max-lg:col-span-2" },
  people: { tilt: 0.6, span: "col-span-2" },
};

function Tile({
  tilt,
  span = "",
  reveals = false,
  className = "",
  children,
}: {
  tilt: number;
  span?: string;
  /** Has a second line, so it takes focus (and taps). */
  reveals?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Scene chapter="about" ms={620} hold={150} className={span}>
      <Beat
        enter="drop"
        tabIndex={reveals ? 0 : undefined}
        style={{ "--tilt": `${tilt}deg` } as CSSProperties}
        className={`tile relative flex h-full flex-col overflow-hidden rounded-xl border border-line bg-card ${className}`}
      >
        {children}
      </Beat>
    </Scene>
  );
}

export function About({ hasPhoto }: { hasPhoto: boolean }) {
  return (
    <ChapterSection id="about" labelledBy="about-title">
      <SceneHeader chapter="about" caption="a bit about me" id="about-title">
        Hi, I&apos;m <Underlined at={900}>Parineeta</Underlined>.
      </SceneHeader>

      <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:auto-rows-[minmax(9.5rem,auto)] lg:grid-cols-4">
        <Tile tilt={-1} span="col-span-2 sm:col-span-1 sm:row-span-2">
          {hasPhoto && (
            <Image
              src="/parineeta.jpg"
              alt="Parineeta, smiling at the camera"
              width={828}
              height={819}
              sizes="(min-width: 640px) 300px, 100vw"
              className="h-full max-h-[22rem] min-h-52 w-full object-cover object-[45%_40%] sm:max-h-none"
            />
          )}
        </Tile>
        <Tile
          tilt={0.5}
          span="col-span-2 sm:col-span-1 lg:col-span-2"
          className="justify-center p-4 sm:p-5"
        >
          <p className="text-lg leading-7 text-pretty">{about.intro}</p>
        </Tile>
        {about.tiles.map(({ id, title, more }) => (
          <Tile key={id} {...SPOTS[id]} reveals className="min-h-28 justify-between gap-3 p-4 sm:p-5">
            <h3 className="flex items-start justify-between gap-2 text-lg leading-6 font-semibold tracking-tight text-balance">
              {title}
              <span aria-hidden className="tile-hint font-mono font-normal text-lilac">
                +
              </span>
            </h3>
            <Icon
              name={ICONS[id]}
              className="tile-hint absolute bottom-4 left-4 size-9 text-lilac sm:bottom-5 sm:left-5"
            />
            <p className="tile-more text-[0.8125rem] leading-5 text-pretty text-muted">{more}</p>
          </Tile>
        ))}
        <Tile
          tilt={-0.6}
          span="col-span-2"
          className={`justify-between gap-3 p-4 sm:p-5 ${about.whyAI ? "" : "border-dashed border-line-strong"}`}
        >
          <h3 className="text-lg leading-6 font-semibold tracking-tight">Why I got into AI</h3>
          <p className="text-sm leading-6 text-pretty text-muted">
            {about.whyAI || <Placeholder>Parineeta to write this one</Placeholder>}
          </p>
        </Tile>
      </div>
    </ChapterSection>
  );
}
