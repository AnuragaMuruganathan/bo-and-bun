"use client";
import { useEffect, useRef } from "react";
import { CLOSE, LAST_ORDERS, OPEN, useBaliMinutes } from "@/lib/bali";
import { gsap, MOTION_OK, ScrollTrigger } from "@/lib/motion";
import { OpenNow } from "./OpenNow";

const along = (m: number) => (m - OPEN) / (CLOSE - OPEN);
const HAPPY = [along(15 * 60), along(18 * 60)];
const BASE = 30; // the line's resting height inside its 34px box

/** A flat line that rises over the present moment, and settles flat again at opening and closing time. */
const path = (x: number | null, w: number) => {
  if (x === null) return `M0,${BASE} H${w}`;
  const c = (v: number) => Math.min(Math.max(v, 0), w).toFixed(1);
  const top = (BASE - 18 * Math.min(1, Math.max(0, Math.min(x, w - x)) / 44)).toFixed(1);
  return `M0,${BASE} H${c(x - 44)} C${c(x - 18)},${BASE} ${c(x - 16)},${top} ${x.toFixed(1)},${top} C${c(x + 16)},${top} ${c(x + 18)},${BASE} ${c(x + 44)},${BASE} H${w}`;
};
const time = (m: number) => `${((Math.floor(m / 60) + 11) % 12) + 1}:${String(m % 60).padStart(2, "0")} ${m < 720 ? "am" : "pm"}`;

/** The restaurant's day, drawn to scale. The time in Bali travels along it from opening to now. */
export function Hours() {
  const m = useBaliMinutes();
  const root = useRef<HTMLDivElement>(null);
  const at = useRef({ p: 0 });
  const open = m !== null && m >= OPEN;

  useEffect(() => {
    const el = root.current!;
    const svg = el.querySelector("svg")!;
    const [gone, happy] = svg.querySelectorAll("clipPath rect");
    const draw = () => {
      const w = svg.clientWidth;
      const x = at.current.p * w;
      const d = path(open ? x : null, w);
      svg.querySelectorAll("path").forEach((p) => p.setAttribute("d", d));
      gone.setAttribute("width", String(open ? x : 0));
      happy.setAttribute("x", String(HAPPY[0] * w));
      happy.setAttribute("width", String((HAPPY[1] - HAPPY[0]) * w));
      const now = el.querySelector<HTMLElement>(".now");
      if (!now) return;
      const left = gsap.utils.clamp(0, w - now.offsetWidth, x - now.offsetWidth / 2);
      now.style.transform = `translateX(${left}px)`;
      // The end labels make room when the present time is close to them.
      const [from, to] = el.querySelectorAll<HTMLElement>(".below > :not(.now)");
      from.dataset.hide = String(left < from.offsetWidth + 14);
      to.dataset.hide = String(left + now.offsetWidth > w - to.offsetWidth - 14);
    };
    const ro = new ResizeObserver(draw);
    ro.observe(svg);
    let st: ScrollTrigger | undefined;
    if (open) {
      const go = (duration: number) => gsap.to(at.current, { p: along(m!), duration, ease: "power3.inOut", overwrite: true, onUpdate: draw });
      if (!window.matchMedia(MOTION_OK).matches) go(0);
      else st = ScrollTrigger.create({ trigger: el, start: "top 92%", once: true, onEnter: () => go(at.current.p ? 0.6 : 1.8) });
    }
    draw();
    return () => { ro.disconnect(); st?.kill(); };
  }, [m, open]);

  return (
    <div ref={root} className="hours">
      <h3><OpenNow /></h3>
      <div className="marks above">
        <span style={{ left: `${HAPPY[0] * 100}%` }}>Happy hour <i>3 to 6 pm</i></span>
        <span className="end" style={{ right: `${(1 - along(LAST_ORDERS)) * 100}%` }}>Last orders <i>11:15 pm</i></span>
      </div>
      <svg aria-hidden="true" focusable="false">
        <clipPath id="gone"><rect y="-10" height="60" /></clipPath>
        <clipPath id="happy"><rect y="-10" height="60" /></clipPath>
        <path className="day" />
        <path className="gone" clipPath="url(#gone)" />
        <path className="happy" clipPath="url(#happy)" />
      </svg>
      <div className="marks below">
        <span>Daily from 11 am</span>
        {open && <span className="now">Now {time(m)}</span>}
        <span className="end">Midnight</span>
      </div>
    </div>
  );
}
