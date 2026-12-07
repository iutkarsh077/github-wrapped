import { formatNumber, plural, topRepoLine } from "@/lib/copy";
import type { Wrapped } from "@/lib/stats";
import { ACCENTS } from "@/lib/theme";
import { Pop } from "../Motion";
import { Kicker, Slide, Sticker } from "./Slide";

const ACCENT = "purple";

/** Allow line breaks after . - _ so long names wrap at natural points. */
function breakable(name: string) {
  return name
    .split(/(?<=[._-])/)
    .flatMap((part, i) => (i === 0 ? [part] : [<wbr key={i} />, part]));
}

export function TopRepoSlide({ w }: { w: Wrapped }) {
  const [top, ...rest] = w.topRepos;

  if (!top) {
    return (
      <Slide accent={ACCENT}>
        <Pop>
          <Kicker>Your top repo</Kicker>
        </Pop>
        <Pop delay={0.1}>
          <p className="font-display text-5xl leading-tight font-extrabold">Gone fishing 🎣</p>
        </Pop>
        <Pop delay={0.25}>
          <p className="max-w-xs text-xl text-paper/90">
            No public commits this year. Your repos are on vacation.
          </p>
        </Pop>
      </Slide>
    );
  }

  const [owner, name] = top.nameWithOwner.split("/");
  return (
    <Slide accent={ACCENT}>
      <Pop>
        <Kicker>Your top repo</Kicker>
      </Pop>

      <Pop delay={0.1}>
        <p className="font-mono text-lg text-paper/80">{owner}/</p>
        <p
          className={`font-display text-[clamp(2.25rem,11vw,4rem)] leading-[0.95] font-extrabold tracking-tight [overflow-wrap:break-word] ${ACCENTS[ACCENT].text}`}
        >
          {breakable(name ?? top.nameWithOwner)}
        </p>
      </Pop>

      <div className="flex flex-wrap gap-3">
        <Pop delay={0.3} rotate={-2}>
          <Sticker accent="acid">{plural(top.commits, "commit")}</Sticker>
        </Pop>
        {top.stars > 0 && (
          <Pop delay={0.4} rotate={2}>
            <Sticker accent="orange">★ {formatNumber(top.stars)}</Sticker>
          </Pop>
        )}
        {top.language && (
          <Pop delay={0.5} rotate={-1}>
            <span className="glass inline-flex items-center gap-2 rounded-full px-4 py-1.5 font-mono text-sm">
              <span className="size-2.5 rounded-full" style={{ background: top.language.color }} />
              {top.language.name}
            </span>
          </Pop>
        )}
      </div>

      <Pop delay={0.6}>
        <p className="max-w-xs text-xl text-paper/90">
          {topRepoLine(top.commits, w.totals.commits)}
        </p>
      </Pop>

      {rest.length > 0 && (
        <Pop delay={0.8} className="glass rounded-3xl px-5 py-4">
          <p className="mb-2 font-mono text-xs tracking-widest text-paper/70 uppercase">
            Runners-up
          </p>
          <ol className="flex flex-col gap-1.5">
            {rest.slice(0, 2).map((r, i) => (
              <li key={r.nameWithOwner} className="flex items-baseline justify-between gap-3">
                <span className="truncate">
                  <span className="font-mono text-paper/70">{i + 2}. </span>
                  {r.nameWithOwner}
                </span>
                <span className="shrink-0 font-mono text-sm text-paper/70">
                  {formatNumber(r.commits)}
                </span>
              </li>
            ))}
          </ol>
        </Pop>
      )}
    </Slide>
  );
}
