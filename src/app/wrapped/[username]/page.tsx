import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { ErrorState } from "@/components/ErrorState";
import { StoryShell } from "@/components/StoryShell";
import { buildSlides } from "@/components/slides";
import { clientIp } from "@/lib/rateLimit";
import { ogImagePath, SHARE_SIZES } from "@/lib/share";
import { getWrapped } from "@/lib/wrapped";

function yearParam(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

export async function generateMetadata({
  params,
  searchParams,
}: PageProps<"/wrapped/[username]">): Promise<Metadata> {
  const { username } = await params;
  const year = yearParam((await searchParams).year) ?? String(new Date().getUTCFullYear());
  const title = `@${username}'s ${year} GitHub Wrapped`;
  const description = `${username}'s year in code: contributions, streaks, languages and their developer persona.`;
  const image = {
    url: ogImagePath(username, Number(year) || new Date().getUTCFullYear()),
    ...SHARE_SIZES.landscape,
    alt: `${title}: headline stats and persona card`,
  };
  return {
    title,
    description,
    openGraph: { title, description, type: "website", images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

export default async function WrappedPage({
  params,
  searchParams,
}: PageProps<"/wrapped/[username]">) {
  const { username } = await params;
  const year = yearParam((await searchParams).year);
  const result = await getWrapped(username, year ?? null, clientIp(await headers()));

  if (!result.ok) {
    if (result.error.kind === "not_found") notFound();
    return <ErrorState error={result.error} />;
  }

  return <StoryShell slides={buildSlides(result.data)} />;
}
