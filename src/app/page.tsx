export default function Home() {
  return (
    <main className="grain relative flex flex-1 flex-col items-center justify-center gap-6 overflow-hidden px-6 py-24 text-center">
      <div
        aria-hidden
        className="absolute -top-32 -left-24 size-96 rounded-full bg-purple/40 blur-3xl"
      />
      <div
        aria-hidden
        className="absolute -right-24 -bottom-32 size-96 rounded-full bg-pink/30 blur-3xl"
      />
      <span className="relative -rotate-3 rounded-full bg-acid px-4 py-1 font-mono text-sm font-bold text-ink">
        coming soon
      </span>
      <h1 className="relative font-display text-6xl leading-none font-extrabold tracking-tight sm:text-8xl">
        GitHub
        <br />
        <span className="text-acid">Wrapped</span>
      </h1>
      <p className="relative max-w-sm text-lg text-muted">
        Your year in code. Mildly roasted. Fully shareable.
      </p>
    </main>
  );
}
