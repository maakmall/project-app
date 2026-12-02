import { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Skills",
};

const skillGroups = [
  {
    title: "Front End",
    items: ["HTML", "CSS", "JavaScript", "Bootstrap", "Tailwind"],
  },
  {
    title: "Back End",
    items: ["PHP", "Golang", "Laravel", "Node.js", "MySQL"],
  },
];

export default function Skills() {
  return (
    <div className="flex flex-col lg:flex-row gap-12 lg:h-full lg:items-center justify-center tracking-wide mb-20 lg:mb-0">
      <div className="lg:flex-1 font-bold space-y-3 lg:space-y-4">
        <h1 className="text-5xl lg:text-6xl xl:text-7xl">My Skills</h1>
        <div className="font-normal text-lg lg:text-md xl:text-xl text-gray-700 space-y-3">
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
        <Link href="/contact" className="underline underline-offset-3">
          Contact me for more details
        </Link>
      </div>

      <div className="lg:flex-1 grid grid-cols-2 gap-4 lg:gap-6 w-full">
        {skillGroups.map((group) => (
          <div
            key={group.title}
            className="rounded-xl border shadow-sm overflow-hidden bg-white"
          >
            <h2 className="bg-primary text-primary-foreground text-center font-semibold py-2 lg:text-lg">
              {group.title}
            </h2>
            <ul className="p-4 lg:p-6 space-y-2">
              {group.items.map((item) => (
                <li
                  key={item}
                  className="font-mono text-base lg:text-lg text-gray-700 flex items-center gap-2"
                >
                  <span className="size-1.5 shrink-0 rounded-full bg-primary" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
