import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Metadata } from "next";
import Image from "next/image";
import { listVisibleApplications } from "@/lib/applications/queries";
import { loadPublic } from "@/lib/public-data";
import { Magnetic } from "@/components/front/magnetic";
import { TiltCard } from "@/components/front/tilt-card";
import { TypedHeading } from "@/components/front/typed-heading";
import { JsonLd } from "@/components/json-ld";
import { PERSON_ID, PERSON_NAME, absoluteUrl, pageMetadata } from "@/lib/seo/site";

export const metadata: Metadata = pageMetadata({
  title: "Projects",
  description:
    "Web projects built by Muhammad Akmal: web applications, back end systems and websites, with screenshots, tech stack, live previews and source code.",
  path: "/projects",
});

// Static page, refreshed hourly and right after an application is saved in the dashboard.
export const revalidate = 3600;

export default async function Projects() {
  const projects = await loadPublic(listVisibleApplications, []);

  return (
    <div className="tracking-wide space-y-10 lg:space-y-14 mb-20 lg:mb-0">
      {projects.length > 0 && (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            url: absoluteUrl("/projects"),
            name: `Projects by ${PERSON_NAME}`,
            mainEntity: {
              "@type": "ItemList",
              itemListElement: projects.map((p, i) => ({
                "@type": "ListItem",
                position: i + 1,
                item: {
                  "@type": "CreativeWork",
                  name: p.name,
                  description: p.description,
                  ...(p.imageUrl ? { image: p.imageUrl } : {}),
                  ...(p.previewUrl ? { url: p.previewUrl } : {}),
                  ...(p.isOpenSource && p.repository ? { sameAs: p.repository } : {}),
                  keywords: p.skills.map((s) => s.name).join(", "),
                  dateModified: p.updatedAt,
                  creator: { "@id": PERSON_ID },
                },
              })),
            },
          }}
        />
      )}
      <TypedHeading as="h1" text="My Projects" className="text-5xl lg:text-6xl xl:text-7xl font-bold" />

      {projects.length === 0 && (
        <p data-reveal className="text-lg text-gray-700">New projects are on the way. Check back soon.</p>
      )}

      <div className="space-y-14 lg:space-y-20">
        {projects.map((project, index) => {
          const links = [
            project.isOpenSource && project.repository
              ? { label: "Source Code", href: project.repository }
              : null,
            project.previewUrl ? { label: "Preview", href: project.previewUrl } : null,
          ].filter((l) => l !== null);

          return (
            <article
              key={project.id}
              className="flex flex-col lg:flex-row gap-6 lg:gap-12 items-center"
            >
              <div
                data-reveal={index % 2 === 1 ? "right" : "left"}
                className={`w-full lg:flex-1 ${index % 2 === 1 ? "lg:order-2" : ""}`}
              >
                <TiltCard className="relative aspect-[16/9] rounded-xl overflow-hidden border shadow-md bg-gray-100">
                {project.imageUrl && (
                  <Image
                    src={project.imageUrl}
                    alt={`Screenshot of ${project.name}, a project by ${PERSON_NAME}`}
                    fill
                    sizes="(min-width: 1024px) 50vw, 100vw"
                    className="object-cover object-top transition-transform duration-700 ease-out group-hover/tilt:scale-105"
                    priority={index === 0}
                  />
                )}
                </TiltCard>
              </div>

              <div data-reveal data-reveal-delay={150} className="w-full lg:flex-1 space-y-4">
                <h2 className="text-3xl lg:text-4xl font-bold">{project.name}</h2>
                <p className="text-lg text-gray-700 whitespace-pre-line">{project.description}</p>
                {project.skills.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {project.skills.map((skill) => (
                      <Badge key={skill.id} variant="secondary" className="font-mono">
                        {skill.name}
                      </Badge>
                    ))}
                  </div>
                )}
                {project.designedBy && (
                  <p className="text-sm text-gray-500">
                    Design by{" "}
                    <span className="font-semibold text-gray-700">
                      {project.designedBy}
                    </span>
                  </p>
                )}
                {links.length > 0 && (
                  <div className="flex gap-3">
                    {links.map((link) => (
                      <Magnetic key={link.href}>
                        <Button variant="outline" className="rounded-full" asChild>
                          <a href={link.href} target="_blank" rel="noopener noreferrer">
                            {link.label}
                          </a>
                        </Button>
                      </Magnetic>
                    ))}
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
