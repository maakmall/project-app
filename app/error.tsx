"use client";

import { StatusPage } from "@/components/status-page";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useEffect } from "react";

export default function Error({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  const digest =
    error instanceof Error && "digest" in error
      ? String((error as Error & { digest?: string }).digest ?? "")
      : "";

  return (
    <>
      <title>Something Went Wrong - Akmal Dev</title>
      <StatusPage
        code="500"
        title="Something went wrong"
        status="Internal Server Error"
        description="An unexpected error occurred on my side. Please try again, or come back in a moment."
        detail={digest ? `digest: ${digest}` : undefined}
        actions={
          <>
            <Button className="rounded-full" onClick={() => retry()}>
              Try again
            </Button>
            <Button variant="outline" className="rounded-full" asChild>
              <Link href="/">Back to home</Link>
            </Button>
          </>
        }
      />
    </>
  );
}
