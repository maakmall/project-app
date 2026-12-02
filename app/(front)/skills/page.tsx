import { Metadata } from "next";
import Link from "next/link";
import { listVisibleSkills } from "@/lib/skills/queries";
import { loadPublic } from "@/lib/public-data";
import { SkillGrid, SkillMarquee, type PublicSkill } from "@/components/front/skill-grid";
import { TypedHeading } from "@/components/front/typed-heading";
import { JsonLd } from "@/components/json-ld";
import { PERSON_ID, PERSON_NAME, absoluteUrl, pageMetadata } from "@/lib/seo/site";

export const metadata: Metadata = pageMetadata({
  title: "Skills",
  description:
    "Tech stack and skills of Muhammad Akmal: back end development with PHP, Node.js and MySQL, plus full stack work with HTML, CSS, Bootstrap and Tailwind CSS.",
  path: "/skills",
});

// Static page, refreshed hourly and right after a skill is saved in the dashboard.
export const revalidate = 3600;

export default async function Skills() {
  const skills: PublicSkill[] = (await loadPublic(listVisibleSkills, [])).map(
    ({ id, name, iconUrl, usedIn }) => ({ id, name, iconUrl, usedIn }),
  );

  return (
    <div className="flex flex-col lg:flex-row gap-12 lg:h-full lg:items-center justify-center tracking-wide mb-20 lg:mb-0">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Person",
          "@id": PERSON_ID,
          name: PERSON_NAME,
          url: absoluteUrl("/"),
          knowsAbout: skills.map((s) => s.name),
        }}
      />
      <div className="lg:flex-1 font-bold space-y-3 lg:space-y-4">
        <TypedHeading as="h1" text="My Skills" className="text-5xl lg:text-6xl xl:text-7xl" />
        <div data-reveal data-reveal-delay={200} className="font-normal text-lg lg:text-md xl:text-xl text-gray-700 space-y-3">
          <p>
            The main area of my expertise is back end development (server side
            of the web).
          </p>
          <p>Build dynamic web applications with PHP, Node.js and MySQL.</p>
          <p>
            I also have full stack development experience with HTML, CSS,
            Bootstrap or TailwindCSS.
          </p>
        </div>
        <Link href="/contact" data-reveal data-reveal-delay={350} className="inline-block underline underline-offset-3">
          Contact me for more details
        </Link>
      </div>

      <div className="lg:flex-1 w-full min-w-0 space-y-6">
        <div>
          <SkillGrid skills={skills} />
        </div>
        <div data-reveal data-reveal-delay={300}>
          <SkillMarquee skills={skills} />
        </div>
      </div>
    </div>
  );
}
