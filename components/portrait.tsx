"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useSceneStatus } from "./scene";

const GRID = 46;
const GAP = 0.08;

/* Dark to light. The SVG filter and the canvas pixels share this ramp, so they line up. */
const RAMP = [
  [6, 14, 14],
  [11, 56, 53],
  [36, 134, 123],
  [214, 250, 243],
];
const channel = (c: number) => RAMP.map((stop) => (stop[c] / 255).toFixed(3)).join(" ");

function tone(luminance: number) {
  const x = luminance * (RAMP.length - 1);
  const i = Math.min(RAMP.length - 2, Math.floor(x));
  return RAMP[i].map((from, c) => Math.round(from + (RAMP[i + 1][c] - from) * (x - i)));
}

/** Cell indexes in a loose bottom-to-top scatter. */
function buildOrder(lift: number) {
  const cells = Array.from({ length: GRID * GRID }, (_, i) => ({
    i,
    rank: Math.random() * (1 - lift) + (1 - Math.floor(i / GRID) / GRID) * lift,
  }));
  return cells.sort((a, b) => a.rank - b.rank).map((cell) => cell.i);
}

/** The photo, assembled from teal pixels, which then resolve into the sharp picture. */
export function Portrait({ at, buildMs, resolveMs }: { at: number; buildMs: number; resolveMs: number }) {
  const status = useSceneStatus();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const [resolving, setResolving] = useState(false);

  useEffect(() => {
    setResolving(false);
    const canvas = canvasRef.current!;
    const image = imageRef.current!;
    const ctx = canvas.getContext("2d")!;
    const clear = () => ctx.clearRect(0, 0, canvas.width, canvas.height);
    clear();
    if (status !== "playing") return;

    let frame = 0;
    let cancelled = false;

    const run = () => {
      const size = Math.round(canvas.offsetWidth * Math.min(devicePixelRatio, 2));
      canvas.width = canvas.height = size;
      const cell = size / GRID;

      const sample = document.createElement("canvas");
      sample.width = sample.height = GRID;
      const small = sample.getContext("2d", { willReadFrequently: true })!;
      // Same centre crop as object-cover.
      const side = Math.min(image.naturalWidth, image.naturalHeight);
      const [sx, sy] = [(image.naturalWidth - side) / 2, (image.naturalHeight - side) / 2];
      small.drawImage(image, sx, sy, side, side, 0, 0, GRID, GRID);
      const { data } = small.getImageData(0, 0, GRID, GRID);
      const colors = Array.from({ length: GRID * GRID }, (_, i) => {
        const [r, g, b] = [data[i * 4], data[i * 4 + 1], data[i * 4 + 2]];
        return `rgb(${tone((0.2126 * r + 0.7152 * g + 0.0722 * b) / 255).join(" ")})`;
      });

      const paint = (i: number, color: string) => {
        const x = (i % GRID) * cell;
        const y = Math.floor(i / GRID) * cell;
        ctx.clearRect(x, y, cell, cell);
        ctx.fillStyle = color;
        ctx.fillRect(x, y, cell * (1 - GAP), cell * (1 - GAP));
      };

      const build = buildOrder(0.62);
      const resolve = buildOrder(0.3);
      const total = build.length;
      const trail = 46; // cells that have just landed glow before taking their tone
      let placed = 0;
      let settled = 0;
      let uncovered = 0;
      let start = 0;

      const step = (now: number) => {
        start ||= now;
        const t = now - start;
        const target = Math.min(total, Math.floor((t / buildMs) * total));
        for (; placed < target; placed++) paint(build[placed], "#2dd4bf");
        const settle = t > buildMs ? total : Math.max(0, placed - trail);
        for (; settled < settle; settled++) paint(build[settled], colors[build[settled]]);

        if (t > buildMs + 150) {
          setResolving(true);
          const open = Math.min(total, Math.floor(((t - buildMs - 150) / resolveMs) * total));
          for (; uncovered < open; uncovered++) {
            const i = resolve[uncovered];
            ctx.clearRect((i % GRID) * cell - 1, Math.floor(i / GRID) * cell - 1, cell + 2, cell + 2);
          }
        }
        if (uncovered < total) frame = requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);
    };

    const timer = setTimeout(() => {
      image.decode().then(
        () => !cancelled && run(),
        () => !cancelled && setResolving(true),
      );
    }, at);
    return () => {
      cancelled = true;
      clearTimeout(timer);
      cancelAnimationFrame(frame);
    };
  }, [at, buildMs, resolveMs, status]);

  return (
    <div
      data-phase={status === "done" || resolving ? "shown" : "hidden"}
      className="relative aspect-square w-full"
    >
      <svg aria-hidden className="absolute size-0">
        <filter id="teal-duotone" colorInterpolationFilters="sRGB">
          <feColorMatrix
            type="matrix"
            values=".2126 .7152 .0722 0 0 .2126 .7152 .0722 0 0 .2126 .7152 .0722 0 0 0 0 0 1 0"
          />
          <feComponentTransfer>
            <feFuncR type="table" tableValues={channel(0)} />
            <feFuncG type="table" tableValues={channel(1)} />
            <feFuncB type="table" tableValues={channel(2)} />
          </feComponentTransfer>
        </filter>
      </svg>
      <Image
        ref={imageRef}
        src="/parineeta.jpg"
        alt="Parineeta Rao"
        width={828}
        height={819}
        preload
        sizes="(min-width: 1280px) 500px, (min-width: 1024px) 380px, (min-width: 768px) 340px, 100vw"
        className="portrait-img aspect-square w-full object-cover"
      />
      <canvas ref={canvasRef} aria-hidden className="absolute inset-0 size-full" />
    </div>
  );
}
