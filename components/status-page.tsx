"use client";

import { usePathname } from "next/navigation";

type StatusPageProps = {
  code: string;
  title: string;
  description: string;
  /** Short line shown in the terminal card, e.g. "Page not found". */
  status: string;
  /** Optional extra line in the terminal card (e.g. an error digest). */
  detail?: string;
  actions: React.ReactNode;
};

export function StatusPage({
  code,
  title,
  description,
  status,
  detail,
  actions,
}: StatusPageProps) {
  const pathname = usePathname();

  return (
    <main className="font-sans grid min-h-dvh p-8 sm:px-24 md:px-18 lg:px-36 lg:py-16">
      <div className="flex flex-col lg:flex-row gap-12 h-full items-center justify-center tracking-wide animate-in fade-in slide-in-from-bottom-4 duration-500">
        <div className="lg:flex-1 w-full space-y-3 lg:space-y-4">
          <p className="font-mono text-gray-600">Error {code}</p>
          <h1 className="text-5xl lg:text-6xl xl:text-7xl font-bold">
            {title}
          </h1>
          <p className="text-lg xl:text-xl text-gray-700 max-w-xl">
            {description}
          </p>
          <div className="flex flex-wrap gap-3 pt-3">{actions}</div>
        </div>

        <div className="lg:flex-1 w-full">
          <div className="rounded-xl border shadow-sm overflow-hidden bg-primary text-primary-foreground">
            <div className="flex items-center gap-1.5 px-4 py-3 border-b border-white/10">
              <span className="size-2.5 rounded-full bg-white/30" />
              <span className="size-2.5 rounded-full bg-white/30" />
              <span className="size-2.5 rounded-full bg-white/30" />
            </div>
            <div className="p-6 lg:p-10 space-y-6">
              <p
                aria-hidden="true"
                className="font-mono font-bold text-[#f9f9f9] text-8xl sm:text-9xl xl:text-[10rem] leading-none tracking-tighter"
              >
                {code}
              </p>
              <div className="font-mono text-sm lg:text-base text-white/60 space-y-1 break-all">
                <p>
                  <span className="text-white/90">$</span> GET {pathname}
                </p>
                <p>
                  {code} {status}
                  <span className="ml-1 inline-block w-2 h-4 align-middle bg-white/80 animate-pulse" />
                </p>
                {detail && <p>{detail}</p>}
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
