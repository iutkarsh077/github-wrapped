import { prsLine } from "@/lib/copy";
import type { Wrapped } from "@/lib/stats";
import { ACCENTS, type Accent } from "@/lib/theme";
import { CountUp, Pop } from "../Motion";
import { Kicker, Slide } from "./Slide";

const ACCENT = "acid";

function Stat({
  label,
  value,
  accent,
  delay,
  rotate,
  wide,
}: {
  label: string;
  value: number;
  accent: Accent;
  delay: number;
  rotate: number;
  wide?: boolean;
}) {
  return (
    <Pop
      delay={delay}
      rotate={rotate}
      className={`glass rounded-3xl px-5 py-4 ${wide ? "col-span-2" : ""}`}
    >
      <CountUp
        value={value}
        duration={1}
        delay={delay + 0.1}
        className={`block font-mono text-5xl font-bold tracking-tight ${ACCENTS[accent].text}`}
      />
      <p className="mt-1 text-paper/80">{label}</p>
    </Pop>
  );
}

export function PrsSlide({ w }: { w: Wrapped }) {
  const { prs, reviews, issues } = w.totals;
  return (
    <Slide accent={ACCENT}>
      <Pop>
        <Kicker>Collab mode</Kicker>
      </Pop>
      <Pop delay={0.05}>
        <h2 className="font-display text-4xl leading-tight font-extrabold">
          PRs, reviews & issues
        </h2>
      </Pop>

      <div className="grid grid-cols-2 gap-3">
        <Stat
          label={prs === 1 ? "pull request" : "pull requests"}
          value={prs}
          accent="acid"
          delay={0.15}
          rotate={-1.5}
          wide
        />
        <Stat
          label={reviews === 1 ? "review" : "reviews"}
          value={reviews}
          accent="cyan"
          delay={0.3}
          rotate={1.5}
        />
        <Stat
          label={issues === 1 ? "issue" : "issues"}
          value={issues}
          accent="pink"
          delay={0.42}
          rotate={-1}
        />
      </div>

      <Pop delay={0.65}>
        <p className="max-w-xs text-xl text-paper/90">{prsLine(prs, reviews, issues)}</p>
      </Pop>
    </Slide>
  );
}
