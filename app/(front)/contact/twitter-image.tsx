import { renderOgImage, ogContentType, ogSize } from "@/lib/seo/og-image";
import { PERSON_NAME } from "@/lib/seo/site";

export const alt = `Contact | ${PERSON_NAME}`;
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return renderOgImage({ title: "Let's work together", cta: "Hire me" });
}
