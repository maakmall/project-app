import { renderOgImage, ogContentType, ogSize } from "@/lib/seo/og-image";
import { PERSON_NAME } from "@/lib/seo/site";

export const alt = `Skills | ${PERSON_NAME}`;
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return renderOgImage({ title: "Skills & Tech Stack", cta: "See my projects" });
}
