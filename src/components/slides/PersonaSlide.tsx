import { formatNumber } from "@/lib/copy";
import { PERSONA_RULES } from "@/lib/stats/personaRules";
import type { Wrapped } from "@/lib/stats";
import { ACCENTS, RARITY } from "@/lib/theme";
import { Confetti, FlipIn, Pop, Wobble } from "../Motion";
import { Kicker, Slide } from "./Slide";

export function PersonaSlide({ w }: { w: Wrapped }) {
  const p = w.persona;
  const rarity = RARITY[p.rarity];
  const { hex, partner, bg } = ACCENTS[rarity.accent];
  const also = p.alsoQualifiesFor
    .map((id) => PERSONA_RULES.find((r) => r.id === id))
    .filter((r) => r !== undefined);
  const stats = [
    { label: "contribs", value: formatNumber(w.totals.total) },
    { label: "best streak", value: `${w.streaks.longest.length}d` },
    { label: "top lang", value: w.languages[0]?.name ?? "—" },
  ];

  return (
    <Slide accent={rarity.accent}>
      {rarity.stars >= 3 && <Confetti count={56} delay={0.9} />}
      <Pop className="text-center">
        <Kicker>Your developer persona</Kicker>
      </Pop>

      <FlipIn delay={0.2} className="mx-auto w-full max-w-[19rem]">
        <Wobble>
          <div
            className="animate-shimmer rounded-[1.9rem] p-[3px] shadow-2xl"
            style={{
              backgroundImage: `linear-gradient(110deg, ${hex}, ${partner}, #f5f5fa, ${hex}, ${partner}, ${hex})`,
              backgroundSize: "200% 100%",
            }}
          >
            <div className="relative overflow-hidden rounded-[1.75rem] bg-ink-2 p-5">
              <div className="flex items-center justify-between">
                <span
                  className={`rounded-full px-3 py-1 font-mono text-xs font-bold text-ink ${bg}`}
                >
                  {"★".repeat(rarity.stars)} {rarity.label.toUpperCase()}
                </span>
                <span className="font-mono text-xs text-paper/70">#{w.year}</span>
              </div>

              <div
                className="my-4 grid aspect-[4/3] place-items-center rounded-2xl"
                style={{
                  background: `radial-gradient(circle at 50% 45%, ${hex}55, transparent 70%), #0a0a0f`,
                }}
              >
                <span aria-hidden className="text-8xl drop-shadow-xl">
                  {p.emoji}
                </span>
              </div>

              <h2 className="font-display text-3xl leading-tight font-extrabold">{p.name}</h2>
              <p className="mt-1 text-paper/80">{p.tagline}</p>

              <dl className="mt-4 grid grid-cols-3 gap-2 border-t border-paper/10 pt-3 text-center">
                {stats.map((s) => (
                  <div key={s.label} className="min-w-0">
                    <dd className="truncate font-mono text-sm font-bold">{s.value}</dd>
                    <dt className="text-[0.7rem] tracking-wide text-paper/70 uppercase">
                      {s.label}
                    </dt>
                  </div>
                ))}
              </dl>

              <p className="mt-3 text-center font-mono text-[0.7rem] text-paper/70">
                @{w.profile.login} · GitHub Wrapped
              </p>
            </div>
          </div>
        </Wobble>
      </FlipIn>

      {also.length > 0 && (
        <Pop delay={1.1} className="flex flex-wrap justify-center gap-2">
          <span className="font-mono text-sm text-paper/80">also:</span>
          {also.map((r) => (
            <span key={r.id} className="glass rounded-full px-3 py-1 text-sm">
              {r.emoji} {r.name}
            </span>
          ))}
        </Pop>
      )}
    </Slide>
  );
}
