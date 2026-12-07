import { readFile } from "node:fs/promises";
import { join } from "node:path";
import type { ImageResponse } from "next/og";

export type OgFonts = NonNullable<ConstructorParameters<typeof ImageResponse>[1]>["fonts"];

const FONT_DIR = join(process.cwd(), "assets", "fonts");

let fontsPromise: Promise<OgFonts> | null = null;

/** Static TTFs for Satori (it can't read woff2 or variable fonts). Loaded once per instance. */
export function loadOgFonts(): Promise<OgFonts> {
  fontsPromise ??= Promise.all([
    readFile(join(FONT_DIR, "BricolageGrotesque-ExtraBold.ttf")),
    readFile(join(FONT_DIR, "GeistMono-Bold.ttf")),
    readFile(join(FONT_DIR, "Geist-Medium.ttf")),
  ]).then(([display, mono, sans]) => [
    { name: "Bricolage Grotesque", data: display, weight: 800, style: "normal" },
    { name: "Geist Mono", data: mono, weight: 700, style: "normal" },
    { name: "Geist", data: sans, weight: 500, style: "normal" },
  ]);
  fontsPromise.catch(() => {
    fontsPromise = null;
  });
  return fontsPromise;
}

/** Host shown on share images, e.g. "github-wrapped.vercel.app". */
export function siteHost(fallbackOrigin: string): string {
  try {
    return new URL(process.env.NEXT_PUBLIC_SITE_URL || fallbackOrigin).host;
  } catch {
    return fallbackOrigin;
  }
}
