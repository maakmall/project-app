import "server-only";
import { DeleteObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { ulid } from "@/lib/ulid";

// Neon Object Storage (S3-compatible), bucket "portfolio-media" (public_read).
const endpoint = process.env.NEON_STORAGE_ENDPOINT ?? "";
const bucket = process.env.NEON_STORAGE_BUCKET ?? "portfolio-media";

let client: S3Client | null = null;
function s3() {
  if (!endpoint || !process.env.NEON_STORAGE_ACCESS_KEY_ID || !process.env.NEON_STORAGE_SECRET_ACCESS_KEY) {
    throw new Error("Neon storage is not configured (NEON_STORAGE_* env vars).");
  }
  client ??= new S3Client({
    region: process.env.NEON_STORAGE_REGION ?? "ap-southeast-1",
    endpoint,
    forcePathStyle: true,
    credentials: {
      accessKeyId: process.env.NEON_STORAGE_ACCESS_KEY_ID,
      secretAccessKey: process.env.NEON_STORAGE_SECRET_ACCESS_KEY,
    },
  });
  return client;
}

const EXT: Record<string, string> = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/avif": "avif",
  "image/svg+xml": "svg",
};

export const IMAGE_TYPES = Object.keys(EXT);

/** Uploads bytes under `<folder>/<ulid>.<ext>` and returns the object key. */
export async function putImage(folder: string, body: Uint8Array, contentType: string): Promise<string> {
  const ext = EXT[contentType];
  if (!ext) throw new Error(`Unsupported image type: ${contentType}`);
  const key = `${folder}/${ulid()}.${ext}`;
  await s3().send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      Body: body,
      ContentType: contentType,
      // Keys are never reused, so the file can be cached forever.
      CacheControl: "public, max-age=31536000, immutable",
    }),
  );
  return key;
}

/** Deletes an object we own. Legacy values ("/..." or "si:...") and empty values are ignored. */
export async function deleteImage(value: string | null | undefined) {
  if (!value || !isStorageKey(value)) return;
  try {
    await s3().send(new DeleteObjectCommand({ Bucket: bucket, Key: value }));
  } catch (err) {
    console.error("Failed to delete storage object", value, err);
  }
}

export const isStorageKey = (value: string) => !value.startsWith("/") && !value.startsWith("si:") && !/^https?:/.test(value);

/** Turns a stored image/icon value into a URL the browser can load. */
export function mediaUrl(value: string | null | undefined): string | null {
  if (!value) return null;
  if (value.startsWith("/") || /^https?:/.test(value)) return value;
  if (value.startsWith("si:")) return `https://cdn.simpleicons.org/${encodeURIComponent(value.slice(3))}`;
  return `${endpoint.replace(/\/+$/, "")}/${bucket}/${value.split("/").map(encodeURIComponent).join("/")}`;
}

/** Reads an uploaded File, checking its type and size. Returns null when no file was chosen. */
export async function readUpload(
  file: FormDataEntryValue | null,
  { maxBytes, allowSvg }: { maxBytes: number; allowSvg: boolean },
): Promise<{ body: Uint8Array; type: string } | { error: string } | null> {
  if (!file || typeof file === "string" || file.size === 0) return null;
  const allowed = IMAGE_TYPES.filter((t) => allowSvg || t !== "image/svg+xml");
  if (!allowed.includes(file.type)) {
    return { error: `Use a ${allowSvg ? "PNG, JPG, WebP, GIF, AVIF or SVG" : "PNG, JPG, WebP, GIF or AVIF"} image.` };
  }
  if (file.size > maxBytes) {
    return { error: `The image is too large (max ${Math.round(maxBytes / 1024 / 1024 * 10) / 10} MB).` };
  }
  return { body: new Uint8Array(await file.arrayBuffer()), type: file.type };
}

/**
 * Downloads a Simple Icons logo so it can be stored in our bucket. Tries the brand-colour
 * SVG from cdn.simpleicons.org first, then the plain SVG from the npm package on jsDelivr.
 */
export async function fetchSimpleIcon(slug: string): Promise<Uint8Array | null> {
  const safe = encodeURIComponent(slug);
  const sources = [
    `https://cdn.simpleicons.org/${safe}`,
    `https://cdn.jsdelivr.net/npm/simple-icons@latest/icons/${safe}.svg`,
  ];
  for (const url of sources) {
    try {
      const res = await fetch(url, {
        cache: "no-store",
        headers: { Accept: "image/svg+xml,*/*", "User-Agent": "Mozilla/5.0 (compatible; portfolio-dashboard)" },
      });
      if (!res.ok) {
        console.error("Simple Icons fetch failed", url, res.status);
        continue;
      }
      const body = new Uint8Array(await res.arrayBuffer());
      const head = new TextDecoder().decode(body.slice(0, 200)).trimStart();
      if (head.startsWith("<svg") || head.startsWith("<?xml")) return body;
      console.error("Simple Icons fetch returned non-SVG", url, res.headers.get("content-type"));
    } catch (err) {
      console.error("Simple Icons fetch error", url, err);
    }
  }
  return null;
}
