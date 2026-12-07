import { ErrorState } from "@/components/ErrorState";

export default function NotFound() {
  return (
    <ErrorState
      error={{ kind: "not_found", message: "We couldn't find that GitHub user. Typo, maybe?" }}
    />
  );
}
