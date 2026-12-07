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
}: {
  children: ReactNode;
  delay?: number;
  rotate?: number;
  className?: string;
}) {
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 28, scale: 0.94, rotate }}
      animate={{ opacity: 1, y: 0, scale: 1, rotate }}
      transition={{ ...SPRING, delay }}
    >
      {children}
    </motion.div>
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
