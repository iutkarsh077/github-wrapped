import type { ReactNode } from "react";
import { ACCENTS, meshBackground, type Accent } from "@/lib/theme";

/** Full-bleed slide frame: mesh gradient, grain, safe padding for the progress bar. */
export function Slide({
  accent,
  children,
  compact = false,
}: {
  accent: Accent;
  children: ReactNode;
  /** Tighter padding for dense slides (summary card). */
  compact?: boolean;
}) {
  return (
    <div
      className={`grain relative flex h-full w-full flex-col justify-center overflow-hidden ${compact ? "gap-3 px-4 pt-16 pb-6" : "gap-6 px-7 pt-20 pb-14"}`}
      style={{ backgroundImage: meshBackground(accent) }}
    >
      {children}
    </div>
  );
}

/** Small uppercase label above a stat. */
export function Kicker({ children }: { children: ReactNode }) {
  return (
    <p className="font-mono text-sm font-medium tracking-[0.2em] text-paper/80 uppercase">
      {children}
    </p>
  );
}

/** Sticker-style badge in the slide's accent. */
export function Sticker({ accent, children }: { accent: Accent; children: ReactNode }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 font-mono text-sm font-bold text-ink shadow-lg ${ACCENTS[accent].bg}`}
    >
      {children}
    </span>
  );
}

/** Small footnote, e.g. "based on your public repos". */
export function Footnote({ children }: { children: ReactNode }) {
  return <p className="font-mono text-xs text-paper/70">{children}</p>;
}
