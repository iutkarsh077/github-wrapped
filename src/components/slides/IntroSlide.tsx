import Image from "next/image";
import { displayName, introLine } from "@/lib/copy";
import type { Wrapped } from "@/lib/stats";
import { ACCENTS } from "@/lib/theme";
import { Pop } from "../Motion";
import { Slide, Sticker } from "./Slide";

const ACCENT = "purple";

export function IntroSlide({ w }: { w: Wrapped }) {
  return (
    <Slide accent={ACCENT}>
      <Pop className="relative mb-3 w-fit">
        <Image
          src={w.profile.avatarUrl}
          alt=""
          width={128}
          height={128}
          priority
          className="size-28 rounded-[2rem] object-cover ring-4 ring-purple/70 sm:size-32"
        />
        <div className="absolute -right-6 -bottom-3 rotate-6">
          <Sticker accent="acid">@{w.profile.login}</Sticker>
        </div>
      </Pop>

      <Pop delay={0.1}>
        <p className="text-2xl font-medium text-paper/90">Hey {displayName(w)} 👋</p>
      </Pop>

      <Pop delay={0.2}>
        <h1 className="font-display text-[clamp(3.25rem,15vw,5.5rem)] leading-[0.9] font-extrabold tracking-tight">
          Your <span className={ACCENTS[ACCENT].text}>{w.year}</span>
          <br />
          in code.
        </h1>
      </Pop>

      <Pop delay={0.35}>
        <p className="max-w-xs text-lg text-paper/80">{introLine(w)}</p>
      </Pop>

      <Pop delay={0.6} rotate={-3} className="mt-4 w-fit">
        <Sticker accent={ACCENT}>tap to start →</Sticker>
      </Pop>
    </Slide>
  );
}
