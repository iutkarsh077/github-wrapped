"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

const USERNAME = /^[a-zA-Z0-9-]{1,39}$/;

export function UsernameForm({ currentYear }: { currentYear: number }) {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [year, setYear] = useState(currentYear);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  // Only the current and previous year: older years are still reachable via ?year=.
  const years = [currentYear, currentYear - 1];

  function onSubmit(e: FormEvent) {
    e.preventDefault();
    const name = username.trim().replace(/^@/, "");
    if (!USERNAME.test(name)) {
      setError("Letters, numbers and hyphens only (max 39).");
      return;
    }
    setError(null);
    setPending(true);
    const query = year === currentYear ? "" : `?year=${year}`;
    router.push(`/wrapped/${encodeURIComponent(name)}${query}`);
  }

  return (
    <form onSubmit={onSubmit} className="relative flex w-full max-w-md flex-col gap-3" noValidate>
      <label htmlFor="username" className="sr-only">
        GitHub username
      </label>
      <div className="glass flex items-center rounded-2xl pl-4 focus-within:ring-2 focus-within:ring-acid">
        <span aria-hidden className="font-mono text-lg text-muted">
          @
        </span>
        <input
          id="username"
          name="username"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          placeholder="your-github-username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "username-error" : undefined}
          className="h-14 min-w-0 flex-1 bg-transparent px-2 font-mono text-lg text-paper placeholder:text-muted/70 focus:outline-none"
        />
        <label htmlFor="year" className="sr-only">
          Year
        </label>
        <select
          id="year"
          value={year}
          onChange={(e) => setYear(Number(e.target.value))}
          className="mr-2 h-10 rounded-xl bg-ink-3 px-2 font-mono text-paper focus:outline-none focus-visible:ring-2 focus-visible:ring-acid"
        >
          {years.map((y) => (
            <option key={y} value={y}>
              {y}
            </option>
          ))}
        </select>
      </div>
      {error && (
        <p id="username-error" role="alert" className="text-left text-sm text-pink">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="h-14 rounded-2xl bg-acid font-display text-xl font-extrabold text-ink transition hover:brightness-110 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-paper disabled:opacity-70"
      >
        {pending ? "Unwrapping…" : "Unwrap my year →"}
      </button>
    </form>
  );
}
