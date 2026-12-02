import { Metadata } from "next";
import Link from "next/link";
import { listVisibleSkills } from "@/lib/skills/queries";
import { loadPublic } from "@/lib/public-data";

export const metadata: Metadata = {
  title: "Skills",
};

// Static page, refreshed hourly and right after a skill is saved in the dashboard.
export const revalidate = 3600;

export default async function Skills() {
  const skills = await loadPublic(listVisibleSkills, []);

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

      <div className="lg:flex-1 w-full">
        {skills.length > 0 && (
          <p className="font-mono text-sm text-gray-500 mb-4">
            {String(skills.length).padStart(2, "0")} tools I work with
          </p>
        )}
        <ul className="grid grid-cols-3 sm:grid-cols-4 xl:grid-cols-5 gap-3">
          {skills.map((skill, i) => (
            <li
              key={skill.id}
              style={{ animationDelay: `${i * 45}ms` }}
              className="group relative aspect-square rounded-2xl border bg-white flex flex-col items-center justify-center gap-3 p-3 transition-all duration-300 hover:-translate-y-1 hover:border-gray-900 hover:shadow-[0_10px_30px_-12px_rgba(0,0,0,0.35)] animate-in fade-in slide-in-from-bottom-3 fill-mode-both"
            >
              {skill.iconUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={skill.iconUrl}
                  alt=""
                  loading="lazy"
                  className="size-9 lg:size-10 object-contain grayscale opacity-80 transition duration-300 group-hover:grayscale-0 group-hover:opacity-100 group-hover:scale-110"
                />
              ) : (
                <span className="size-9 lg:size-10 grid place-items-center rounded-lg bg-gray-900 text-white font-mono text-sm font-bold">
                  {skill.name.slice(0, 2).toUpperCase()}
                </span>
              )}
              <span className="font-mono text-xs sm:text-sm text-gray-700 text-center leading-tight group-hover:text-gray-900">
                {skill.name}
              </span>
              {skill.usedIn > 0 && (
                <span className="absolute top-2 right-2.5 font-mono text-[10px] text-gray-400 opacity-0 transition-opacity group-hover:opacity-100">
                  {skill.usedIn} proj
                </span>
              )}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
