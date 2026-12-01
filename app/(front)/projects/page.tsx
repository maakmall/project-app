import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Metadata } from "next";
import Image from "next/image";

export const metadata: Metadata = {
  title: "Projects",
};

type Project = {
  name: string;
  image: string;
  description: string;
  tools: string[];
  designBy: string;
  links: { label: string; href: string }[];
};

const projects: Project[] = [
  {
    name: "HAMKA",
    image: "/projects/hamka.png",
    description:
      "A company profile website for the campus organization HAMKA, showcasing its history, vision, mission and organizational structure. It also has an online registration system for new members and an admin dashboard to manage members, departments and organizational governance, making recruitment and internal management faster and more organized.",
    tools: ["CodeIgniter", "MySQL", "Bootstrap"],
    designBy: "Saugi & BootstrapMade",
    links: [{ label: "Source Code", href: "https://github.com/maakmall/hamka" }],
  },
  {
    name: "SkyTrans",
    image: "/projects/skytrans.png",
    description:
      "A web application to manage material shipment data. Users can track, record and organize shipment details, including material information, shipment status and final destination, so the shipping process runs smoothly, stays well documented and has fewer errors.",
    tools: ["Laravel", "MySQL", "Bootstrap"],
    designBy: "Albion & Me",
    links: [
      { label: "Source Code", href: "https://github.com/maakmall/skytrans" },
    ],
  },
  {
    name: "IU Portal",
    image: "/projects/iu-portal.jpg",
    description:
      "A clean, responsive landing site for Sekolah Tinggi Teknologi Ilmu Komputer Insan Unggul. It showcases study programs, campus life, admission and fee information, partners and alumni testimonials, and comes with a built-in CMS so the campus team can manage all content easily.",
    tools: ["Next.js", "Laravel", "MySQL", "Tailwind"],
    designBy: "Me",
    links: [{ label: "Preview", href: "https://iu-portal.vercel.app" }],
  },
  {
    name: "Mocker",
    image: "/projects/mocker.png",
    description:
      "A lightweight mock API generator built on top of Faker.js. Response schemas are defined dynamically through query parameters, so developers can quickly spin up realistic API stubs and fake data for testing, demos and front end/back end integration.",
    tools: ["Express.js", "Bootstrap"],
    designBy: "Me",
    links: [
      { label: "Source Code", href: "https://github.com/maakmall/mocker" },
      { label: "Preview", href: "https://mocker.applify.my.id" },
    ],
  },
];

export default function Projects() {
  return (
    <div className="tracking-wide space-y-10 lg:space-y-14 mb-20 lg:mb-0">
      <h1 className="text-5xl lg:text-6xl xl:text-7xl font-bold">
        My Projects
      </h1>

      <div className="space-y-14 lg:space-y-20">
        {projects.map((project, index) => (
          <article
            key={project.name}
            className="flex flex-col lg:flex-row gap-6 lg:gap-12 items-center"
          >
            <div
              className={`relative w-full lg:flex-1 aspect-[16/9] rounded-xl overflow-hidden border shadow-md ${index % 2 === 1 ? "lg:order-2" : ""}`}
            >
              <Image
                src={project.image}
                alt={`${project.name} preview`}
                fill
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="object-cover object-top"
              />
            </div>

            <div className="lg:flex-1 space-y-4">
              <h2 className="text-3xl lg:text-4xl font-bold">{project.name}</h2>
              <p className="text-lg text-gray-700">{project.description}</p>
              <div className="flex flex-wrap gap-2">
                {project.tools.map((tool) => (
                  <Badge key={tool} variant="secondary" className="font-mono">
                    {tool}
                  </Badge>
                ))}
              </div>
              <p className="text-sm text-gray-500">
                Design by{" "}
                <span className="font-semibold text-gray-700">
                  {project.designBy}
                </span>
              </p>
              <div className="flex gap-3">
                {project.links.map((link) => (
                  <Button
                    key={link.href}
                    variant="outline"
                    className="rounded-full"
                    asChild
                  >
                    <a href={link.href} target="_blank" rel="noopener noreferrer">
                      {link.label}
                    </a>
                  </Button>
                ))}
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
