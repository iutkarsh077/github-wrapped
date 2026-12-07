import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import type { NextRequest } from "next/server";
import { FallbackCardImage, ShareCardImage } from "@/components/og/ShareCardImage";
import { clientIp, RATE_LIMITS } from "@/lib/rateLimit";
import { parseShareFormat, SHARE_SIZES, shareCardData } from "@/lib/share";
import { apiRateLimiter, ERROR_STATUS, getWrapped } from "@/lib/wrapped";

type Font = NonNullable<ConstructorParameters<typeof ImageResponse>[1]>["fonts"];

const FONT_DIR = join(process.cwd(), "assets", "fonts");

let fontsPromise: Promise<Font> | null = null;

/** Static TTFs (Satori can't read woff2 or variable fonts). Loaded once per instance. */
function loadFonts(): Promise<Font> {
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

function siteLabel(request: NextRequest): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL;
  try {
    return new URL(configured || request.nextUrl.origin).host;
  } catch {
    return request.nextUrl.host;
  }
}

export async function GET(request: NextRequest, ctx: RouteContext<"/api/og/[username]">) {
  const { username } = await ctx.params;
  const params = request.nextUrl.searchParams;
  const format = parseShareFormat(params.get("format"));
  const size = SHARE_SIZES[format];
  const site = siteLabel(request);
  const ip = clientIp(request.headers);
  const fonts = await loadFonts();

  const limit = await apiRateLimiter.hit(RATE_LIMITS.api, ip);
  const result = limit.allowed ? await getWrapped(username, params.get("year"), ip) : null;

  if (!result?.ok) {
    const status = result ? ERROR_STATUS[result.error.kind] : 429;
    return new ImageResponse(<FallbackCardImage format={format} site={site} />, {
      ...size,
      fonts,
      status,
      headers: { "Cache-Control": "no-store" },
    });
  }

  return new ImageResponse(
    <ShareCardImage card={shareCardData(result.data)} format={format} site={site} />,
    {
      ...size,
      fonts,
      headers: {
        "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
        "X-Cache": result.cached ? "HIT" : "MISS",
      },
    },
  );
}
