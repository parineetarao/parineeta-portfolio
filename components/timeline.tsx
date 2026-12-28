import { timeline } from "@/lib/projects";
import { Beat, ChapterSection, Scene, SceneHeader } from "./scene";

/*
 * Each milestone lights up, then draws the line down to the next one. Milestones wait for each
 * other, so together it reads as a single line travelling down the page.
 */
export function Timeline() {
  return (
    <ChapterSection id="timeline" labelledBy="timeline-title">
      <SceneHeader chapter="timeline" caption="calling tool: get_timeline(education, internships)" id="timeline-title">
        Education and internships
      </SceneHeader>

      <ol className="mt-8">
        {timeline.map(({ kind, title, place, dates, text }, i) => {
          return (
            <Scene
              key={title}
              as="li"
              chapter="timeline"
              line={0.93}
              ms={900}
              hold={680}
              className="relative pb-9 pl-8 last:pb-0 sm:pl-10 md:grid md:grid-cols-[11rem_minmax(0,1fr)] md:gap-x-6"
            >
              {i < timeline.length - 1 && (
                <Beat
                  as="span"
                  enter="grow"
                  at={180}
                  aria-hidden
                  className="absolute top-3 left-[4.5px] h-full w-0.5 origin-top bg-accent/60"
                />
              )}
              <Beat
                as="span"
                enter="land"
                aria-hidden
                className="absolute top-[0.4375rem] left-0 size-[11px] rounded-full bg-accent ring-4 ring-bg"
              />
              <Beat enter="fade" at={60}>
                <p className="font-mono text-xs leading-6 text-muted">{dates}</p>
              </Beat>
              <Beat at={120}>
                <h3 className="flex flex-wrap items-center gap-x-3 gap-y-1 text-lg leading-6 font-semibold tracking-tight">
                  {title}
                  <span
                    className="rounded-full border border-accent/40 px-2.5 text-xs leading-5 font-normal tracking-normal text-accent"
                  >
                    {kind}
                  </span>
                </h3>
                {place && <p className="mt-0.5 text-sm leading-6 text-muted">{place}</p>}
                <p className="mt-1 max-w-[72ch] text-sm leading-6 text-pretty">{text}</p>
              </Beat>
            </Scene>
          );
        })}
      </ol>
    </ChapterSection>
  );
}
