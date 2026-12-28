import { about, offTheClock, projects, questions, rightNow } from "@/lib/projects";
import { GITHUB_URL } from "@/lib/site";

/** Rendered by page.tsx in development only. Lists gaps in data/portfolio.json. */
export function DevChecklist() {
  const gaps = [
    ...(about.whyAI ? [] : ['About me: "Why I got into AI" is a placeholder']),
    ...rightNow.filter((r) => !r.text).map((r) => `Right now: "${r.label}" is a placeholder`),
    ...offTheClock.polaroids
      .filter((p) => !p.photo)
      .map((p) => `Off the clock: the "${p.caption}" polaroid needs a real photo`),
    ...projects.flatMap((p) => [
      ...(p.eval === null ? [`${p.name}: eval shows "Not documented here yet."`] : []),
      ...(p.limits === null ? [`${p.name}: known limits show "Not documented here yet."`] : []),
      ...(p.status === "research" ? [`${p.name}: badge says "confirm public link"`] : []),
      ...p.links
        .filter((l) => l.url === GITHUB_URL || !l.url.startsWith("http"))
        .map((l) => `${p.name}: "${l.label}" has no project-specific URL`),
    ]),
    ...questions.flatMap((q) => [
      ...(q.answer.trim() ? [] : [`Ask: no answer for "${q.question}"`]),
      ...(q.todo ? [`Ask: "${q.question}" ${q.todo}`] : []),
    ]),
  ];
  if (gaps.length === 0) return null;

  return (
    <details className="fixed right-4 bottom-4 z-40 max-w-[min(30rem,calc(100vw-6rem))] rounded-lg border border-partial bg-card text-sm shadow-xl shadow-black/60">
      <summary className="cursor-pointer px-3.5 py-2 font-medium text-partial">
        Dev only: {gaps.length} things to fix before deploying
      </summary>
      <ul className="max-h-[50vh] list-disc space-y-1.5 overflow-y-auto border-t border-line py-3 pr-4 pl-8 leading-5">
        {gaps.map((gap) => (
          <li key={gap}>{gap}</li>
        ))}
      </ul>
    </details>
  );
}
