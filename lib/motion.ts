"use client";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { MorphSVGPlugin } from "gsap/MorphSVGPlugin";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, MorphSVGPlugin, SplitText, useGSAP);
export const MOTION_OK = "(prefers-reduced-motion: no-preference)";
export { gsap, ScrollTrigger, SplitText, useGSAP };

/**
 * Thicken text from hairline to its final weight. The weight moves in three steps: a continuous value makes the
 * browser build a new font instance on every frame, which costs far more than the eye can see.
 */
export const thicken = (targets: gsap.TweenTarget, to: number, vars: gsap.TweenVars = {}) =>
  gsap.fromTo(targets, { fontWeight: 100 }, { fontWeight: to, duration: 0.6, ease: "steps(3)", ...vars });

/**
 * Scrub a photo's outline from one silhouette to another as its section arrives. `id` names a <ClipShape>.
 * Both outlines must have the same commands in the same order. Once the morph is finished the clip is dropped, so the photo rests on its plain CSS shape at any size.
 */
export function morphIn(el: HTMLElement, id: string, from: string, to: string, trigger: Element, start = "top 90%") {
  const path = document.getElementById(`${id}-path`);
  if (!path) return;
  const url = `url(#${id})`;
  gsap.set(path, { attr: { d: from } });
  gsap.set(el, { clipPath: url });
  gsap.to(path, {
    attr: { d: to },
    ease: "power1.inOut",
    scrollTrigger: { trigger, start, end: "top 100px", scrub: 0.5 },
    onUpdate() { el.style.clipPath = this.progress() < 1 ? url : ""; },
  });
}

/**
 * A highlight that flows between items: the edge facing the new item leaves first and the far edge catches up,
 * so it stretches and re-forms instead of jumping. The element covers its parent and is cut down by CSS variables.
 */
export function flowTo(pill: HTMLElement | null, item: HTMLElement | null | undefined, instant?: boolean) {
  if (!pill) return;
  const box = pill.offsetParent as HTMLElement | null;
  if (!box) return;
  if (!item) { gsap.to(pill, { opacity: 0, duration: 0.2, overwrite: "auto" }); return; }
  const w = pill.offsetWidth, h = pill.offsetHeight;
  const next = {
    "--t": item.offsetTop, "--l": item.offsetLeft,
    "--b": h - item.offsetTop - item.offsetHeight, "--r": w - item.offsetLeft - item.offsetWidth,
  };
  const hidden = gsap.getProperty(pill, "opacity") === 0;
  const still = instant || hidden || !window.matchMedia(MOTION_OK).matches;
  gsap.to(pill, { opacity: 1, duration: still ? 0 : 0.2, overwrite: "auto" });
  for (const [k, v] of Object.entries(next)) {
    const now = parseFloat(pill.style.getPropertyValue(k)) || 0;
    gsap.to(pill, { [k]: `${v}px`, duration: still ? 0 : v < now ? 0.26 : 0.52, ease: v < now ? "power2.out" : "power3.out", overwrite: "auto" });
  }
}
