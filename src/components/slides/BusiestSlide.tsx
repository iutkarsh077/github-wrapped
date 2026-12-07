import { busiestDayLine, formatDay, formatNumber, weekdayLine, weekdayOf } from "@/lib/copy";
import type { Wrapped } from "@/lib/stats";
import { ACCENTS } from "@/lib/theme";
import { GrowBar, Pop } from "../Motion";
import { Kicker, Slide } from "./Slide";

const ACCENT = "pink";
const DAY_LETTERS = ["S", "M", "T", "W", "T", "F", "S"];

export function BusiestSlide({ w }: { w: Wrapped }) {
  const { day, month, weekdays, weekday } = w.busiest;
  const max = Math.max(...weekdays.map((d) => d.count), 0);
  const chartLabel = `Contributions by weekday: ${weekdays
    .map((d) => `${d.name} ${Math.round(d.share * 100)}%`)
    .join(", ")}`;

  return (
    <Slide accent={ACCENT}>
      <Pop>
        <Kicker>Your busiest day</Kicker>
      </Pop>

      <Pop delay={0.1}>
        {day ? (
          <>
            <p
              className={`font-display text-[clamp(4rem,20vw,7rem)] leading-none font-extrabold tracking-tight ${ACCENTS[ACCENT].text}`}
            >
              {formatDay(day.date)}
            </p>
            <p className="mt-1 text-lg text-paper/80">a {weekdayOf(day.date)}</p>
          </>
        ) : (
          <p className="font-display text-6xl leading-none font-extrabold">¯\_(ツ)_/¯</p>
        )}
      </Pop>

      <Pop delay={0.3}>
        <p className="max-w-xs text-xl text-paper/90">{busiestDayLine(day)}</p>
      </Pop>

      {month && (
        <Pop delay={0.5} rotate={-1.5} className="glass w-fit rounded-3xl px-5 py-4">
          <p className="text-paper/80">Your month was</p>
          <p className="font-display text-3xl font-bold">
            {month.name}{" "}
            <span className="font-mono text-base font-medium text-paper/70">
              ({formatNumber(month.count)})
            </span>
          </p>
        </Pop>
      )}

      {max > 0 && (
        <Pop delay={0.65}>
          <div role="img" aria-label={chartLabel} className="flex h-28 items-end gap-2">
            {weekdays.map((d, i) => (
              <div key={d.weekday} className="flex h-full flex-1 flex-col items-center gap-1.5">
                <div className="flex w-full flex-1 items-end">
                  <GrowBar
                    height={d.count / max}
                    delay={0.75 + i * 0.05}
                    className={`w-full rounded-lg ${d.weekday === weekday?.weekday ? ACCENTS[ACCENT].bg : "bg-paper/25"}`}
                  />
                </div>
                <span aria-hidden className="font-mono text-xs text-paper/70">
                  {DAY_LETTERS[i]}
                </span>
              </div>
            ))}
          </div>
          <p className="mt-3 text-lg font-medium">{weekdayLine(w.busiest)}</p>
        </Pop>
      )}
    </Slide>
  );
}
