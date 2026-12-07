import { formatNumber, plural, starsLine } from "@/lib/copy";
import type { Wrapped } from "@/lib/stats";
import { ACCENTS } from "@/lib/theme";
import { CountUp, Pop } from "../Motion";
import { Footnote, Kicker, Slide, Sticker } from "./Slide";

const ACCENT = "pink";

export function StarsSlide({ w }: { w: Wrapped }) {
  const { total, forks, topRepo } = w.stars;
  return (
    <Slide accent={ACCENT}>
      <Pop>
        <Kicker>Stars earned</Kicker>
      </Pop>

      <Pop delay={0.1}>
        <p className="flex items-center gap-3">
          <span aria-hidden className="text-4xl">
            ⭐
          </span>
          <CountUp
            value={total}
            className={`font-mono text-[clamp(3rem,15vw,6rem)] leading-none font-bold tracking-tighter ${ACCENTS[ACCENT].text}`}
          />
        </p>
      </Pop>

      <Pop delay={0.45}>
        <p className="max-w-xs text-xl text-paper/90">{starsLine(total)}</p>
      </Pop>

      {topRepo && (
        <Pop delay={0.6} rotate={-1.5} className="glass w-fit max-w-full rounded-3xl px-5 py-4">
          <p className="text-paper/80">Fan favourite</p>
          <p className="truncate font-display text-2xl font-bold">{topRepo.name}</p>
          <p className="font-mono text-sm text-paper/70">★ {formatNumber(topRepo.stars)}</p>
        </Pop>
      )}

      {forks > 0 && (
        <Pop delay={0.75} rotate={2} className="w-fit">
          <Sticker accent="cyan">🍴 forked {plural(forks, "time")}</Sticker>
        </Pop>
      )}

      <Pop delay={0.85}>
        <Footnote>all-time, across your public repos</Footnote>
      </Pop>
    </Slide>
  );
}
