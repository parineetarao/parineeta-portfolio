import type { CSSProperties } from "react";
import { offTheClock } from "@/lib/projects";
import { Beat, ChapterSection, Scene, SceneHeader } from "./scene";

/* Same teal pixels as the portrait. "#" is solid, "+" is dim. */
const BITMAPS: Record<string, string[]> = {
  travelling: [
    ".......#.......",
    "......###......",
    "......###......",
    "......###......",
    "....#######....",
    "..###########..",
    "###############",
    "##+...###...+##",
    "......###......",
    "......###......",
    ".....#####.....",
    "....##+.+##....",
  ],
  designing: [
    "###.........###",
    "#.#+++++++++#.#",
    "###.........###",
    ".+...#.......+.",
    ".+...##......+.",
    ".+...###.....+.",
    ".+...####....+.",
    ".+...#####...+.",
    ".+...##.#....+.",
    "###.....#...###",
    "#.#+++++++++#.#",
    "###.........###",
  ],
  connecting: [
    "#########......",
    "#.......#......",
    "#.#.#.#.#......",
    "#.......#......",
    "#########......",
    ".##...+++++++++",
    ".#....+.......+",
    "......+.+.+.+.+",
    "......+.......+",
    "......+++++++++",
    "............++.",
    ".............+.",
  ],
};

function PixelDrawing({ id }: { id: string }) {
  const rows = BITMAPS[id];
  if (!rows) return null;
  return (
    <svg aria-hidden viewBox="0 0 15 12" className="h-24 w-[7.5rem] max-md:h-[4.5rem] max-md:w-[5.625rem]">
      {rows.flatMap((row, y) =>
        [...row].map((mark, x) =>
          mark === "." ? null : (
            <rect
              key={`${x}-${y}`}
              x={x + 0.05}
              y={y + 0.05}
              width="0.9"
              height="0.9"
              // Scattered but fixed, so server and client agree.
              style={{ "--at": `${150 + ((x * 37 + y * 71) % 53) * 17}ms` } as CSSProperties}
              className={`px ${mark === "#" ? "fill-accent" : "fill-accent/35"}`}
            />
          ),
        ),
      )}
    </svg>
  );
}

export function OffTheClock() {
  return (
    <ChapterSection id="off" labelledBy="off-title">
      <SceneHeader chapter="off" caption="calling tool: list_background_processes()" id="off-title">
        Off the clock
      </SceneHeader>
      <ul className="mt-8 grid gap-px overflow-hidden rounded-xl border border-line bg-line md:grid-cols-3">
        {offTheClock.map(({ id, title, note }) => (
          <Scene
            key={id}
            as="li"
            chapter="off"
            ms={1500}
            hold={450}
            className="bg-card p-5 max-md:flex max-md:items-center max-md:gap-4 max-md:p-4"
          >
            <Beat enter="fade" className="shrink-0">
              <PixelDrawing id={id} />
            </Beat>
            <Beat at={650} className="md:mt-6">
              <h3 className="text-lg leading-6 font-semibold tracking-tight">{title}</h3>
              <p className="mt-1.5 font-mono text-xs leading-5 text-muted">{note}</p>
            </Beat>
          </Scene>
        ))}
      </ul>
    </ChapterSection>
  );
}
