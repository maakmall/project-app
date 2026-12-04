import { renderOgImage, ogContentType, ogSize } from "@/lib/seo/og-image";
import { PERSON_NAME } from "@/lib/seo/site";

export const alt = `About me | ${PERSON_NAME}`;
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return renderOgImage({ title: "About Muhammad Akmal", cta: "See my journey" });
}
