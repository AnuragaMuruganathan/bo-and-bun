"use client";
import { useRef, useState } from "react";
import { gsap, MOTION_OK, useGSAP } from "@/lib/motion";
import { Edge } from "./Edge";
import { Pic } from "./Pic";
import { Title } from "./Title";

const SHOTS = [
  { name: "windows", widths: [640, 1280], w: 1280, h: 735, pos: "62% 50%", title: "Arched windows", alt: "Pendant lamps glowing in front of tall arched windows and guests on the banquette" },
  { name: "evening", widths: [640, 1000], w: 1000, h: 666, pos: "40% 50%", title: "Evening service", alt: "A busy evening in the dining room with staff moving between tables" },
  { name: "bao", widths: [600, 1066], w: 1066, h: 1600, pos: "50% 72%", title: "Bao buns", alt: "Pork belly bao buns in a bamboo steamer" },
  { name: "dining", widths: [640, 1280], w: 1280, h: 853, pos: "30% 50%", title: "The long lunch", alt: "Guests at lunch beneath a hanging brass lantern" },
  { name: "pho", widths: [640, 1200], w: 1200, h: 900, pos: "60% 50%", title: "12 hour phở", alt: "A blue bowl of phở topped with herbs" },
];

export function Gallery() {
  const root = useRef<HTMLElement>(null);
  const [open, setOpen] = useState(0);
  useGSAP(() => {
    gsap.matchMedia().add(`${MOTION_OK} and (min-width: 768px)`, () => {
      // Five doorways rise into place one after another.
      gsap.utils.toArray<HTMLElement>(".panel").forEach((el, i) =>
        gsap.fromTo(el, { yPercent: 30 + i * 18 }, {
          yPercent: 0, ease: "power1.out",
          scrollTrigger: { trigger: root.current, start: "top bottom", end: "top 100px", scrub: 0.5 },
        }));
    });
  }, { scope: root });
  useGSAP(() => {
    gsap.matchMedia().add(MOTION_OK, () => {
      gsap.fromTo(".caption span", { yPercent: 105 }, { yPercent: 0, duration: 0.6, ease: "power3.out" });
    });
  }, { scope: root, dependencies: [open] });
  return (
    <section id="gallery" ref={root} className="screen gallery" data-snap aria-labelledby="gallery-title">
      <Title id="gallery-title">Come on in</Title>
      <div className="panels">
        {SHOTS.map((s, i) => (
          <button key={s.name} type="button" className="panel" aria-pressed={open === i}
            onClick={() => setOpen(i)} onPointerEnter={(e) => e.pointerType === "mouse" && setOpen(i)} onFocus={() => setOpen(i)}>
            <Pic {...s} sizes="(max-width:767px) 100vw, 60vw" />
            <span className="sr">{s.title}</span>
          </button>
        ))}
      </div>
      <p className="caption" aria-live="polite"><span>{SHOTS[open].title}</span></p>
      <Edge shape="banquette" color="var(--rose)" />
    </section>
  );
}
