import { activeDaysLine, plural, totalLine } from "@/lib/copy";
import type { Wrapped } from "@/lib/stats";
import { ACCENTS } from "@/lib/theme";
import { CountUp, Pop } from "../Motion";
import { Kicker, Slide, Sticker } from "./Slide";

const ACCENT = "acid";

export function TotalSlide({ w }: { w: Wrapped }) {
  const { totals, activeDays } = w;
  return (
    <Slide accent={ACCENT}>
      <Pop>
        <Kicker>In {w.year} you made</Kicker>
      </Pop>

      <Pop delay={0.1}>
        <CountUp
          value={totals.total}
          className={`block font-mono text-[clamp(4.5rem,24vw,8rem)] leading-none font-bold tracking-tighter ${ACCENTS[ACCENT].text}`}
        />
        <p className="mt-2 font-display text-3xl font-bold">
          {totals.total === 1 ? "contribution" : "contributions"}
        </p>
      </Pop>

      <Pop delay={0.45}>
        <p className="max-w-xs text-xl text-paper/90">{totalLine(totals.total)}</p>
      </Pop>

      <div className="mt-2 flex flex-wrap gap-3">
        <Pop delay={0.7} rotate={-2}>
          <Sticker accent="cyan">{activeDaysLine(activeDays.active, activeDays.total)}</Sticker>
        </Pop>
        {totals.private > 0 && (
          <Pop delay={0.85} rotate={2}>
            <Sticker accent="pink">+{plural(totals.private, "private one")} 🤫</Sticker>
          </Pop>
        )}
      </div>
    </Slide>
  );
}
