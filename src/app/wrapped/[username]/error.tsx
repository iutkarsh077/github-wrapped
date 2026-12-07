"use client";

import Link from "next/link";
import { useEffect } from "react";
import { ErrorScreen, primaryButton, secondaryButton } from "@/components/ErrorState";

/** Unexpected failures while building or rendering a story. */
export default function WrappedError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <ErrorScreen
      emoji="🫠"
      title="Your year broke our code"
      message="Something went wrong while wrapping this one. It's us, not you."
    >
      <button type="button" onClick={() => retry()} className={primaryButton}>
        Try again
      </button>
      <Link href="/" className={secondaryButton}>
        Start over
      </Link>
    </ErrorScreen>
  );
}
