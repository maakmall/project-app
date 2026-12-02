"use client";

import { StatusPage } from "@/components/status-page";
import { Button } from "@/components/ui/button";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import { useEffect } from "react";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export default function GlobalError({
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
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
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
      </body>
    </html>
  );
}
