export default function Loading() {
  return (
    <main className="grain relative flex h-dvh flex-col items-center justify-center gap-6 overflow-hidden px-6 text-center">
      <div
        aria-hidden
        className="absolute -top-24 -left-24 size-80 animate-pulse rounded-full bg-purple/30 blur-3xl"
      />
      <div
        aria-hidden
        className="absolute -right-24 -bottom-24 size-80 animate-pulse rounded-full bg-acid/20 blur-3xl"
      />
      <div aria-hidden className="flex gap-2">
        {[0, 1, 2, 3, 4].map((i) => (
          <span
            key={i}
            className="size-4 animate-bounce rounded-md bg-acid"
            style={{ animationDelay: `${i * 120}ms`, opacity: 0.4 + i * 0.15 }}
          />
        ))}
      </div>
      <p role="status" className="relative font-display text-3xl font-bold">
        Crunching your year…
      </p>
      <p className="relative font-mono text-sm text-muted">counting commits, judging gently</p>
    </main>
  );
}
