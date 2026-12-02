import "server-only";

/**
 * Public pages are static (ISR). If the database can't be reached while building
 * (e.g. a local build without DATABASE_URL), render an empty list instead of failing
 * the build; at runtime the error is thrown so the last good page keeps being served.
 */
export async function loadPublic<T>(load: () => Promise<T>, fallback: T): Promise<T> {
  try {
    return await load();
  } catch (err) {
    if (process.env.NEXT_PHASE === "phase-production-build") {
      console.error("Public data unavailable at build time", err);
      return fallback;
    }
    throw err;
  }
}
