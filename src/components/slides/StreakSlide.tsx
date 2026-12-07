import { dateRange, plural, streakLine } from "@/lib/copy";
import { PERSONA_THRESHOLDS } from "@/lib/stats/personaRules";
import type { Wrapped } from "@/lib/stats";
import { ACCENTS } from "@/lib/theme";
import { Confetti, CountUp, Pop } from "../Motion";
import { Kicker, Slide, Sticker } from "./Slide";

const ACCENT = "orange";

export function StreakSlide({ w }: { w: Wrapped }) {
  const { longest, current } = w.streaks;
  const range = dateRange(longest.start, longest.end);
  const isRecord = longest.length >= PERSONA_THRESHOLDS.streakDays;
  const currentIsLongest = current.length > 0 && current.start === longest.start;

  return (
    <Slide accent={ACCENT}>
      {isRecord && <Confetti />}
      <Pop>
        <Kicker>Longest streak</Kicker>
      </Pop>

      <Pop delay={0.1} className="flex items-end gap-3">
        <CountUp
          value={longest.length}
          duration={1.1}
          className={`font-mono text-[clamp(5rem,28vw,9rem)] leading-none font-bold tracking-tighter ${ACCENTS[ACCENT].text}`}
        />
        <span className="pb-3 font-display text-3xl font-bold">
          {longest.length === 1 ? "day" : "days"}
        </span>
      </Pop>

      {range && (
        <Pop delay={0.3}>
          <p className="font-mono text-lg text-paper/80">{range}</p>
        </Pop>
      )}

      <Pop delay={0.45}>
        <p className="max-w-xs text-xl text-paper/90">{streakLine(longest.length)}</p>
      </Pop>

      {current.length > 0 && (
        <Pop delay={0.7} rotate={-2} className="w-fit">
          <Sticker accent="acid">
            🔥{" "}
            {currentIsLongest
              ? "and it's still going"
              : `${plural(current.length, "day")} streak still alive`}
          </Sticker>
        </Pop>
      )}
    </Slide>
  );
}
