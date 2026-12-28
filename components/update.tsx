"use client";

import { latestUpdate } from "@/lib/projects";
import { Beat, ChapterSection, Scene, SceneHeader, Type, typeMs } from "./scene";

const CHAR_MS = 32;
const PAUSE_MS = 350;

const lines = latestUpdate.map(({ label, text }) => ({
  label,
  text: text || "placeholder, to fill in",
  empty: !text,
}));
const startOf = (i: number) =>
  300 +
  lines.slice(0, i).reduce((ms, l) => ms + typeMs(l.label + l.text, CHAR_MS) + PAUSE_MS, 0);

export function Update() {
  return (
    <ChapterSection id="update" labelledBy="update-title">
      <SceneHeader chapter="update" caption="calling tool: get_latest_update()" id="update-title">
        Latest update
      </SceneHeader>
      <Scene chapter="update" ms={startOf(lines.length) + 100} className="mt-8">
        <Beat className="max-w-[44rem] rounded-xl border border-line bg-card p-4 font-mono text-sm leading-7 sm:p-5">
          <p className="border-b border-line pb-3 text-xs leading-5 text-muted">
            status · updated by hand, like it&apos;s 2009
          </p>
          <dl className="mt-3 space-y-1">
            {lines.map(({ label, text, empty }, i) => {
              const at = startOf(i);
              return (
                <div key={label} className="flex flex-wrap gap-x-3">
                  <dt className="text-accent">
                    <Type text={`${label}:`} at={at} charMs={CHAR_MS} cursor />
                  </dt>
                  <dd className={empty ? "text-muted" : "text-fg"}>
                    <Type
                      text={empty ? `[ ${text} ]` : text}
                      at={at + typeMs(`${label}:`, CHAR_MS)}
                      charMs={CHAR_MS}
                      cursor={i === lines.length - 1 ? "stay" : true}
                    />
                  </dd>
                </div>
              );
            })}
          </dl>
        </Beat>
      </Scene>
    </ChapterSection>
  );
}
