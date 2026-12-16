"use client";
import { useRef } from "react";
import { gsap, MOTION_OK, ScrollTrigger, useGSAP } from "@/lib/motion";

// Each shape is the next section's colour, drawn up from the bottom edge. t = 0 is flat, t = 1 is full height.
const domes = (stops: number[]) => (t: number) => {
  let d = "M0,100";
  for (let i = 1; i < stops.length; i++) {
    const y = 100 - 128 * t;
    d += ` C${stops[i - 1]},${y} ${stops[i]},${y} ${stops[i]},100`;
  }
  return `${d} H100 Z`;
};
const row = (n: number) => domes(Array.from({ length: n + 1 }, (_, i) => (i * 100) / n));
const SHAPES = {
  windows: row(5),
  table: row(1),
  bowl: (t: number) => `M0,100 V${100 - 96 * t} C14,${100 - 4 * t} 86,${100 - 4 * t} 100,${100 - 96 * t} V100 Z`,
  // two leaves closing over the last of the table
  doors: (t: number) => {
    const y = 100 - 100 * Math.min(1, t * 4);
    const x = 4 + 46 * t;
    return `M0,100 V${y} H${x} V100 H${100 - x} V${y} H100 V100 Z`;
  },
  bun: (t: number) => (window.innerWidth < 900 ? row(1)(t) : `${domes([0, 40])(t)}`),
  // the padded top of the velvet banquette, rising
  banquette: (t: number) => {
    const y = 100 - 78 * t;
    let d = `M0,100 V${y}`;
    for (let i = 0; i < 14; i++) d += ` C${(i * 100) / 14},${y - 18 * t} ${((i + 1) * 100) / 14},${y - 18 * t} ${((i + 1) * 100) / 14},${y}`;
    return `${d} V100 Z`;
  },
  lamps: row(3),
};

/** Sits on a section's bottom edge. Flat while the section is at rest, so a landed screen is never covered. */
export function Edge({ shape, color }: { shape: keyof typeof SHAPES; color: string }) {
  const ref = useRef<SVGSVGElement>(null);
  useGSAP(() => {
    gsap.matchMedia().add(MOTION_OK, () => {
      const path = ref.current!.firstElementChild!;
      const grow = gsap.parseEase("power2.out");
      const draw = (p: number) => path.setAttribute("d", p > 0.002 ? SHAPES[shape](grow(p)) : "");
      ScrollTrigger.create({
        trigger: ref.current!.parentElement, start: "bottom bottom", end: "bottom 30%",
        onUpdate: (s) => draw(s.progress), onRefresh: (s) => draw(s.progress),
      });
      return () => path.setAttribute("d", "");
    });
  }, { scope: ref });
  return (
    <svg ref={ref} className="edge" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      <path d="" fill={color} />
    </svg>
  );
}
