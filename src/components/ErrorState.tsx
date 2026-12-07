import Link from "next/link";
import type { WrappedError } from "@/lib/wrapped";

const TITLES: Record<WrappedError["kind"], { emoji: string; title: string }> = {
  invalid_username: { emoji: "🤔", title: "Hmm, that's not a username" },
  invalid_year: { emoji: "📅", title: "That year doesn't work" },
  not_found: { emoji: "👻", title: "User not found" },
  rate_limited: { emoji: "🐢", title: "Slow down, speedrunner" },
  upstream: { emoji: "🛰️", title: "GitHub isn't answering" },
  config: { emoji: "🔧", title: "Something's misconfigured" },
};

export function ErrorState({ error }: { error: WrappedError }) {
  const { emoji, title } = TITLES[error.kind];
  return (
    <main className="grain relative flex min-h-dvh flex-col items-center justify-center gap-5 overflow-hidden px-6 text-center">
      <div
        aria-hidden
        className="absolute -top-24 -right-24 size-80 rounded-full bg-pink/25 blur-3xl"
      />
      <p aria-hidden className="relative text-6xl">
        {emoji}
      </p>
      <h1 className="relative font-display text-4xl font-extrabold tracking-tight">{title}</h1>
      <p className="relative max-w-sm text-lg text-paper/80">{error.message}</p>
      {error.retryAfterSeconds ? (
        <p className="relative font-mono text-sm text-muted">
          Try again in about {Math.ceil(error.retryAfterSeconds / 60)} min.
        </p>
      ) : null}
      <Link
        href="/"
        className="relative mt-2 rounded-full bg-acid px-6 py-3 font-bold text-ink transition active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-paper"
      >
        Try another username
      </Link>
    </main>
  );
}
