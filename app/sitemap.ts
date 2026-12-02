import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/seo/site";
import { listVisibleApplications } from "@/lib/applications/queries";
import { loadPublic } from "@/lib/public-data";

// Refreshed with the public pages, so new projects show up in lastModified.
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const projects = await loadPublic(listVisibleApplications, []).catch(() => []);
  const projectsUpdated = projects.reduce<string | undefined>(
    (latest, p) => (!latest || p.updatedAt > latest ? p.updatedAt : latest),
    undefined,
  );

  const page = (path: string, priority: number, lastModified?: string): MetadataRoute.Sitemap[number] => ({
    url: absoluteUrl(path),
    ...(lastModified ? { lastModified } : {}),
    changeFrequency: "monthly",
    priority,
  });

  // Only public pages. The dashboard and login are excluded on purpose.
  return [
    page("/", 1),
    page("/about", 0.9),
    page("/projects", 0.9, projectsUpdated),
    page("/skills", 0.7),
    page("/contact", 0.6),
  ];
}
