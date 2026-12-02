import { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowUpRight, Award } from "lucide-react";

import { listVisibleCertifications, type Certification } from "@/lib/certifications/queries";
import { listVisibleEducations, type Education } from "@/lib/educations/queries";
import { listVisibleExperiences, type Experience } from "@/lib/experiences/queries";
import { employmentLabel, formatDuration, formatMonth, formatPeriod } from "@/lib/biodata/format";
import { loadPublic } from "@/lib/public-data";
import { TiltCard } from "@/components/front/tilt-card";
import { TypedHeading } from "@/components/front/typed-heading";
import { JsonLd } from "@/components/json-ld";
import { PERSON_ID, PERSON_NAME, absoluteUrl, pageMetadata } from "@/lib/seo/site";

export const metadata: Metadata = pageMetadata({
  title: "About Me",
  description:
    "About Muhammad Akmal: a web developer from Indonesia. Work experience, education and certifications in back end and full stack web development.",
  path: "/about",
});

// Static page, refreshed hourly and right after an entry is saved in the dashboard.
export const revalidate = 3600;

export default async function About() {
  const [experiences, educations, certifications] = await Promise.all([
    loadPublic(listVisibleExperiences, []),
    loadPublic(listVisibleEducations, []),
    loadPublic(listVisibleCertifications, []),
  ]);
  const hasMore = experiences.length + educations.length + certifications.length > 0;

  return (
    <div className="flex flex-col">
      <JsonLd data={aboutJsonLd(experiences, educations, certifications)} />
      <div className={`flex gap-12 items-center tracking-wide ${hasMore ? "lg:min-h-[calc(100dvh-8rem)]" : "h-full"}`}>
        <div data-reveal="left" className={`flex-1 hidden lg:block ${hasMore ? "h-[60dvh]" : "h-9/12"}`}>
          <TiltCard max={6} plain className="relative h-full">
            <Image src="/about.svg" alt="Illustration of Muhammad Akmal at work" fill />
          </TiltCard>
        </div>
        <div className={`flex-1 font-bold space-y-3 lg:space-y-4 ${hasMore ? "" : "mb-20 lg:mb-0"}`}>
          <TypedHeading as="h1" text="I'm.." className="text-5xl lg:text-6xl xl:text-7xl" speed={90} />
          <p data-reveal data-reveal-delay={250} className="font-normal text-lg lg:text-md xl:text-xl text-gray-700">
            A highly motivated individual with the ability to work independently
            or collaboratively in a team environment. Quick to adapt to new
            challenges and environments, with strong attention to detail and a
            commitment to delivering high-quality results. Possesses excellent
            communication skills, a strong sense of responsibility, and a
            continuous drive for personal and professional growth.
          </p>
          <div data-reveal data-reveal-delay={400} className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <Link href="/skills" className="underline underline-offset-3">See what can i do</Link>
            {hasMore && (
              <a href="#journey" className="inline-flex items-center gap-1.5 font-mono text-sm font-normal text-gray-500 hover:text-gray-900 transition-colors">
                My journey <ArrowDown className="size-4 animate-bounce" />
              </a>
            )}
          </div>
        </div>
      </div>

      {hasMore && (
        <div id="journey" className="scroll-mt-8 space-y-16 lg:space-y-20 pt-16 pb-28 lg:pb-8 tracking-wide">
          {experiences.length > 0 && (
            <Section index="01" title="Experience">
              <Timeline>
                {experiences.map((e) => (
                  <ExperienceItem key={e.id} experience={e} />
                ))}
              </Timeline>
            </Section>
          )}
          {educations.length > 0 && (
            <Section index={experiences.length ? "02" : "01"} title="Education">
              <Timeline>
                {educations.map((e) => (
                  <EducationItem key={e.id} education={e} />
                ))}
              </Timeline>
            </Section>
          )}
          {certifications.length > 0 && (
            <Section
              index={String([experiences, educations].filter((l) => l.length).length + 1).padStart(2, "0")}
              title="Certifications"
            >
              <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {certifications.map((c) => (
                  <CertificationCard key={c.id} certification={c} />
                ))}
              </ul>
            </Section>
          )}
        </div>
      )}
    </div>
  );
}

function Section({ index, title, children }: { index: string; title: string; children: React.ReactNode }) {
  return (
    <section className="grid gap-6 lg:grid-cols-[16rem_1fr] xl:grid-cols-[20rem_1fr] lg:gap-12">
      <div className="lg:sticky lg:top-16 self-start">
        <p data-reveal className="font-mono text-sm text-gray-500">{index}</p>
        <TypedHeading text={title} className="text-4xl xl:text-5xl font-bold" />
      </div>
      <div>{children}</div>
    </section>
  );
}

function Timeline({ children }: { children: React.ReactNode }) {
  return <ol className="relative border-l border-gray-200 ml-1.5 space-y-10">{children}</ol>;
}

function TimelineItem({
  logoUrl,
  logoAlt,
  current,
  children,
}: {
  logoUrl: string | null;
  logoAlt: string;
  current: boolean;
  children: React.ReactNode;
}) {
  return (
    <li data-reveal className="relative pl-8 group">
      <span
        className={`absolute -left-[7px] top-1.5 size-3 rounded-full border-2 border-white ring-1 ${current ? "bg-gray-900 ring-gray-900" : "bg-gray-300 ring-gray-300 group-hover:bg-gray-900 group-hover:ring-gray-900"} transition-colors`}
      />
      <div className="flex gap-4">
        {logoUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={logoUrl} alt={logoAlt} loading="lazy" className="size-12 shrink-0 rounded-xl border bg-white object-contain p-1.5" />
        )}
        <div className="min-w-0 flex-1 space-y-1">{children}</div>
      </div>
    </li>
  );
}

function Period({ start, end, extra }: { start: string; end: string | null; extra?: string | null }) {
  return (
    <p className="font-mono text-xs sm:text-sm text-gray-500">
      {formatPeriod(start, end)}
      {extra ? ` · ${extra}` : ""}
    </p>
  );
}

function Description({ text }: { text: string }) {
  if (!text) return null;
  return <p className="pt-2 text-gray-700 whitespace-pre-line leading-relaxed">{text}</p>;
}

function ExperienceItem({ experience: e }: { experience: Experience }) {
  return (
    <TimelineItem logoUrl={e.logoUrl} logoAlt={`${e.company} logo`} current={e.end === null}>
      <Period start={e.start} end={e.end} extra={formatDuration(e.start, e.end)} />
      <h3 className="text-xl lg:text-2xl font-bold leading-snug">{e.role}</h3>
      <p className="text-gray-700">
        {e.companyUrl ? (
          <a href={e.companyUrl} target="_blank" rel="noopener noreferrer" className="font-semibold underline-offset-3 hover:underline">
            {e.company}
          </a>
        ) : (
          <span className="font-semibold">{e.company}</span>
        )}
        <span className="text-gray-500">
          {" · "}
          {employmentLabel(e.employmentType)}
          {e.location ? ` · ${e.location}` : ""}
        </span>
      </p>
      <Description text={e.description} />
    </TimelineItem>
  );
}

function EducationItem({ education: e }: { education: Education }) {
  const study = [e.degree, e.fieldOfStudy].filter(Boolean).join(", ");
  return (
    <TimelineItem logoUrl={e.logoUrl} logoAlt={`${e.institution} logo`} current={e.end === null}>
      <Period start={e.start} end={e.end} extra={e.grade} />
      <h3 className="text-xl lg:text-2xl font-bold leading-snug">{e.institution}</h3>
      {study && <p className="text-gray-700">{study}</p>}
      <Description text={e.description} />
    </TimelineItem>
  );
}

function CertificationCard({ certification: c }: { certification: Certification }) {
  const href = c.credentialUrl ?? c.imageUrl;
  const body = (
    <>
      <div className={`overflow-hidden bg-gray-50 border-b grid place-items-center ${c.imageUrl ? "aspect-[4/3]" : "h-24"}`}>
        {c.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={c.imageUrl}
            alt={`${c.name} certificate`}
            loading="lazy"
            className="size-full object-cover grayscale-[40%] transition duration-500 group-hover:grayscale-0 group-hover:scale-[1.03]"
          />
        ) : (
          <Award className="size-10 text-gray-300" strokeWidth={1.25} />
        )}
      </div>
      <div className="space-y-1 p-4">
        <p className="font-mono text-xs text-gray-500">
          {c.issuer} · {formatMonth(c.issued)}
        </p>
        <h3 className="font-bold leading-snug flex items-start justify-between gap-2">
          {c.name}
          {href && <ArrowUpRight className="size-4 shrink-0 text-gray-400 transition group-hover:text-gray-900 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />}
        </h3>
        {c.credentialId && <p className="font-mono text-[11px] text-gray-400 truncate">ID {c.credentialId}</p>}
      </div>
    </>
  );
  const cls =
    "group block h-full rounded-2xl border bg-white overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:border-gray-900 hover:shadow-[0_10px_30px_-12px_rgba(0,0,0,0.35)]";
  return (
    <li data-reveal="scale">
      {href ? (
        <a href={href} target="_blank" rel="noopener noreferrer" className={cls}>
          {body}
        </a>
      ) : (
        <div className={cls}>{body}</div>
      )}
    </li>
  );
}

/** ProfilePage + Person details (current jobs, schools, certificates) for search engines. */
function aboutJsonLd(experiences: Experience[], educations: Education[], certifications: Certification[]) {
  const current = experiences.filter((e) => e.end === null);
  return {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    url: absoluteUrl("/about"),
    name: `About ${PERSON_NAME}`,
    mainEntity: {
      "@type": "Person",
      "@id": PERSON_ID,
      name: PERSON_NAME,
      url: absoluteUrl("/"),
      ...(current[0] ? { jobTitle: current[0].role } : {}),
      worksFor: current.map((e) => ({
        "@type": "Organization",
        name: e.company,
        ...(e.companyUrl ? { url: e.companyUrl } : {}),
      })),
      alumniOf: educations.map((e) => ({ "@type": "EducationalOrganization", name: e.institution })),
      hasOccupation: experiences.map((e) => ({
        "@type": "Role",
        roleName: e.role,
        startDate: e.start,
        ...(e.end ? { endDate: e.end } : {}),
        ...(e.description ? { description: e.description } : {}),
      })),
      hasCredential: certifications.map((c) => ({
        "@type": "EducationalOccupationalCredential",
        name: c.name,
        credentialCategory: "certificate",
        recognizedBy: { "@type": "Organization", name: c.issuer },
        dateCreated: c.issued,
        ...(c.credentialUrl ? { url: c.credentialUrl } : {}),
      })),
    },
  };
}
