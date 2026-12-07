import { ImageResponse } from "next/og";
import type { NextRequest } from "next/server";
import { FallbackCardImage, ShareCardImage } from "@/components/og/ShareCardImage";
import { loadOgFonts, siteHost } from "@/lib/og/fonts";
import { clientIp, RATE_LIMITS } from "@/lib/rateLimit";
import { parseShareFormat, SHARE_SIZES, shareCardData } from "@/lib/share";
import { apiRateLimiter, ERROR_STATUS, getWrapped } from "@/lib/wrapped";

export async function GET(request: NextRequest, ctx: RouteContext<"/api/og/[username]">) {
  const { username } = await ctx.params;
  const params = request.nextUrl.searchParams;
  const format = parseShareFormat(params.get("format"));
  const size = SHARE_SIZES[format];
  const site = siteHost(request.nextUrl.origin);
  const ip = clientIp(request.headers);
  const fonts = await loadOgFonts();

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
