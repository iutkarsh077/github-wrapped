import type { Wrapped } from "@/lib/stats";
import type { StorySlide } from "../StoryShell";
import { BusiestSlide } from "./BusiestSlide";
import { IntroSlide } from "./IntroSlide";
import { TotalSlide } from "./TotalSlide";

export function buildSlides(w: Wrapped): StorySlide[] {
  return [
    { id: "intro", label: `Your ${w.year} in code`, content: <IntroSlide w={w} /> },
    { id: "total", label: "Total contributions", content: <TotalSlide w={w} /> },
    {
      id: "busiest",
      label: "Busiest day and month",
      durationMs: 7_000,
      content: <BusiestSlide w={w} />,
    },
  ];
}
