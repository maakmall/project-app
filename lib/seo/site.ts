import type { Metadata } from "next";

/** Public origin of the portfolio. The apex domain redirects here. */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.maakmall.my.id").replace(/\/$/, "");

export const SITE_NAME = "Akmal Dev";
export const PERSON_NAME = "Muhammad Akmal";
export const JOB_TITLE = "Full Stack & Back End Web Developer";

export const SITE_DESCRIPTION =
  "Muhammad Akmal, a back end and full stack web developer from Indonesia (PHP, Node.js, MySQL). See my projects and hire me.";

export const SITE_KEYWORDS = [
  "Muhammad Akmal",
  "Akmal Dev",
  "maakmall",
  "web developer",
  "web developer Indonesia",
  "back end developer",
  "full stack developer",
  "PHP developer",
  "Node.js developer",
  "freelance web developer",
  "hire web developer",
  "portfolio",
];

/** Stable ids so the JSON-LD blocks on each page point at the same entities. */
export const PERSON_ID = `${SITE_URL}/#person`;
export const WEBSITE_ID = `${SITE_URL}/#website`;

/** Bump when the home share image changes: its URL has no hash, so social scrapers cache it. */
const HOME_OG_VERSION = 2;

export const absoluteUrl = (path = "/") => (path === "/" ? SITE_URL : `${SITE_URL}${path}`);

/**
 * Metadata for a public page. Next.js replaces (not merges) nested objects such as
 * `openGraph`, so each page gets the full Open Graph / Twitter set here. The images
 * come from the opengraph-image / twitter-image files.
 */
export function pageMetadata({
  title,
  description,
  path,
}: {
  title?: string;
  description: string;
  path: string;
}): Metadata {
  const fullTitle = title ? `${title} | ${PERSON_NAME}` : `${PERSON_NAME} | ${JOB_TITLE}`;
  return {
    ...(title ? { title } : {}),
    description,
    alternates: { canonical: path },
    openGraph: {
      type: path === "/" ? "profile" : "website",
      url: path,
      siteName: SITE_NAME,
      locale: "en_US",
      title: fullTitle,
      description,
      // The home page sits in the (front) group, so the root opengraph-image is linked
      // by hand; the other pages get theirs from their own opengraph-image file.
      ...(path === "/"
        ? { firstName: "Muhammad", lastName: "Akmal", username: "maakmall", images: [{ url: `/opengraph-image?v=${HOME_OG_VERSION}`, width: 1200, height: 630, alt: `${PERSON_NAME}, ${JOB_TITLE}` }] }
        : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      ...(path === "/" ? { images: [`/twitter-image?v=${HOME_OG_VERSION}`] } : {}),
    },
  };
}
