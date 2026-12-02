"use client";

import { useRef } from "react";
import { usePointerEffects } from "./media";

export type PublicSkill = {
  id: string;
  name: string;
  iconUrl: string | null;
  usedIn: number;
};

function SkillIcon({ skill, className }: { skill: PublicSkill; className: string }) {
  return skill.iconUrl ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={skill.iconUrl} alt="" loading="lazy" draggable={false} className={`object-contain ${className}`} />
  ) : (
    <span className={`grid place-items-center rounded-lg bg-gray-900 text-white font-mono text-sm font-bold ${className}`}>
      {skill.name.slice(0, 2).toUpperCase()}
    </span>
  );
}

/**
 * A tile that can be thrown around with the mouse and springs back to its
 * place with a little wobble. On touch devices it stays put, so the page
 * still scrolls normally.
 */
function DraggableTile({ skill, index, enabled }: { skill: PublicSkill; index: number; enabled: boolean }) {
  const ref = useRef<HTMLLIElement>(null);
  const state = useRef({ x: 0, y: 0, vx: 0, vy: 0, startX: 0, startY: 0, lastX: 0, lastY: 0, lastT: 0, frame: 0, dragging: false });

  const apply = () => {
    const s = state.current;
    if (!ref.current) return;
    const rot = Math.max(-18, Math.min(18, s.x * 0.12));
    ref.current.style.transform = s.x || s.y ? `translate3d(${s.x}px, ${s.y}px, 0) rotate(${rot}deg)` : "";
  };

  // Damped spring back to the origin, keeping the throw velocity.
  const settle = () => {
    const s = state.current;
    const step = () => {
      const k = 0.09, damping = 0.82;
      s.vx = (s.vx - s.x * k) * damping;
      s.vy = (s.vy - s.y * k) * damping;
      s.x += s.vx;
      s.y += s.vy;
      if (Math.abs(s.x) + Math.abs(s.y) + Math.abs(s.vx) + Math.abs(s.vy) < 0.1) {
        s.x = s.y = s.vx = s.vy = 0;
        apply();
        ref.current?.removeAttribute("data-dragging");
        s.frame = 0;
        return;
      }
      apply();
      s.frame = requestAnimationFrame(step);
    };
    s.frame = requestAnimationFrame(step);
  };

  const onDown = (e: React.PointerEvent<HTMLLIElement>) => {
    if (!enabled || e.pointerType !== "mouse" || e.button !== 0) return;
    const s = state.current;
    cancelAnimationFrame(s.frame);
    s.dragging = true;
    s.startX = e.clientX - s.x;
    s.startY = e.clientY - s.y;
    s.lastX = e.clientX;
    s.lastY = e.clientY;
    s.lastT = performance.now();
    s.vx = s.vy = 0;
    e.currentTarget.setPointerCapture(e.pointerId);
    e.currentTarget.dataset.dragging = "true";
  };

  const onMove = (e: React.PointerEvent<HTMLLIElement>) => {
    const s = state.current;
    if (!s.dragging) return;
    const now = performance.now();
    const dt = Math.max(1, now - s.lastT);
    // Velocity in px per frame (~16ms) for the spring after release.
    s.vx = ((e.clientX - s.lastX) / dt) * 16;
    s.vy = ((e.clientY - s.lastY) / dt) * 16;
    s.lastX = e.clientX;
    s.lastY = e.clientY;
    s.lastT = now;
    s.x = e.clientX - s.startX;
    s.y = e.clientY - s.startY;
    apply();
  };

  const onUp = () => {
    const s = state.current;
    if (!s.dragging) return;
    s.dragging = false;
    settle();
  };

  return (
    <li
      ref={ref}
      data-reveal
      data-reveal-delay={index * 40}
      data-cursor={enabled ? "hover" : undefined}
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
      className={`skill-tile reveal-up group relative aspect-square rounded-2xl border bg-white flex flex-col items-center justify-center gap-3 p-3 select-none hover:border-gray-900 hover:shadow-[0_10px_30px_-12px_rgba(0,0,0,0.35)] ${enabled ? "cursor-grab" : ""}`}
    >
      <SkillIcon
        skill={skill}
        className="size-9 lg:size-10 grayscale opacity-80 transition duration-300 group-hover:grayscale-0 group-hover:opacity-100 group-hover:scale-110 pointer-events-none"
      />
      <span className="font-mono text-xs sm:text-sm text-gray-700 text-center leading-tight group-hover:text-gray-900 pointer-events-none">
        {skill.name}
      </span>
      {skill.usedIn > 0 && (
        <span className="absolute top-2 right-2.5 font-mono text-[10px] text-gray-400 opacity-0 transition-opacity group-hover:opacity-100 pointer-events-none">
          {skill.usedIn} proj
        </span>
      )}
    </li>
  );
}

export function SkillGrid({ skills }: { skills: PublicSkill[] }) {
  const enabled = usePointerEffects();

  return (
    <>
      {skills.length > 0 && (
        <p className="font-mono text-sm text-gray-500 mb-4" data-reveal>
          {String(skills.length).padStart(2, "0")} tools I work with
          {enabled && <span className="hidden lg:inline text-gray-400"> · drag them around</span>}
        </p>
      )}
      <ul className="grid grid-cols-3 sm:grid-cols-4 xl:grid-cols-5 gap-3">
        {skills.map((skill, i) => (
          <DraggableTile key={skill.id} skill={skill} index={i} enabled={enabled} />
        ))}
      </ul>
    </>
  );
}

/** Endless strip of skill names and icons. Pauses on hover. */
export function SkillMarquee({ skills }: { skills: PublicSkill[] }) {
  if (skills.length === 0) return null;
  // Repeat short lists so one copy is always wider than the screen.
  const copies = Math.max(1, Math.ceil(12 / skills.length));
  const row = Array.from({ length: copies }, () => skills).flat();

  return (
    <div className="marquee group/marquee relative overflow-hidden py-3 border-y" aria-hidden>
      <div className="marquee-track flex w-max">
        {[0, 1].map((copy) => (
          <ul key={copy} className="flex shrink-0 items-center gap-8 pr-8">
            {row.map((skill, i) => (
              <li key={`${copy}-${i}`} className="flex items-center gap-2 font-mono text-sm text-gray-500 whitespace-nowrap">
                <SkillIcon skill={skill} className="size-5 grayscale opacity-70" />
                {skill.name}
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}
