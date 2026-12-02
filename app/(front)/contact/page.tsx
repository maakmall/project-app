import { ContactForm } from "@/components/contact-form";
import {
  IconBrandGithub,
  IconBrandInstagram,
  IconBrandLinkedin,
  IconMail,
} from "@tabler/icons-react";
import { Metadata } from "next";
import { getContactInfo } from "@/lib/contact/queries";
import { Magnetic } from "@/components/front/magnetic";
import { TypedHeading } from "@/components/front/typed-heading";
import { pageMetadata } from "@/lib/seo/site";

export const metadata: Metadata = pageMetadata({
  title: "Contact",
  description:
    "Contact Muhammad Akmal for freelance web development, job opportunities or collaboration. Send a message or reach out via email, LinkedIn or GitHub.",
  path: "/contact",
});

// Static page, refreshed hourly and right after the details are saved in /dashboard/account.
export const revalidate = 3600;

export default async function Contact() {
  const contact = await getContactInfo();
  const socials = [
    contact.email && {
      icon: IconMail,
      label: contact.email,
      href: `mailto:${contact.email}`,
    },
    contact.instagram && {
      icon: IconBrandInstagram,
      label: contact.instagram,
      href: `https://www.instagram.com/${contact.instagram}`,
    },
    contact.linkedin && {
      icon: IconBrandLinkedin,
      label: contact.linkedin,
      href: `https://www.linkedin.com/in/${contact.linkedin}`,
    },
    contact.github && {
      icon: IconBrandGithub,
      label: contact.github,
      href: `https://github.com/${contact.github}`,
    },
  ].filter((s) => !!s);

  return (
    <div className="flex flex-col lg:flex-row gap-12 lg:h-full lg:items-center justify-center tracking-wide mb-20 lg:mb-0">
      <div className="lg:flex-1 w-full space-y-3 lg:space-y-4">
        <TypedHeading as="h1" text="Contact Me" className="text-5xl lg:text-6xl xl:text-7xl font-bold" />
        <p data-reveal data-reveal-delay={200} className="text-lg xl:text-xl text-gray-700">
          Have a project in mind or just want to say hi? Send me a message.
        </p>
        <div data-reveal data-reveal-delay={350}>
          <ContactForm />
        </div>
      </div>

      <div className="lg:flex-1 w-full flex lg:flex-col justify-evenly lg:justify-center gap-6 lg:pl-12 lg:border-l">
        {socials.map((social, i) => (
          <a
            key={social.href}
            data-reveal="right"
            data-reveal-delay={400 + i * 100}
            href={social.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={social.label}
            className="flex items-center gap-4 text-gray-800 hover:opacity-70 transition-opacity"
          >
            <Magnetic strength={0.5}>
              <social.icon className="size-8" stroke={1.5} />
            </Magnetic>
            <span className="hidden lg:inline text-xl xl:text-2xl font-semibold">
              {social.label}
            </span>
          </a>
        ))}
      </div>
    </div>
  );
}
