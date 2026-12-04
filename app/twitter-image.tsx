import { renderOgImage, ogContentType, ogSize } from "@/lib/seo/og-image";
import { JOB_TITLE, PERSON_NAME } from "@/lib/seo/site";

export const alt = `${PERSON_NAME}, ${JOB_TITLE}`;
export const size = ogSize;
export const contentType = ogContentType;

export default function Image() {
  return renderOgImage({ title: `Hi, I'm ${PERSON_NAME}`, subtitle: JOB_TITLE, cta: "View my portfolio" });
}
