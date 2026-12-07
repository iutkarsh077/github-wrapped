"use client";

import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from "react";

export interface StorySlide {
  id: string;
  /** Announced to screen readers. */
  label: string;
  durationMs?: number;
  content: ReactNode;
}

const DEFAULT_DURATION_MS = 6_000;
const HOLD_DELAY_MS = 180;
const SWIPE_PX = 50;

const slideVariants = {
  enter: (dir: number) => ({ x: dir * 80, opacity: 0, scale: 0.98 }),
  center: { x: 0, opacity: 1, scale: 1 },
  exit: (dir: number) => ({ x: dir * -80, opacity: 0, scale: 0.98 }),
};

/** Text fields keep every key; buttons and links keep only their activation keys. */
function ownsKey(target: EventTarget | null, key: string): boolean {
  if (!(target instanceof Element)) return false;
  if (target.closest("input, select, textarea, [contenteditable]")) return true;
  return (key === " " || key === "Enter") && target.closest("a, button") !== null;
}

/** Elements inside a slide that should not trigger navigation. */
function isInteractive(target: EventTarget | null): boolean {
  return (
    target instanceof Element && target.closest("a, button, input, select, [data-no-nav]") !== null
  );
}

export function StoryShell({
  slides,
  closeHref = "/",
}: {
  slides: StorySlide[];
  closeHref?: string;
}) {
  const router = useRouter();
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [userPaused, setUserPaused] = useState(false);
  const [holding, setHolding] = useState(false);
  const [hidden, setHidden] = useState(false);

  const elapsed = useRef(0);
  const fillRef = useRef<HTMLDivElement>(null);
  const pointer = useRef<{ x: number; y: number; timer: number; held: boolean } | null>(null);

  const lastIndex = slides.length - 1;
  const slide = slides[index] ?? slides[0]!;
  const duration = slide.durationMs ?? DEFAULT_DURATION_MS;
  const isLast = index === lastIndex;
  const paused = userPaused || holding || hidden;

  function goTo(next: number) {
    if (next < 0 || next > lastIndex || next === index) return;
    elapsed.current = 0;
    setDirection(next > index ? 1 : -1);
    setIndex(next);
  }

  // Progress + auto-advance. Writes to the DOM directly: no re-render per frame.
  useEffect(() => {
    const fill = fillRef.current;
    if (isLast) {
      if (fill) fill.style.transform = "scaleX(1)";
      return;
    }
    if (paused) return;
    let raf = 0;
    let prev = performance.now();
    const tick = (now: number) => {
      elapsed.current += now - prev;
      prev = now;
      const progress = Math.min(1, elapsed.current / duration);
      if (fill) fill.style.transform = `scaleX(${progress})`;
      if (progress >= 1) {
        goTo(index + 1);
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  });

  // Keyboard: arrows / space to navigate, P or K to pause, Escape to close.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || ownsKey(e.target, e.key)) return;
      if (["ArrowRight", "ArrowDown", "PageDown", " "].includes(e.key)) goTo(index + 1);
      else if (["ArrowLeft", "ArrowUp", "PageUp"].includes(e.key)) goTo(index - 1);
      else if (e.key === "Home") goTo(0);
      else if (e.key === "End") goTo(lastIndex);
      else if (e.key === "p" || e.key === "k") setUserPaused((p) => !p);
      else if (e.key === "Escape") router.push(closeHref);
      else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  // Pause while the tab is in the background.
  useEffect(() => {
    const onVisibility = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  function onPointerDown(e: PointerEvent<HTMLDivElement>) {
    if (e.button !== 0 || isInteractive(e.target)) return;
    const timer = window.setTimeout(() => {
      if (!pointer.current) return;
      pointer.current.held = true;
      setHolding(true);
    }, HOLD_DELAY_MS);
    pointer.current = { x: e.clientX, y: e.clientY, timer, held: false };
  }

  function onPointerUp(e: PointerEvent<HTMLDivElement>) {
    const p = pointer.current;
    pointer.current = null;
    if (!p) return;
    window.clearTimeout(p.timer);
    if (p.held) {
      setHolding(false);
      return;
    }
    const dx = e.clientX - p.x;
    const dy = e.clientY - p.y;
    if (Math.abs(dx) > SWIPE_PX && Math.abs(dx) > Math.abs(dy)) {
      goTo(index + (dx < 0 ? 1 : -1));
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    goTo(e.clientX - rect.left < rect.width / 3 ? index - 1 : index + 1);
  }

  function onPointerCancel() {
    if (pointer.current) window.clearTimeout(pointer.current.timer);
    pointer.current = null;
    setHolding(false);
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex h-dvh w-full items-center justify-center bg-ink sm:gap-6 sm:p-4">
        <NavButton label="Previous slide" disabled={index === 0} onClick={() => goTo(index - 1)}>
          ←
        </NavButton>

        <div
          role="region"
          aria-roledescription="carousel"
          aria-label="Your GitHub Wrapped story"
          aria-describedby="story-help"
          className="relative h-full w-full overflow-hidden bg-ink [-webkit-touch-callout:none] select-none sm:aspect-[9/16] sm:h-full sm:max-h-[900px] sm:w-auto sm:rounded-[var(--radius-card)] sm:shadow-2xl sm:ring-1 sm:ring-white/10"
        >
          {/* Progress bar */}
          <div className="absolute inset-x-0 top-0 z-20 flex gap-1 px-3 pt-3" aria-hidden>
            {slides.map((s, i) => {
              const state = i < index ? "done" : i === index ? "active" : "todo";
              return (
                <div key={s.id} className="h-1 flex-1 overflow-hidden rounded-full bg-white/25">
                  <div
                    key={state}
                    ref={state === "active" ? fillRef : undefined}
                    className={`h-full origin-left bg-white ${state === "done" ? "[transform:scaleX(1)]" : "[transform:scaleX(0)]"}`}
                  />
                </div>
              );
            })}
          </div>

          {/* Top controls */}
          <div className="absolute inset-x-0 top-5 z-20 flex justify-end gap-2 px-3">
            <button
              type="button"
              onClick={() => setUserPaused((p) => !p)}
              aria-pressed={userPaused}
              aria-label={userPaused ? "Play story" : "Pause story"}
              className="grid size-10 place-items-center rounded-full bg-black/30 text-lg text-paper backdrop-blur transition active:scale-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-paper"
            >
              {userPaused ? "▶" : "❚❚"}
            </button>
            <Link
              href={closeHref}
              aria-label="Close story"
              className="grid size-10 place-items-center rounded-full bg-black/30 text-xl text-paper backdrop-blur transition active:scale-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-paper"
            >
              ✕
            </Link>
          </div>

          {/* Slides + gesture surface */}
          <div
            className="absolute inset-0 touch-none"
            onPointerDown={onPointerDown}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerCancel}
            onPointerLeave={onPointerCancel}
            onContextMenu={(e) => e.preventDefault()}
          >
            <AnimatePresence initial={false} custom={direction}>
              <motion.section
                key={slide.id}
                custom={direction}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ type: "spring", stiffness: 380, damping: 38 }}
                aria-roledescription="slide"
                aria-label={`${index + 1} of ${slides.length}: ${slide.label}`}
                className="absolute inset-0"
              >
                {slide.content}
              </motion.section>
            </AnimatePresence>
          </div>

          {holding && (
            <div className="pointer-events-none absolute inset-x-0 bottom-6 z-20 text-center font-mono text-xs tracking-widest text-paper/70 uppercase">
              paused
            </div>
          )}
          <p id="story-help" className="sr-only">
            Use the arrow keys or tap the sides to move between slides. Press P to pause and Escape
            to close.
          </p>
          <p className="sr-only" aria-live="polite">
            {`Slide ${index + 1} of ${slides.length}: ${slide.label}${userPaused ? " (paused)" : ""}`}
          </p>
        </div>

        <NavButton label="Next slide" disabled={isLast} onClick={() => goTo(index + 1)}>
          →
        </NavButton>
      </div>
    </MotionConfig>
  );
}

function NavButton({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string;
  disabled: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="hidden size-12 shrink-0 place-items-center rounded-full bg-ink-3 text-xl text-paper transition hover:bg-ink-2 active:scale-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-paper disabled:opacity-30 sm:grid"
    >
      {children}
    </button>
  );
}
