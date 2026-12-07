import type { NextRequest } from "next/server";
import { clientIp, RATE_LIMITS } from "@/lib/rateLimit";
import { apiRateLimiter, ERROR_STATUS, getWrapped, type WrappedError } from "@/lib/wrapped";

export async function GET(request: NextRequest, ctx: RouteContext<"/api/wrapped/[username]">) {
  const { username } = await ctx.params;
  const ip = clientIp(request.headers);

  const limit = await apiRateLimiter.hit(RATE_LIMITS.api, ip);
  if (!limit.allowed) {
    return errorResponse({
      kind: "rate_limited",
      message: "Too many requests. Take a breath and try again.",
      retryAfterSeconds: limit.retryAfterSeconds,
    });
  }

  const result = await getWrapped(username, request.nextUrl.searchParams.get("year"), ip);
  if (!result.ok) return errorResponse(result.error);

  return Response.json(result.data, {
    headers: {
      "Cache-Control": "public, s-maxage=600, stale-while-revalidate=3600",
      "X-Cache": result.cached ? "HIT" : "MISS",
    },
  });
}

function errorResponse(error: WrappedError) {
  const headers: Record<string, string> = { "Cache-Control": "no-store" };
  if (error.retryAfterSeconds) headers["Retry-After"] = String(error.retryAfterSeconds);
  return Response.json({ error }, { status: ERROR_STATUS[error.kind], headers });
}
