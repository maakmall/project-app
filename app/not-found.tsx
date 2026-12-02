import { StatusPage } from "@/components/status-page";
import { Button } from "@/components/ui/button";
import { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Page Not Found",
};

export default function NotFound() {
  return (
    <StatusPage
      code="404"
      title="Page not found"
      status="Not Found"
      description="The page you're looking for doesn't exist or has been moved. Let's get you back on track."
      actions={
        <>
          <Button className="rounded-full" asChild>
            <Link href="/">Back to home</Link>
          </Button>
          <Button variant="outline" className="rounded-full" asChild>
            <Link href="/contact">Contact me</Link>
          </Button>
        </>
      }
    />
  );
}
