import { renderOgImage, ogContentType, ogSize } from "@/lib/seo/og-image";
import { PERSON_NAME } from "@/lib/seo/site";

export const alt = `Projects | ${PERSON_NAME}`;
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return renderOgImage({ title: "Projects & Portfolio", cta: "View my work" });
}
