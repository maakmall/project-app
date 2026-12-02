import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { validateSession } from "./session";

/** The current user or null, memoised for the request. */
export const getCurrentUser = cache(validateSession);

/**
 * Call this in every dashboard page and every Server Action that needs a logged-in user.
 * Layout checks alone are not enough: layouts don't re-render on client navigation.
 */
export async function requireUser() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}
