"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { useSceneStatus } from "./scene";

const GRID = 46;
const GAP = 0.08;

/** Cell indexes in a loose bottom-to-top scatter. */
function buildOrder() {
  const lift = 0.62;
  const cells = Array.from({ length: GRID * GRID }, (_, i) => ({
    i,
    rank: Math.random() * (1 - lift) + (1 - Math.floor(i / GRID) / GRID) * lift,
  }));
  return cells.sort((a, b) => a.rank - b.rank).map((cell) => cell.i);
}

/** The photo, assembled from pixels that land teal, take the photo's colours, then fade into the sharp picture. */
export function Portrait({ at, buildMs, resolveMs }: { at: number; buildMs: number; resolveMs: number }) {
  const status = useSceneStatus();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const image = imageRef.current!;
    const ctx = canvas.getContext("2d")!;
    const show = (photo: string, pixels: string) => {
      image.style.opacity = photo;
      canvas.style.opacity = pixels;
    };
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    show("", "");
    if (status !== "playing") return;

    let frame = 0;
    let cancelled = false;

    const run = () => {
      // Whole-pixel cells, so no edge is blurred and no teal is left behind.
      const cell = Math.ceil((canvas.offsetWidth * Math.min(devicePixelRatio, 2)) / GRID);
      const fill = cell - Math.max(1, Math.round(cell * GAP));
      canvas.width = canvas.height = cell * GRID;

      const sample = document.createElement("canvas");
      sample.width = sample.height = GRID;
      const small = sample.getContext("2d", { willReadFrequently: true })!;
      // Same centre crop as object-cover. The whole picture is drawn and overflows the grid: a source
      // rectangle would use the file's own pixels, which differ from naturalWidth with a srcset.
      const scale = GRID / Math.min(image.naturalWidth, image.naturalHeight);
      const [w, h] = [image.naturalWidth * scale, image.naturalHeight * scale];
      small.imageSmoothingQuality = "high";
      small.drawImage(image, (GRID - w) / 2, (GRID - h) / 2, w, h);
      const { data } = small.getImageData(0, 0, GRID, GRID);
      const colors = Array.from({ length: GRID * GRID }, (_, i) => {
        const [r, g, b] = [data[i * 4], data[i * 4 + 1], data[i * 4 + 2]];
        return `rgb(${r} ${g} ${b})`;
      });

      const paint = (i: number, color: string) => {
        const x = (i % GRID) * cell;
        const y = Math.floor(i / GRID) * cell;
        ctx.clearRect(x, y, cell, cell);
        ctx.fillStyle = color;
        ctx.fillRect(x, y, fill, fill);
      };

      const build = buildOrder();
      const total = build.length;
      const trail = 46; // cells that have just landed glow teal before taking their colour
      let placed = 0;
      let settled = 0;
      let start = 0;

      const step = (now: number) => {
        start ||= now;
        const t = now - start;
        const target = Math.min(total, Math.floor((t / buildMs) * total));
        for (; placed < target; placed++) paint(build[placed], "#2dd4bf");
        const settle = t > buildMs ? total : Math.max(0, placed - trail);
        for (; settled < settle; settled++) paint(build[settled], colors[build[settled]]);

        // The photo comes up behind the pixels first, then the pixels fade off it.
        const p = Math.min(1, Math.max(0, (t - buildMs - 150) / resolveMs));
        if (p > 0) show(`${Math.min(1, p * 2)}`, `${Math.min(1, 2 - p * 2)}`);
        if (p < 1) frame = requestAnimationFrame(step);
      };
      frame = requestAnimationFrame(step);
    };

    const timer = setTimeout(() => {
      image.decode().then(
        () => !cancelled && run(),
        () => !cancelled && show("1", "0"),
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
      data-phase={status === "done" ? "shown" : "hidden"}
      className="relative aspect-square w-full"
    >
      <Image
        ref={imageRef}
        src="/parineeta.jpg"
        alt="Parineeta Rao"
        width={828}
        height={819}
        preload
        sizes="(min-width: 1280px) 420px, (min-width: 1024px) 330px, (min-width: 768px) 300px, 288px"
        className="portrait-img aspect-square w-full object-cover"
      />
      <canvas ref={canvasRef} aria-hidden className="absolute inset-0 size-full" />
    </div>
  );
}
