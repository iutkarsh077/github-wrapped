import type { ReactNode } from "react";
import { ACCENTS, meshBackground, type Accent } from "@/lib/theme";

/** Full-bleed slide frame: mesh gradient, grain, safe padding for the progress bar. */
export function Slide({ accent, children }: { accent: Accent; children: ReactNode }) {
  return (
    <div
      className="grain relative flex h-full w-full flex-col justify-center gap-6 overflow-hidden px-7 pt-20 pb-14"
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
