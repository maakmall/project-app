import { Button } from "@/components/ui/button";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Magnetic } from "@/components/front/magnetic";
import { TiltCard } from "@/components/front/tilt-card";
import { TypedHeading } from "@/components/front/typed-heading";
import { Typewriter } from "@/components/front/typewriter";

const roles = ["Web Developer", "Back End Developer", "Full Stack Developer", "Problem Solver"];

export default function Home() {
  return (
    <div className="flex h-full items-center tracking-wide mb-20 lg:mb-0">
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
          <Image src="/code-typing.svg" alt="Code typing image" fill priority />
        </TiltCard>
      </div>
    </div>
  );
}
