import { ImageResponse } from "next/og";
import { FallbackCardImage } from "@/components/og/ShareCardImage";
import { loadOgFonts, siteHost } from "@/lib/og/fonts";
import { SHARE_SIZES } from "@/lib/share";

export const alt = "GitHub Wrapped: your year in code";
export const size = SHARE_SIZES.landscape;
export const contentType = "image/png";

export default async function Image() {
  return new ImageResponse(
    <FallbackCardImage format="landscape" site={siteHost("http://localhost:3000")} />,
    { ...size, fonts: await loadOgFonts() },
  );
}
