import type { Rarity } from "./stats";

/**
 * One accent per slide. Class names are spelled out so Tailwind can see them.
 * All accents pass WCAG AA on the ink background and with ink text on top.
 */
export const ACCENTS = {
  acid: { hex: "#c6ff3d", partner: "#3de8ff", text: "text-acid", bg: "bg-acid" },
  pink: { hex: "#ff4fb0", partner: "#a98bff", text: "text-pink", bg: "bg-pink" },
  purple: { hex: "#a98bff", partner: "#ff4fb0", text: "text-purple", bg: "bg-purple" },
  cyan: { hex: "#3de8ff", partner: "#c6ff3d", text: "text-cyan", bg: "bg-cyan" },
  orange: { hex: "#ff9a3d", partner: "#ff4fb0", text: "text-orange", bg: "bg-orange" },
} as const;

export type Accent = keyof typeof ACCENTS;

/** Mesh gradient for a slide background. */
export function meshBackground(accent: Accent): string {
  const { hex, partner } = ACCENTS[accent];
  return [
    `radial-gradient(ellipse 80% 55% at 10% 0%, ${hex}38, transparent 60%)`,
    `radial-gradient(ellipse 70% 50% at 100% 100%, ${partner}30, transparent 60%)`,
    `radial-gradient(ellipse 50% 40% at 85% 25%, ${hex}14, transparent 70%)`,
  ].join(", ");
}

export const RARITY: Record<Rarity, { label: string; accent: Accent; stars: number }> = {
  common: { label: "Common", accent: "pink", stars: 1 },
  uncommon: { label: "Uncommon", accent: "acid", stars: 2 },
  rare: { label: "Rare", accent: "cyan", stars: 3 },
  epic: { label: "Epic", accent: "purple", stars: 4 },
  legendary: { label: "Legendary", accent: "orange", stars: 5 },
};
