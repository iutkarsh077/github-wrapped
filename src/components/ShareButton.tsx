"use client";

import { useEffect, useRef, useState } from "react";
import { ogImagePath, shareFileName, wrappedPath } from "@/lib/share";

type Status = { kind: "idle" } | { kind: "busy" } | { kind: "done" | "error"; message: string };

/**
 * Share / Download / Copy link for the summary slide.
 *
 * The story image is fetched as soon as the slide mounts: iOS Safari only allows
 * navigator.share() shortly after the tap, so we can't wait for a fetch inside the click.
 */
export function ShareButton({ login, year, text }: { login: string; year: number; text: string }) {
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const image = useRef<Promise<File | null> | null>(null);
  const fileName = shareFileName(login, year);

  useEffect(() => {
    const controller = new AbortController();
    image.current = fetch(ogImagePath(login, year, "story"), { signal: controller.signal })
      .then((res) => (res.ok ? res.blob() : null))
      .then((blob) => (blob ? new File([blob], fileName, { type: "image/png" }) : null))
      .catch(() => null);
    return () => controller.abort();
  }, [login, year, fileName]);

  function pageUrl() {
    return new URL(wrappedPath(login, year), window.location.origin).toString();
  }

  function flash(next: Status) {
    setStatus(next);
    window.setTimeout(() => setStatus({ kind: "idle" }), 2_500);
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(pageUrl());
      flash({ kind: "done", message: "Link copied. Go flex." });
    } catch {
      flash({ kind: "error", message: "Couldn't copy. Long-press the address bar instead." });
    }
  }

  async function share() {
    if (typeof navigator.share !== "function") return copyLink();
    setStatus({ kind: "busy" });
    const file = await image.current;
    const withFile: ShareData = { files: file ? [file] : [], text, url: pageUrl() };
    const data: ShareData =
      file && navigator.canShare?.(withFile)
        ? withFile
        : { title: document.title, text, url: pageUrl() };
    try {
      await navigator.share(data);
      setStatus({ kind: "idle" });
    } catch (err) {
      // The user closing the share sheet is not an error.
      if (err instanceof DOMException && err.name === "AbortError") setStatus({ kind: "idle" });
      else await copyLink();
    }
  }

  async function download() {
    setStatus({ kind: "busy" });
    const file = await image.current;
    if (!file) {
      flash({ kind: "error", message: "The image didn't load. Try again in a sec." });
      return;
    }
    const url = URL.createObjectURL(file);
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName;
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1_000);
    flash({ kind: "done", message: "Saved. Post it everywhere." });
  }

  const busy = status.kind === "busy";
  const message = status.kind === "done" || status.kind === "error" ? status.message : "";
  const focus =
    "transition active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-paper";
  const secondary = `glass flex shrink-0 flex-col items-center justify-center rounded-2xl px-3 font-mono text-[0.65rem] font-bold tracking-wider text-paper uppercase disabled:opacity-60 ${focus}`;

  return (
    <div className="relative flex gap-2">
      <button
        type="button"
        onClick={share}
        disabled={busy}
        className={`min-h-13 flex-1 rounded-2xl bg-acid px-4 font-display text-lg font-extrabold text-ink shadow-[0_8px_30px_-8px] shadow-acid/60 disabled:opacity-70 ${focus}`}
      >
        {busy ? "Wrapping…" : "Share ↗"}
      </button>
      <button
        type="button"
        onClick={download}
        disabled={busy}
        aria-label="Download share image"
        className={secondary}
      >
        <span aria-hidden className="text-base leading-none">
          ↓
        </span>
        Save
      </button>
      <button
        type="button"
        onClick={copyLink}
        disabled={busy}
        aria-label="Copy link"
        className={secondary}
      >
        <span aria-hidden className="text-base leading-none">
          🔗
        </span>
        Link
      </button>
      {/* Floating toast: takes no layout space, so the card never shifts. */}
      <p
        role="status"
        className={`pointer-events-none absolute inset-x-0 -top-11 mx-auto w-fit rounded-full bg-ink-3/95 px-4 py-2 font-mono text-xs shadow-lg ring-1 ring-white/10 transition-opacity ${message ? "opacity-100" : "opacity-0"} ${status.kind === "error" ? "text-pink" : "text-paper"}`}
      >
        {message}
      </p>
    </div>
  );
}
