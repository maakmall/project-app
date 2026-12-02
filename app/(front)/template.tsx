import { PageShell } from "@/components/front/scroll-reveal";

// A template remounts on every navigation, which replays the page enter
// transition and the scroll reveals for the new page.
export default function FrontTemplate({ children }: { children: React.ReactNode }) {
  return <PageShell>{children}</PageShell>;
}
