import { ContactForm } from "@/components/contact-form";
import {
  IconBrandGithub,
  IconBrandInstagram,
  IconBrandLinkedin,
  IconMail,
} from "@tabler/icons-react";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact",
};

const socials = [
  {
    icon: IconMail,
    label: "makmal316@gmail.com",
    href: "mailto:makmal316@gmail.com",
  },
  {
    icon: IconBrandInstagram,
    label: "maakmall",
    href: "https://www.instagram.com/maakmall",
  },
  {
    icon: IconBrandLinkedin,
    label: "maakmall",
    href: "https://www.linkedin.com/in/maakmall",
  },
  {
    icon: IconBrandGithub,
    label: "maakmall",
    href: "https://github.com/maakmall",
  },
];

export default function Contact() {
  return (
    <div className="flex flex-col lg:flex-row gap-12 lg:h-full lg:items-center justify-center tracking-wide mb-20 lg:mb-0">
      <div className="lg:flex-1 w-full space-y-3 lg:space-y-4">
        <h1 className="text-5xl lg:text-6xl xl:text-7xl font-bold">
          Contact Me
        </h1>
        <p className="text-lg xl:text-xl text-gray-700">
          Have a project in mind or just want to say hi? Send me a message.
        </p>
        <ContactForm />
      </div>

      <div className="lg:flex-1 w-full flex lg:flex-col justify-evenly lg:justify-center gap-6 lg:pl-12 lg:border-l-2">
        {socials.map((social) => (
          <a
            key={social.href}
            href={social.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={social.label}
            className="flex items-center gap-4 text-gray-800 hover:opacity-70 transition-opacity"
          >
            <social.icon className="size-8" stroke={1.5} />
            <span className="hidden lg:inline text-xl xl:text-2xl font-semibold">
              {social.label}
            </span>
          </a>
        ))}
      </div>
    </div>
  );
}
