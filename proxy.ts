import { NextResponse, type NextRequest } from "next/server";

// Optimistic check only: no cookie -> straight to /login without rendering the page.
// The real check (session lookup in Neon) happens in requireUser() on every dashboard page.
export function proxy(request: NextRequest) {
  if (request.cookies.has("session")) return NextResponse.next();

  const url = new URL("/login", request.url);
  url.searchParams.set("next", request.nextUrl.pathname + request.nextUrl.search);
  return NextResponse.redirect(url);
}

// Add every new dashboard route here as it is built.
export const config = {
  matcher: ["/dashboard/:path*", "/cover-letter/:path*"],
};
