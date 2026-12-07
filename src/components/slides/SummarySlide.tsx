import Image from "next/image";
import type { ReactNode } from "react";
import { formatDay, formatNumber } from "@/lib/copy";
import type { Wrapped } from "@/lib/stats";
import { ACCENTS, RARITY, type Accent } from "@/lib/theme";
import { Pop } from "../Motion";
import { Slide } from "./Slide";

function Tile({
  label,
  dot,
  children,
  accent,
  delay,
  wide,
}: {
  label: string;
  /** Optional colour dot next to the label (e.g. language colour). */
  dot?: string;
  children: ReactNode;
  accent?: Accent;
  delay: number;
  wide?: boolean;
}) {
  return (
    <Pop
      delay={delay}
      className={`glass min-w-0 rounded-2xl px-4 py-3 [@media(max-height:700px)]:py-2 ${wide ? "col-span-2" : ""}`}
    >
      <p className="flex items-center gap-1.5 font-mono text-[0.7rem] tracking-widest text-paper/70 uppercase">
        {dot && <span className="size-2 rounded-full" style={{ background: dot }} />}
        {label}
      </p>
      <div
        className={`truncate font-display text-[clamp(1.2rem,6vw,1.6rem)] font-extrabold ${accent ? ACCENTS[accent].text : ""}`}
      >
        {children}
      </div>
    </Pop>
  );
}

export function SummarySlide({ w, footer }: { w: Wrapped; footer?: ReactNode }) {
  const rarity = RARITY[w.persona.rarity];
  const lang = w.languages[0];
  const repo = w.topRepos[0];

  return (
    <Slide accent="cyan" compact>
      <Pop className="glass flex items-center gap-3 rounded-2xl p-3">
        <Image
          src={w.profile.avatarUrl}
          alt=""
          width={56}
          height={56}
          className="size-14 rounded-xl object-cover"
        />
        <div className="min-w-0 flex-1">
          <p className="truncate font-display text-xl font-extrabold">@{w.profile.login}</p>
          <p className="font-mono text-xs text-paper/70">my {w.year} · GitHub Wrapped</p>
        </div>
      </Pop>

      <div className="grid grid-cols-2 gap-2.5">
        <Pop
          delay={0.05}
          className={`col-span-2 flex items-center gap-3 rounded-2xl px-4 py-3 text-ink [@media(max-height:700px)]:py-2 ${ACCENTS[rarity.accent].bg}`}
        >
          <span aria-hidden className="text-3xl">
            {w.persona.emoji}
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-mono text-[0.7rem] font-bold tracking-widest uppercase">
              {"★".repeat(rarity.stars)} {rarity.label} persona
            </span>
            <span className="block truncate font-display text-xl font-extrabold">
              {w.persona.name}
            </span>
          </span>
        </Pop>
        <Tile label="Contributions" accent="acid" delay={0.08}>
          {formatNumber(w.totals.total)}
        </Tile>
        <Tile label="Longest streak" accent="orange" delay={0.14}>
          {w.streaks.longest.length} {w.streaks.longest.length === 1 ? "day" : "days"}
        </Tile>
        <Tile label="Top language" dot={lang?.color} delay={0.2}>
          {lang?.name ?? "—"}
        </Tile>
        <Tile label="Stars" accent="pink" delay={0.26}>
          ★ {formatNumber(w.stars.total)}
        </Tile>
        <Tile label="Top repo" accent="purple" delay={0.32} wide>
          {repo ? repo.nameWithOwner.split("/")[1] : "—"}
        </Tile>
        <Tile label="Busiest day" delay={0.38}>
          {w.busiest.day ? formatDay(w.busiest.day.date) : "—"}
        </Tile>
        <Tile label="Active days" accent="cyan" delay={0.44}>
          {formatNumber(w.activeDays.active)}
        </Tile>
      </div>

      {footer && <Pop delay={0.6}>{footer}</Pop>}
    </Slide>
  );
}
