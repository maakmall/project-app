"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { sql } from "@/lib/db";
import { requireUser } from "@/lib/auth/dal";
import { fetchSimpleIcon, putImage } from "@/lib/media/storage";

export type ActionResult = { success?: string; error?: string };

const TYPE_BY_EXT: Record<string, string> = {
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  webp: "image/webp",
  gif: "image/gif",
  svg: "image/svg+xml",
};

/**
 * One-time helper: copies images that still come from the site's /public folder
 * ("/projects/x.png") or from Simple Icons ("si:slug") into the Neon storage bucket
 * and points the rows at the new object keys.
 */
export async function moveLegacyMediaToStorage(): Promise<ActionResult> {
  await requireUser();
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  const proto = h.get("x-forwarded-proto") ?? "https";
  const origin = `${proto}://${host}`;

  async function load(value: string): Promise<{ body: Uint8Array; type: string } | null> {
    if (value.startsWith("si:")) {
      const svg = await fetchSimpleIcon(value.slice(3));
      return svg ? { body: svg, type: "image/svg+xml" } : null;
    }
    const type = TYPE_BY_EXT[value.split(".").pop()?.toLowerCase() ?? ""];
    if (!type) return null;
    const res = await fetch(new URL(value, origin), { cache: "no-store" });
    return res.ok ? { body: new Uint8Array(await res.arrayBuffer()), type } : null;
  }

  const apps = await sql`SELECT id, image AS value FROM applications WHERE image LIKE '/%' OR image LIKE 'si:%'`;
  const skills = await sql`SELECT id, icon AS value FROM skills WHERE icon LIKE '/%' OR icon LIKE 'si:%'`;

  let moved = 0;
  const failed: string[] = [];
  for (const [rows, folder] of [[apps, "applications"], [skills, "skills"]] as const) {
    for (const row of rows) {
      try {
        const file = await load(row.value);
        if (!file) {
          failed.push(row.value);
          continue;
        }
        const key = await putImage(folder, file.body, file.type);
        if (folder === "applications") {
          await sql`UPDATE applications SET image = ${key} WHERE id = ${row.id} AND image = ${row.value}`;
        } else {
          await sql`UPDATE skills SET icon = ${key} WHERE id = ${row.id} AND icon = ${row.value}`;
        }
        moved++;
      } catch (err) {
        console.error("Failed to move", row.value, err);
        failed.push(row.value);
      }
    }
  }

  revalidatePath("/projects");
  revalidatePath("/skills");
  revalidatePath("/dashboard/applications", "layout");
  revalidatePath("/dashboard/skills");
  if (failed.length) return { error: `Moved ${moved}, but ${failed.length} failed: ${failed.join(", ")}` };
  return { success: `Moved ${moved} image${moved === 1 ? "" : "s"} to storage.` };
}
