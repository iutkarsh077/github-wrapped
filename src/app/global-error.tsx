"use client";

import "./globals.css";

/**
 * Last-resort boundary when the root layout itself fails. It replaces the layout,
 * so it brings its own <html>, styles and system fonts.
 */
export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="en">
      <body className="flex min-h-dvh flex-col items-center justify-center gap-5 bg-ink px-6 text-center font-sans text-paper">
        <title>Something broke · GitHub Wrapped</title>
        <p aria-hidden className="text-6xl">
          💥
        </p>
        <h1 className="text-4xl font-extrabold tracking-tight">
          Well, that wasn&apos;t supposed to happen
        </h1>
        <p className="max-w-sm text-lg text-paper/80">
          The whole app tripped over itself. Give it another go.
        </p>
        <button
          type="button"
          onClick={() => retry()}
          className="rounded-full bg-acid px-6 py-3 font-bold text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-paper"
        >
          Try again
        </button>
      </body>
    </html>
  );
}
