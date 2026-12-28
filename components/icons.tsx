/* One hand for every drawing on the page: 24px grid, 1.5 stroke, round caps, no fills. */
const PATHS: Record<string, string> = {
  coffee: "M5 10h11v5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5zM16 11.5h1.5a2.5 2.5 0 0 1 0 5h-1.7M8.5 7c-1-1.2 1-2 0-3.5M12.5 7c-1-1.2 1-2 0-3.5",
  pin: "M12 21c4-4.3 6.5-7.7 6.5-11a6.5 6.5 0 1 0-13 0c0 3.3 2.5 6.7 6.5 11zM12 12.3a2.3 2.3 0 1 0 0-4.6 2.3 2.3 0 0 0 0 4.6",
  cap: "M2.5 9.5 12 5l9.5 4.5L12 14zM6.5 11.5v4.3c1.5 1.5 3.3 2.2 5.5 2.2s4-.7 5.5-2.2v-4.3M21.5 9.5v5",
  search: "M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13zM15.5 15.5 20.5 20.5M8 10.5l2 2 3.2-3.6",
  chat: "M4 5h11a1.5 1.5 0 0 1 1.5 1.5v5A1.5 1.5 0 0 1 15 13H9l-3.5 3v-3H4a1.5 1.5 0 0 1-1.5-1.5v-5A1.5 1.5 0 0 1 4 5zM19 9h1a1.5 1.5 0 0 1 1.5 1.5v5A1.5 1.5 0 0 1 20 17h-.5v2.5L16.5 17H12M6.5 9h6",
  people: "M8.5 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3 19c.3-3.3 2.3-5 5.5-5s5.2 1.7 5.5 5M15.5 5.4a3 3 0 0 1 0 5.2M17 14.3c2.4.5 3.8 2.1 4 4.7",
  fintech: "M3.5 20h17M5 15.5l4.5-4.5 3.5 3 6.5-7.5M15.5 6h4.3v4.3",
  build: "M4 20h16M5.5 20v-5.5h6V20M12.5 20v-5.5h6V20M9 14.5V9h6v5.5M12 6V3.5M8.5 7 7 5.3M15.5 7 17 5.3",
  test: "M9 3.5h6M10 3.5v6L5.3 18a1.7 1.7 0 0 0 1.5 2.5h10.4a1.7 1.7 0 0 0 1.5-2.5L14 9.5v-6M7.8 15h8.4",
  flag: "M5.5 21V4M5.5 5c4-2.5 7 2.2 13 0v8.5c-6 2.2-9-2.5-13 0",
  ship: "M12 15.5V4M7.5 8.3 12 3.8l4.5 4.5M4 15v3.5A1.5 1.5 0 0 0 5.5 20h13a1.5 1.5 0 0 0 1.5-1.5V15",
};

const INTEREST_ICONS: Record<string, string> = {
  coffee: "coffee",
  fintech: "fintech",
  communicating: "chat",
  "meeting new people": "people",
  "building things": "build",
};
export const interestIcon = (interest: string) => INTEREST_ICONS[interest] ?? "chat";

export function Icon({ name, className = "" }: { name: string; className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d={PATHS[name]} />
    </svg>
  );
}

/** Stand-ins for polaroid photos Parineeta has not added yet. */
const SCENES: Record<string, { teal: string; lilac: string }> = {
  coffee: {
    teal: "M36 58h52v18a22 22 0 0 1-22 22h-8a22 22 0 0 1-22-22zM88 64h7a11 11 0 0 1 0 22h-8M24 106h76",
    lilac: "M52 48c-6-7 6-12 0-20M64 48c-6-7 6-12 0-20M76 48c-6-7 6-12 0-20",
  },
  travelling: {
    teal: "M8 98c20-26 34-30 50-10M44 80c16-26 36-28 72 18M8 106h108",
    lilac: "M14 62c20-26 46-32 72-32M86 20l22 6-20 12 1-8zM30 34a8 8 0 1 0 0-16 8 8 0 0 0 0 16z",
  },
  designing: {
    teal: "M22 92C30 30 94 104 102 36",
    lilac: "M22 92 34 40M102 36 90 88M18 88h8v8h-8zM98 32h8v8h-8zM34 40m-3 0a3 3 0 1 0 6 0 3 3 0 1 0-6 0M90 88m-3 0a3 3 0 1 0 6 0 3 3 0 1 0-6 0",
  },
};

export function PolaroidDrawing({ id }: { id: string }) {
  const drawing = SCENES[id];
  if (!drawing) return null;
  return (
    <svg
      aria-hidden
      viewBox="-7 -14 138 138"
      fill="none"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-full"
    >
      <path d={drawing.teal} className="stroke-accent" />
      <path d={drawing.lilac} className="stroke-lilac" />
    </svg>
  );
}
