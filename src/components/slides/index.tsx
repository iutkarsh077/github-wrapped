import type { Wrapped } from "@/lib/stats";
import { shareCardData, shareText } from "@/lib/share";
import { ShareButton } from "../ShareButton";
import type { StorySlide } from "../StoryShell";
import { BusiestSlide } from "./BusiestSlide";
import { IntroSlide } from "./IntroSlide";
import { LanguagesSlide } from "./LanguagesSlide";
import { PersonaSlide } from "./PersonaSlide";
import { PrsSlide } from "./PrsSlide";
import { StarsSlide } from "./StarsSlide";
import { StreakSlide } from "./StreakSlide";
import { SummarySlide } from "./SummarySlide";
import { TopRepoSlide } from "./TopRepoSlide";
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
    { id: "streak", label: "Longest streak", content: <StreakSlide w={w} /> },
    {
      id: "languages",
      label: "Top languages",
      durationMs: 7_000,
      content: <LanguagesSlide w={w} />,
    },
    { id: "repo", label: "Top repo", content: <TopRepoSlide w={w} /> },
    { id: "prs", label: "Pull requests and reviews", content: <PrsSlide w={w} /> },
    { id: "stars", label: "Stars earned", content: <StarsSlide w={w} /> },
    {
      id: "persona",
      label: `Your persona: ${w.persona.name}`,
      durationMs: 9_000,
      content: <PersonaSlide w={w} />,
    },
    {
      id: "summary",
      label: "Your year, summarised",
      content: (
        <SummarySlide
          w={w}
          footer={
            <ShareButton login={w.profile.login} year={w.year} text={shareText(shareCardData(w))} />
          }
        />
      ),
    },
  ];
}
