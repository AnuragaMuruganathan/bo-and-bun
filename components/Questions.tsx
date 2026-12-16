"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { FAQ } from "@/lib/content";
import { gsap, MOTION_OK, ScrollTrigger, SplitText, useGSAP } from "@/lib/motion";
import { headerHeight, jumpTo, topOf } from "@/lib/scroll";
import { Edge } from "./Edge";
import { Ext } from "./Ext";
import { Title } from "./Title";

// Keep in step with the .asks rule in globals.css: the section is held only where it fits the window.
const HELD = `${MOTION_OK} and (min-height: 640px)`;
const LAST = FAQ.length - 1;

/** The dividing line, with a soft point that leans toward the chosen question. */
const divider = (y: number, h: number) => {
  const c = (v: number) => Math.min(Math.max(v, 0), h).toFixed(1);
  return `M33,0 V${c(y - 46)} C33,${c(y - 18)} 1,${c(y - 14)} 1,${y.toFixed(1)} C1,${c(y + 14)} 33,${c(y + 18)} 33,${c(y + 46)} V${h}`;
};

/** One held screen. Every question has its own stretch of scroll, and its own ScrollTrigger that opens it. */
export function Questions() {
  const [i, setI] = useState(0);
  const root = useRef<HTMLElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const line = useRef<SVGSVGElement>(null);
  const at = useRef({ y: -1 });
  const was = useRef(0);

  const held = () => window.matchMedia(HELD).matches;
  const step = () => (root.current!.offsetHeight - (root.current!.firstElementChild as HTMLElement).offsetHeight) / LAST;
  const draw = useCallback(() => {
    const svg = line.current;
    if (svg?.clientHeight) svg.firstElementChild!.setAttribute("d", divider(at.current.y, svg.clientHeight));
  }, []);
  /** Where the point sits for a place in the list. 1.5 is halfway between the second and third question. */
  const spot = useCallback((p: number) => {
    const top = line.current!.getBoundingClientRect().top;
    const mid = (k: number) => { const r = tabs.current[k]!.getBoundingClientRect(); return r.top + r.height / 2 - top; };
    const k = Math.min(Math.floor(p), LAST - 1);
    return gsap.utils.interpolate(mid(k), mid(k + 1), gsap.parseEase("power2.inOut")(p - k)) as number;
  }, []);

  useGSAP(() => {
    gsap.matchMedia().add(HELD, () => {
      let jumping = false;
      const start = (k: number) => () => `top+=${k * step()} ${headerHeight()}px`;
      FAQ.forEach((_, k) => {
        ScrollTrigger.create({
          trigger: root.current, start: start(k - 0.5), end: start(k + 0.5),
          onToggle: (s) => { if (s.isActive && !jumping) setI(k); },
        });
      });
      const move = (s: ScrollTrigger) => gsap.to(at.current, { y: spot(s.progress * LAST), duration: 0.5, ease: "power3.out", overwrite: true, onUpdate: draw });
      ScrollTrigger.create({ trigger: root.current, start: start(0), end: start(LAST), onUpdate: move });

      const onJump = (e: Event) => {
        jumping = true;
        const k = Math.round(((e as CustomEvent<number>).detail - topOf(root.current!)) / step());
        setI(gsap.utils.clamp(0, LAST, k));
      };
      const onLanded = () => { jumping = false; };
      window.addEventListener("jump", onJump);
      window.addEventListener("landed", onLanded);
      return () => { window.removeEventListener("jump", onJump); window.removeEventListener("landed", onLanded); };
    });
  }, { scope: root });

  // The answer's lines come in from the side the reader is scrolling from.
  useGSAP(() => {
    const dir = Math.sign(i - was.current);
    was.current = i;
    if (!dir) return;
    gsap.matchMedia().add(MOTION_OK, () => {
      const split = SplitText.create(root.current!.querySelector(".answer p"), { type: "lines", mask: "lines" });
      gsap.from(split.lines, { yPercent: 105 * dir, duration: 0.6, stagger: 0.06 * dir, ease: "power3.out", onComplete: () => split.revert() });
      return () => split.revert();
    });
  }, { scope: root, dependencies: [i], revertOnUpdate: true });

  useEffect(() => {
    const svg = line.current!;
    // On wide screens the answer sits level with its question, as far as the column allows.
    const place = () => {
      const p = svg.nextElementSibling as HTMLElement;
      const room = p.parentElement!.clientHeight - p.offsetHeight - (p.nextElementSibling as HTMLElement).offsetHeight - 24;
      gsap.set(p, { y: svg.clientHeight ? gsap.utils.clamp(0, Math.max(0, room), spot(i) - 40) : 0 });
    };
    place();
    const still = at.current.y < 0 || !window.matchMedia(MOTION_OK).matches;
    if (still) { at.current.y = spot(i); draw(); }
    else if (!held()) gsap.to(at.current, { y: spot(i), duration: 0.9, ease: "elastic.out(1, .75)", overwrite: true, onUpdate: draw });
    const ro = new ResizeObserver(() => { if (!gsap.isTweening(at.current)) { at.current.y = spot(i); draw(); place(); } });
    ro.observe(svg);
    return () => ro.disconnect();
  }, [i, draw, spot]);

  const choose = (k: number) => (held() ? jumpTo(topOf(root.current!) + Math.round(k * step()), 0.8) : setI(k));
  const onKey = (e: React.KeyboardEvent) => {
    const by = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (!by) return;
    e.preventDefault();
    const k = (i + by + FAQ.length) % FAQ.length;
    choose(k);
    tabs.current[k]?.focus({ preventScroll: true });
  };
  return (
    <section id="questions" ref={root} className="asks" data-snap={FAQ.length} aria-labelledby="q-title">
      <div className="screen questions">
        <Title id="q-title">Good to know</Title>
        <div className="qlist" role="tablist" aria-orientation="vertical" aria-labelledby="q-title" onKeyDown={onKey}>
          {FAQ.map((f, k) => (
            <button key={f.q} type="button" role="tab" id={`q-${k}`} aria-selected={k === i} aria-controls="answer" tabIndex={k === i ? 0 : -1}
              ref={(el) => { tabs.current[k] = el; }} onClick={() => choose(k)}>{f.q}</button>
          ))}
        </div>
        <div id="answer" className="answer" role="tabpanel" aria-labelledby={`q-${i}`}>
          <svg ref={line} className="divider" aria-hidden="true" focusable="false"><path d="" fill="none" stroke="currentColor" strokeWidth="2" /></svg>
          <p key={i}>{FAQ[i].a}</p>
          <Ext href="https://eatcompany.co/boandbun/faq" className="link">More questions</Ext>
        </div>
      </div>
      <Edge shape="bowl" color="var(--green)" />
    </section>
  );
}
