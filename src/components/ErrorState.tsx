import Link from "next/link";
import type { ReactNode } from "react";
import type { WrappedError } from "@/lib/wrapped";

const TITLES: Record<WrappedError["kind"], { emoji: string; title: string }> = {
  invalid_username: { emoji: "🤔", title: "Hmm, that's not a username" },
  invalid_year: { emoji: "📅", title: "That year doesn't work" },
  not_found: { emoji: "👻", title: "User not found" },
  rate_limited: { emoji: "🐢", title: "Slow down, speedrunner" },
  upstream: { emoji: "🛰️", title: "GitHub isn't answering" },
  config: { emoji: "🔧", title: "Something's misconfigured" },
};

export const primaryButton =
  "rounded-full bg-acid px-6 py-3 font-bold text-ink transition active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-paper";
export const secondaryButton =
  "glass rounded-full px-6 py-3 font-bold text-paper transition active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-paper";

/** Full-screen message with an emoji, a title and actions. Used by every error and 404 page. */
export function ErrorScreen({
  emoji,
  title,
  message,
  hint,
  children,
}: {
  emoji: string;
  title: string;
  message: string;
  hint?: string | undefined;
  /** Actions. Defaults to a link home. */
  children?: ReactNode;
}) {
  return (
    <main className="grain relative flex min-h-dvh flex-col items-center justify-center gap-5 overflow-hidden px-6 text-center">
      <div
        aria-hidden
        className="absolute -top-24 -right-24 size-80 rounded-full bg-pink/25 blur-3xl"
      />
      <p aria-hidden className="relative text-6xl">
        {emoji}
      </p>
      <h1 className="relative font-display text-4xl font-extrabold tracking-tight text-balance">
        {title}
      </h1>
      <p className="relative max-w-sm text-lg text-pretty text-paper/80">{message}</p>
      {hint ? <p className="relative font-mono text-sm text-muted">{hint}</p> : null}
      <div className="relative mt-2 flex flex-wrap justify-center gap-3">
        {children ?? (
          <Link href="/" className={primaryButton}>
            Try another username
          </Link>
        )}
      </div>
    </main>
  );
}

export function ErrorState({ error }: { error: WrappedError }) {
  const { emoji, title } = TITLES[error.kind];
  const hint = error.retryAfterSeconds
    ? `Try again in about ${Math.ceil(error.retryAfterSeconds / 60)} min.`
    : undefined;
  return <ErrorScreen emoji={emoji} title={title} message={error.message} hint={hint} />;
}
