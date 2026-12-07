import { languagesLine } from "@/lib/copy";
import type { Wrapped } from "@/lib/stats";
import { Pop } from "../Motion";
import { Footnote, Kicker, Slide } from "./Slide";

const ACCENT = "cyan";

function percent(share: number): string {
  const p = share * 100;
  return p >= 10 || p === 0 ? `${Math.round(p)}%` : `${p.toFixed(1)}%`;
}

export function LanguagesSlide({ w }: { w: Wrapped }) {
  const langs = w.languages;
  const top3 = langs.slice(0, 3);

  return (
    <Slide accent={ACCENT}>
      <Pop>
        <Kicker>Your top languages</Kicker>
      </Pop>

      {top3.length === 0 ? (
        <Pop delay={0.1}>
          <p className="font-display text-6xl font-extrabold">🤷</p>
        </Pop>
      ) : (
        <ol className="flex flex-col gap-4">
          {top3.map((lang, i) => (
            <Pop
              as="li"
              key={lang.name}
              delay={0.1 + i * 0.12}
              className="flex items-baseline gap-4"
            >
              <span className="w-8 font-mono text-2xl font-bold text-cyan">{i + 1}</span>
              <span className="min-w-0 flex-1">
                <span
                  className={`block font-display leading-none font-extrabold ${i === 0 ? "text-[clamp(2.25rem,11vw,3rem)] [overflow-wrap:anywhere]" : "truncate text-3xl"}`}
                >
                  {lang.name}
                </span>
              </span>
              <span className="font-mono text-lg text-paper/80">{percent(lang.share)}</span>
            </Pop>
          ))}
        </ol>
      )}

      {langs.length > 0 && (
        <Pop delay={0.5}>
          <div
            role="img"
            aria-label={`Language mix: ${langs.map((l) => `${l.name} ${percent(l.share)}`).join(", ")}`}
            className="flex h-4 w-full overflow-hidden rounded-full bg-paper/10"
          >
            {langs.map((l) => (
              <span key={l.name} style={{ width: `${l.share * 100}%`, background: l.color }} />
            ))}
          </div>
          <ul aria-hidden className="mt-3 flex flex-wrap gap-x-4 gap-y-1">
            {langs.map((l) => (
              <li
                key={l.name}
                className="flex items-center gap-1.5 font-mono text-xs text-paper/80"
              >
                <span className="size-2.5 rounded-full" style={{ background: l.color }} />
                {l.name}
              </li>
            ))}
          </ul>
        </Pop>
      )}

      <Pop delay={0.65}>
        <p className="max-w-xs text-xl text-paper/90">{languagesLine(langs)}</p>
      </Pop>
      <Pop delay={0.8}>
        <Footnote>by code size across your own public repos</Footnote>
      </Pop>
    </Slide>
  );
}
