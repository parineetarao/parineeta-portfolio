import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "404 · Parineeta Rao" };

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-[40rem] flex-col items-start justify-center px-6">
      <h1 className="font-mono text-2xl font-bold tracking-tight text-balance sm:text-4xl">
        <span className="text-accent">404:</span> free time not found
      </h1>
      <p className="mt-4 text-muted">This page doesn&apos;t exist.</p>
      <Link href="/" className="btn btn-accent mt-7">
        Back to the portfolio
      </Link>
    </main>
  );
}
