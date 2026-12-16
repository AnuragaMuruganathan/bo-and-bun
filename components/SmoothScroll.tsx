"use client";
import { useEffect } from "react";
import Lenis from "lenis";
import { gsap, ScrollTrigger } from "@/lib/motion";
import { headerHeight, setScroller, topOf } from "@/lib/scroll";

export function SmoothScroll() {
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lenis = reduced ? null : new Lenis({ lerp: 0.11, wheelMultiplier: 1 });
    const tick = (t: number) => lenis?.raf(t * 1000);
    if (lenis) {
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
    }

    const go = (y: number, duration = 1.1, done?: () => void) => {
      window.dispatchEvent(new CustomEvent("jump", { detail: y }));
      const land = () => { window.dispatchEvent(new Event("landed")); done?.(); };
      if (lenis) lenis.scrollTo(y, { duration, easing: (t) => 1 - Math.pow(1 - t, 4), lock: true, force: true, onComplete: land });
      else { window.scrollTo(0, y); land(); }
    };
    setScroller(go);

    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const a = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
      const el = a && document.getElementById(a.hash.slice(1));
      if (!a || !el) return;
      e.preventDefault();
      history.pushState(null, "", a.hash);
      go(a.hash === "#main" ? 0 : topOf(el), undefined, () => {
        el.setAttribute("tabindex", "-1");
        el.focus({ preventScroll: true });
      });
    };
    document.addEventListener("click", onClick);

    // When a wheel or trackpad gesture ends between two sections, carry on the way it was
    // heading and land on the next one exactly. Any new input takes over immediately.
    let timer = 0;
    let dir = 1;
    const fine = window.matchMedia("(min-width: 1024px) and (pointer: fine)");
    const settle = () => {
      if (!lenis || !fine.matches || lenis.isLocked) return;
      const view = window.innerHeight - headerHeight();
      const points: number[] = [];
      for (const s of document.querySelectorAll<HTMLElement>("[data-snap]")) {
        const stops = Number(s.dataset.snap) || 1;
        const extra = s.offsetHeight - view;
        const held = stops > 1 && extra > view / 2; // a held section has several places to rest
        if (!held && extra > 2) return; // content taller than the window: leave scrolling free
        const y = topOf(s);
        points.push(y);
        if (held) for (let k = 1; k < stops; k++) points.push(Math.round(y + (extra * k) / (stops - 1)));
      }
      const y = lenis.targetScroll;
      if (points.some((p) => Math.abs(p - y) < 3)) return;
      const next = dir > 0 ? points.find((p) => p > y) : points.findLast((p) => p < y);
      if (next === undefined) return;
      const duration = gsap.utils.clamp(0.6, 1.3, Math.abs(next - window.scrollY) / 700);
      lenis.scrollTo(next, { duration, easing: (t) => 1 - Math.pow(1 - t, 3) });
    };
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || !e.deltaY) return;
      dir = Math.sign(e.deltaY);
      clearTimeout(timer);
      timer = window.setTimeout(settle, 220);
    };
    window.addEventListener("wheel", onWheel, { passive: true });

    // Land deep links exactly once fonts have settled the layout.
    document.fonts.ready.then(() => {
      ScrollTrigger.refresh();
      const el = location.hash && document.getElementById(location.hash.slice(1));
      if (el) lenis ? lenis.scrollTo(topOf(el), { immediate: true }) : window.scrollTo(0, topOf(el));
    });

    return () => {
      clearTimeout(timer);
      setScroller();
      document.removeEventListener("click", onClick);
      window.removeEventListener("wheel", onWheel);
      gsap.ticker.remove(tick);
      lenis?.destroy();
    };
  }, []);
  return null;
}
