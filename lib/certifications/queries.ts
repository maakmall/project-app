import "server-only";
import { sql } from "@/lib/db";
import { mediaUrl } from "@/lib/media/storage";

export type Certification = {
  id: string;
  name: string;
  issuer: string;
  issued: string; // "YYYY-MM"
  expires: string | null; // null = no expiry
  credentialId: string | null;
  credentialUrl: string | null;
  image: string | null;
  imageUrl: string | null;
  isVisible: boolean;
};

type Row = Record<string, unknown>;

const toCertification = (r: Row): Certification => ({
  id: String(r.id),
  name: String(r.name),
  issuer: String(r.issuer),
  issued: String(r.issued_month),
  expires: (r.expiry_month as string | null) ?? null,
  credentialId: (r.credential_id as string | null) ?? null,
  credentialUrl: (r.credential_url as string | null) ?? null,
  image: (r.image as string | null) ?? null,
  imageUrl: mediaUrl(r.image as string | null),
  isVisible: Boolean(r.is_visible),
});

/** Dashboard: every certification, newest first. */
export async function listCertifications(): Promise<Certification[]> {
  const rows = await sql`
    SELECT id, name, issuer, credential_id, credential_url, image, is_visible,
           to_char(issue_date, 'YYYY-MM') AS issued_month, to_char(expiry_date, 'YYYY-MM') AS expiry_month
    FROM certifications
    ORDER BY issue_date DESC, name`;
  return rows.map(toCertification);
}

/** Public About page. */
export async function listVisibleCertifications(): Promise<Certification[]> {
  return (await listCertifications()).filter((c) => c.isVisible);
}
