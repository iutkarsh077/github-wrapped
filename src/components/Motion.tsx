"use client";

import { animate, motion, useReducedMotion } from "framer-motion";
import { useEffect, useRef, type ReactNode } from "react";

const SPRING = { type: "spring", stiffness: 420, damping: 28 } as const;

/** Pops content in with a spring. Transform is skipped for reduced motion (MotionConfig). */
export function Pop({
  children,
  delay = 0,
  rotate = 0,
  className,
  as = "div",
}: {
  children: ReactNode;
  delay?: number;
  rotate?: number;
  className?: string;
  /** Render as a list item so lists keep valid ol > li structure. */
  as?: "div" | "li";
}) {
  const Tag = as === "li" ? motion.li : motion.div;
  return (
    <Tag
      className={className}
      initial={{ opacity: 0, y: 28, scale: 0.94, rotate }}
      animate={{ opacity: 1, y: 0, scale: 1, rotate }}
      transition={{ ...SPRING, delay }}
    >
      {children}
    </Tag>
  );
}

/** Counts from 0 to `value`. Screen readers get the final value straight away. */
export function CountUp({
  value,
  duration = 1.4,
  delay = 0.2,
  className,
}: {
  value: number;
  duration?: number;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduced = useReducedMotion();
  const format = (n: number) => new Intl.NumberFormat("en-US").format(Math.round(n));

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (reduced || value === 0) {
      el.textContent = format(value);
      return;
    }
    const controls = animate(0, value, {
      duration,
      delay,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => {
        el.textContent = format(v);
      },
    });
    return () => controls.stop();
  }, [value, duration, delay, reduced]);

  return (
    <span className={className}>
      <span ref={ref} aria-hidden className="tabular-nums">
        0
      </span>
      <span className="sr-only">{format(value)}</span>
    </span>
  );
}

/** A bar that grows from the bottom. */
export function GrowBar({
  height,
  delay = 0,
  className,
}: {
  height: number;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      className={className}
      style={{ height: `${Math.max(height, 0.04) * 100}%`, originY: 1 }}
      initial={{ scaleY: 0 }}
      animate={{ scaleY: 1 }}
      transition={{ ...SPRING, delay }}
    />
  );
}

const CONFETTI_COLORS = ["#c6ff3d", "#ff4fb0", "#a98bff", "#3de8ff", "#ff9a3d", "#f5f5fa"];

/** Deterministic 0..1 noise so server and client render the same pieces. */
function noise(i: number, salt: number): number {
  const x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

/** A one-shot confetti burst. Renders nothing for reduced motion. */
export function Confetti({ count = 40, delay = 0.25 }: { count?: number; delay?: number }) {
  const reduced = useReducedMotion();
  if (reduced) return null;
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
      {Array.from({ length: count }, (_, i) => {
        const angle = noise(i, 1) * Math.PI * 2;
        const distance = 90 + noise(i, 2) * 170;
        const dx = Math.cos(angle) * distance;
        const dy = Math.sin(angle) * distance - 80;
        const size = 6 + noise(i, 3) * 8;
        const round = noise(i, 4) > 0.6;
        return (
          <motion.span
            key={i}
            className="absolute top-[38%] left-1/2 block"
            style={{
              width: size,
              height: round ? size : size * 0.45,
              borderRadius: round ? 999 : 2,
              background: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
            }}
            initial={{ x: 0, y: 0, opacity: 0, scale: 0.4, rotate: 0 }}
            animate={{
              x: [0, dx, dx * 1.1],
              y: [0, dy, dy + 320],
              opacity: [1, 1, 0],
              scale: 1,
              rotate: noise(i, 5) * 720 - 360,
            }}
            transition={{
              duration: 1.8 + noise(i, 6) * 0.8,
              delay: delay + noise(i, 7) * 0.15,
              times: [0, 0.35, 1],
              ease: "easeOut",
            }}
          />
        );
      })}
    </div>
  );
}

/** Gentle idle wobble, e.g. for a trading card. */
export function Wobble({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <motion.div
      className={className}
      animate={{ rotate: [-1.5, 1.5, -1.5], y: [0, -6, 0] }}
      transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
    >
      {children}
    </motion.div>
  );
}

/** Card flip-in reveal. */
export function FlipIn({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      className={className}
      style={{ transformPerspective: 1000 }}
      initial={{ rotateY: 100, opacity: 0, scale: 0.85 }}
      animate={{ rotateY: 0, opacity: 1, scale: 1 }}
      transition={{ type: "spring", stiffness: 160, damping: 18, delay }}
    >
      {children}
    </motion.div>
  );
}
