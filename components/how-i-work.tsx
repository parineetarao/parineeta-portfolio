"use client";

import { useState, type MouseEvent } from "react";
import { howIWork, liveProjects, projects, toolkit } from "@/lib/projects";
import { Icon } from "./icons";
import { Beat, ChapterSection, Scene, SceneHeader } from "./scene";
import { useStory } from "./story-provider";

const CARD_ICONS = ["test", "flag", "ship"];

/** Turns over on hover, keyboard focus or tap. Both faces are always in the DOM. */
function FlipCard({ front, back, icon }: { front: string; back: string; icon: string }) {
  const [flipped, setFlipped] = useState(false);

  const onClick = (event: MouseEvent) => {
    // A mouse has already turned the card by hovering.
    if ((event.nativeEvent as PointerEvent).pointerType !== "mouse") setFlipped(!flipped);
  };

  return (
    <button
      type="button"
      data-flipped={flipped || undefined}
      onPointerEnter={(e) => e.pointerType === "mouse" && setFlipped(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && setFlipped(false)}
      onFocus={(e) => e.currentTarget.matches(":focus-visible") && setFlipped(true)}
      onBlur={() => setFlipped(false)}
      onClick={onClick}
      className="flip block h-full w-full cursor-pointer rounded-xl text-left"
    >
      <span className="flip-inner grid h-full min-h-36">
        <span className="flip-face flex flex-col justify-between gap-5 rounded-xl border border-line bg-card p-4 sm:p-5">
          <span className="flex items-start justify-between">
            <Icon name={icon} className="size-7 text-lilac" />
            <span aria-hidden className="tile-hint font-mono text-xs text-faint">
              flip
            </span>
          </span>
          <span className="text-lg leading-6 font-semibold tracking-tight">{front}</span>
        </span>
        <span className="flip-face flip-back flex items-center rounded-xl border border-lilac/50 bg-[#15141d] p-4 text-base leading-6 text-pretty sm:p-5">
          {back}
        </span>
      </span>
    </button>
  );
}

const nameOf = (id: string) => projects.find((p) => p.id === id)?.name ?? id;

function Toolkit() {
  const { showCard } = useStory();
  return (
    <Scene chapter="how" ms={1200} hold={700} className="mt-12">
      <Beat>
        <h3 className="text-lg leading-6 font-semibold tracking-tight">Toolkit</h3>
      </Beat>
      <dl className="mt-4 grid gap-x-10 md:grid-cols-2">
        {toolkit.map((group, i) => (
          <Beat key={group.title} at={120 + i * 130} className="border-t border-line py-4">
            <dt className="font-mono text-xs leading-6 text-accent">{group.title}</dt>
            <dd className="mt-1 text-sm leading-6 text-pretty">
              {group.tools.map((t) => t.name).join(", ")}
            </dd>
            <dd className="mt-1.5 text-[0.8125rem] leading-6 text-muted">
              Used in{" "}
              {group.usedIn.map((id, k) => (
                <span key={id}>
                  {k > 0 && ", "}
                  <button type="button" onClick={() => showCard(id)} className="link-quiet py-0">
                    {nameOf(id)}
                  </button>
                </span>
              ))}
              {group.showLiveCount && ` and ${liveProjects.length} live deploys`}
            </dd>
          </Beat>
        ))}
      </dl>
    </Scene>
  );
}

export function HowIWork() {
  return (
    <ChapterSection id="how" labelledBy="how-title">
      <SceneHeader chapter="how" caption="house rules" id="how-title">
        How I work
      </SceneHeader>
      <div className="mt-8 grid gap-3 sm:gap-4 md:grid-cols-3">
        {howIWork.map((card, i) => (
          <Scene key={card.front} chapter="how" ms={600} hold={220}>
            <Beat className="h-full">
              <FlipCard {...card} icon={CARD_ICONS[i % CARD_ICONS.length]} />
            </Beat>
          </Scene>
        ))}
      </div>
      <Toolkit />
    </ChapterSection>
  );
}
