import Image from "next/image";
import { offTheClock } from "@/lib/projects";
import { Icon, interestIcon, PolaroidDrawing } from "./icons";
import { Underlined } from "./marks";
import { Beat, ChapterSection, Scene, SceneHeader } from "./scene";

const POLAROID_TILTS = [-3.5, 2, -1.5];
const STICKER_TILTS = [2.5, -2, 1.5, -3];

const { polaroids, stickers } = offTheClock;
const strip = [...polaroids.map((p) => p.caption), ...stickers];

/* The strip needs enough copies to be wider than the page; readers only get the first. */
function Strip({ hidden }: { hidden?: boolean }) {
  return (
    <ul
      aria-hidden={hidden || undefined}
      className={`flex shrink-0 gap-x-8 pr-8 ${hidden ? "marquee-copy" : "marquee-main"}`}
    >
      {strip.map((word) => (
        <li key={word} className="flex items-center gap-8 whitespace-nowrap">
          {word}
          <span aria-hidden className="text-lilac">
            /
          </span>
        </li>
      ))}
    </ul>
  );
}

export function OffTheClock() {
  return (
    <ChapterSection id="off" labelledBy="off-title">
      <SceneHeader chapter="off" caption="laptop closed" id="off-title">
        Off the <Underlined at={950}>clock</Underlined>
      </SceneHeader>

      <div className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-7">
        <ul className="flex flex-wrap gap-x-3 gap-y-6 sm:gap-x-7">
          {polaroids.map(({ id, caption, photo }, i) => (
            <Scene key={id} as="li" chapter="off" ms={560} hold={260}>
              <Beat
                as="figure"
                enter="land"
                style={{ rotate: `${POLAROID_TILTS[i % 3]}deg` }}
                className="w-[6.5rem] rounded-[3px] bg-[#dde3e7] p-1.5 pb-2 sm:p-2 sm:pb-2.5 text-bg shadow-lg shadow-black/50 sm:w-44"
              >
                <div className="relative aspect-square overflow-hidden rounded-[2px] bg-card">
                  {photo ? (
                    <Image src={photo} alt={caption} fill sizes="176px" className="object-cover" />
                  ) : (
                    <>
                      <PolaroidDrawing id={id} />
                      <span className="absolute top-1.5 left-1.5 rounded-sm border border-dashed border-faint bg-card px-1 font-mono text-[0.625rem] leading-4 text-muted">
                        placeholder
                      </span>
                    </>
                  )}
                </div>
                <figcaption className="mt-1.5 text-center font-mono text-xs sm:mt-2 leading-5">
                  {caption}
                </figcaption>
              </Beat>
            </Scene>
          ))}
        </ul>

        <ul className="flex max-w-[26rem] flex-wrap gap-3.5">
          {stickers.map((word, i) => (
            <Scene key={word} as="li" chapter="off" ms={560} hold={180}>
              <Beat
                enter="land"
                style={{ rotate: `${STICKER_TILTS[i % 4]}deg` }}
                className="flex items-center gap-2.5 rounded-xl border-2 border-[#dde3e7] bg-card py-2 pr-3.5 pl-3 text-sm leading-6 font-medium shadow-md shadow-black/50"
              >
                <Icon
                  name={interestIcon(word)}
                  className={`size-6 ${i % 2 ? "text-lilac" : "text-accent"}`}
                />
                {word}
              </Beat>
            </Scene>
          ))}
        </ul>
      </div>

      <Scene chapter="off" ms={700} hold={200} className="mt-10">
        <Beat
          enter="fade"
          className="marquee overflow-hidden border-y border-line py-3 font-mono text-[0.8125rem] leading-6 text-muted"
        >
          <div className="marquee-track flex">
            <Strip />
            <Strip hidden />
            <Strip hidden />
            <Strip hidden />
          </div>
        </Beat>
      </Scene>
    </ChapterSection>
  );
}
