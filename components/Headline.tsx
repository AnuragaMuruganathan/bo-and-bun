"use client";
import { useRef } from "react";
import { gsap, MOTION_OK, useGSAP } from "@/lib/motion";

const WORDS = ["Street food", "Bao buns", "12 hour phở", "Street food"];
// Each letter carries its place in the line, so the light can travel along it.
let n = 0;
const LIGHTS = "under bistro lights".split(" ").map((w) => [...w].map((c) => ({ c, i: n++ })));

/**
 * Line one melts through what the kitchen is known for, once, and comes back to "Street food".
 * Line two is wired to the lamps: letters go hairline when they are off and thicken one by one as they come on.
 */
export function Headline({ run, lit }: { run: boolean; lit: boolean }) {
  const root = useRef<HTMLHeadingElement>(null);
  useGSAP(() => {
    if (!run) return;
    gsap.matchMedia().add(MOTION_OK, () => {
      const goo = root.current!.querySelector<HTMLElement>(".goo")!;
      const [a, b] = goo.querySelectorAll<HTMLElement>("span");
      const blur = (el: HTMLElement, f: number) => {
        el.style.filter = f > 0.995 ? "" : `blur(${Math.min(0.07 / Math.max(f, 0.001) - 0.07, 0.8)}em)`;
        el.style.opacity = String(f <= 0.01 ? 0 : Math.pow(f, 0.4));
      };
      const rest = () => {
        goo.style.filter = "";
        a.textContent = WORDS[0];
        b.textContent = "";
        a.style.cssText = b.style.cssText = "";
      };
      const tl = gsap.timeline({ delay: 1.1, onComplete: rest });
      for (let i = 1; i < WORDS.length; i++) {
        const s = { f: 0 };
        tl.to(s, {
          f: 1, duration: 0.85, ease: "power1.inOut",
          onStart: () => { goo.style.filter = "url(#goo)"; a.textContent = WORDS[i - 1]; b.textContent = WORDS[i]; },
          onUpdate: () => { blur(a, 1 - s.f); blur(b, s.f); },
          onComplete: () => { goo.style.filter = ""; },
        }, i === 1 ? 0 : "+=0.6");
      }
      return rest;
    });
  }, { scope: root, dependencies: [run] });

  return (
    <h1 id="hero-title" ref={root}>
      <span className="sr">Street food under bistro lights</span>
      <span aria-hidden="true">
        <span className="goo"><span>{WORDS[0]}</span><span /></span>
        <span className="glow" data-lit={lit}>
          {LIGHTS.map((w, k) => (
            <span key={k}>{w.map(({ c, i }) => <i key={i} style={{ "--i": i } as React.CSSProperties}>{c}</i>)}</span>
          ))}
        </span>
      </span>
      <svg className="clips" aria-hidden="true" focusable="false">
        <filter id="goo" x="-5%" y="-20%" width="110%" height="140%" colorInterpolationFilters="sRGB">
          <feColorMatrix values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -10.5" />
        </filter>
      </svg>
    </h1>
  );
}
