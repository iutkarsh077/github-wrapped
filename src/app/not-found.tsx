import type { Metadata } from "next";
import { ErrorScreen } from "@/components/ErrorState";

export const metadata: Metadata = { title: "Page not found · GitHub Wrapped" };

export default function NotFound() {
  return (
    <ErrorScreen
      emoji="🧭"
      title="This page took a wrong turn"
      message="Nothing lives at this URL. Your year in code is one username away though."
    />
  );
}
