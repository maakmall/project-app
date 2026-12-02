import { Button } from "@/components/ui/button";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Magnetic } from "@/components/front/magnetic";
import { TiltCard } from "@/components/front/tilt-card";
import { TypedHeading } from "@/components/front/typed-heading";
import { Typewriter } from "@/components/front/typewriter";
import { JsonLd } from "@/components/json-ld";
import { getContactInfo } from "@/lib/contact/queries";
import {
  JOB_TITLE,
  PERSON_ID,
  PERSON_NAME,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_URL,
  WEBSITE_ID,
  absoluteUrl,
  pageMetadata,
} from "@/lib/seo/site";
import type { Metadata } from "next";

export const metadata: Metadata = pageMetadata({ description: SITE_DESCRIPTION, path: "/" });

// Static page, refreshed hourly so the profile links follow /dashboard/account.
export const revalidate = 3600;

const roles = ["Web Developer", "Back End Developer", "Full Stack Developer", "Problem Solver"];

export default async function Home() {
  const contact = await getContactInfo();
  const sameAs = [
    contact.github && `https://github.com/${contact.github}`,
    contact.linkedin && `https://www.linkedin.com/in/${contact.linkedin}`,
    contact.instagram && `https://www.instagram.com/${contact.instagram}`,
  ].filter(Boolean);

  return (
    <div className="flex h-full items-center tracking-wide mb-20 lg:mb-0">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "WebSite",
              "@id": WEBSITE_ID,
              url: SITE_URL,
              name: SITE_NAME,
              alternateName: [PERSON_NAME, "maakmall"],
              description: SITE_DESCRIPTION,
              inLanguage: "en",
              publisher: { "@id": PERSON_ID },
            },
            {
              "@type": "Person",
              "@id": PERSON_ID,
              name: PERSON_NAME,
              alternateName: ["Akmal", SITE_NAME, "maakmall"],
              jobTitle: JOB_TITLE,
              description: SITE_DESCRIPTION,
              url: SITE_URL,
              image: absoluteUrl("/opengraph-image"),
              email: contact.email ? `mailto:${contact.email}` : undefined,
              sameAs,
              nationality: { "@type": "Country", name: "Indonesia" },
              address: { "@type": "PostalAddress", addressCountry: "ID" },
              knowsAbout: ["Web Development", "Back End Development", "Full Stack Development", "PHP", "Node.js", "MySQL", "Tailwind CSS"],
              mainEntityOfPage: absoluteUrl("/about"),
            },
          ],
        }}
      />
      <div className="flex-1 font-bold space-y-3 lg:space-y-4">
        <h1 className="text-5xl lg:text-6xl xl:text-7xl space-y-2" aria-label="Hi.. I'm Akmal">
          <TypedHeading as="span" text="Hi.." className="block" speed={90} />
          <TypedHeading as="span" text="I'm Akmal" className="block" speed={70} delay={850} />
        </h1>
        <h2
          data-reveal
          data-reveal-delay={900}
          className="font-semibold font-mono text-2xl xl:text-3xl text-gray-700 min-h-[1.5em]"
        >
          I&apos;m <Typewriter words={roles} startDelay={2000} />
        </h2>
        <div data-reveal data-reveal-delay={1100} className="flex flex-wrap items-center gap-3 pt-3">
          <Magnetic>
            <Button variant="outline" className="rounded-full bg-white/80 backdrop-blur" asChild>
              <Link href="/about">About me</Link>
            </Button>
          </Magnetic>
          <Magnetic>
            <Button className="rounded-full group" asChild>
              <Link href="/projects">
                See my work
                <ArrowRight className="transition-transform group-hover:translate-x-1" />
              </Link>
            </Button>
          </Magnetic>
        </div>
      </div>

      <div data-reveal="right" data-reveal-delay={300} className="flex-1 hidden md:block h-full">
        <TiltCard max={6} plain className="relative h-full rounded-3xl">
          <Image src="/code-typing.svg" alt="Illustration of a developer typing code" fill priority />
        </TiltCard>
      </div>
    </div>
  );
}
