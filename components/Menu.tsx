"use client";
import { useEffect, useRef, useState } from "react";
import { MENU, type Tag } from "@/lib/content";
import { flowTo, gsap, MOTION_OK, thicken, useGSAP } from "@/lib/motion";
import { VESSEL } from "@/lib/shapes";
import { ClipShape } from "./ClipShape";
import { Edge } from "./Edge";
import { Pic } from "./Pic";
import { Title } from "./Title";

const photo = (id: string) => `/img/menu-${id}.webp`;

const TAGS: Record<Tag, { label: string; d: string }> = {
  r: { label: "Recommended", d: "M8 1.2l2 4.3 4.7.6-3.5 3.2.9 4.7L8 11.700l-4.100 2.300.9-4.700L1.300 6.100 6 5.500z" },
  v: { label: "Vegetarian", d: "M14 2C6 2 2.500 5.500 2.500 10c0 1 .3 2 .7 2.700C5 9 8 7 11 6 8 8 5.500 10.500 4 14.500h1.300l.7-1.600C11.500 13.500 14.500 9.500 14 2z" },
  s: { label: "Spicy", d: "M11.500 1.200c.2 1.100-.1 2-.8 2.600 1.500.5 2.300 1.700 2.200 3.200C12.700 11 8.500 14.500 2 14.600 6 13 7.500 10.500 7.600 7c0-1.800 1-3 2.300-3.300.5-.6.600-1.300.300-2z" },
};
const Mark = ({ t, text }: { t: Tag; text?: boolean }) => (
  <span className={`mark mark-${t}`}>
    <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><path d={TAGS[t].d} fill="currentColor" /></svg>
    <span className={text ? undefined : "sr"}>{TAGS[t].label}</span>
  </span>
);

export function Menu() {
  const root = useRef<HTMLElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const pill = useRef<HTMLSpanElement>(null);
  const [i, setI] = useState(0);
  const [seen, setSeen] = useState<number[]>([0]); // photos are only fetched for pages that get opened
  const cat = MENU[i];

  useEffect(() => {
    const open = (id: string | null) => {
      const k = MENU.findIndex((m) => m.id === id);
      if (k >= 0) setI(k);
    };
    open(new URLSearchParams(location.search).get("menu"));
    const onOpen = (e: MouseEvent) => {
      const id = (e.target as Element).closest<HTMLElement>("[data-menu]")?.dataset.menu;
      if (id) open(id);
    };
    document.addEventListener("click", onOpen);
    return () => document.removeEventListener("click", onOpen);
  }, []);

  useEffect(() => setSeen((s) => (s.at(-1) === i ? s : [...s.filter((k) => k !== i), i])), [i]);

  useEffect(() => {
    const list = pill.current?.parentElement;
    flowTo(pill.current, tabs.current[i]);
    if (list) list.dataset.pill = "";
    const ro = new ResizeObserver(() => flowTo(pill.current, tabs.current[i], true));
    if (list) ro.observe(list);
    return () => ro.disconnect();
  }, [i]);

  const pick = (k: number, focus?: boolean) => {
    setI(k);
    const u = new URL(location.href);
    u.searchParams.set("menu", MENU[k].id);
    history.replaceState(history.state, "", u);
    const t = tabs.current[k];
    if (focus) t?.focus({ preventScroll: true });
    const list = t?.parentElement;
    if (t && list) list.scrollTo({ left: t.offsetLeft - 20, behavior: "smooth" });
  };
  const onKey = (e: React.KeyboardEvent) => {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    pick((i + step + MENU.length) % MENU.length, true);
  };

  useGSAP(() => {
    gsap.matchMedia().add(MOTION_OK, () => {
      gsap.from(".dish", { autoAlpha: 0, y: 22, duration: 0.5, stagger: 0.035, ease: "power3.out", clearProps: "all" });
      thicken(".price", 600, { stagger: 0.035, clearProps: "fontWeight" });
    });
  }, { scope: root, dependencies: [i], revertOnUpdate: true });

  // The window re-forms into the vessel this page is served in, while the new photo settles in behind it.
  const shape = useRef(VESSEL[cat.id]);
  useGSAP(() => {
    const next = VESSEL[cat.id];
    if (shape.current === next) return;
    shape.current = next;
    const calm = !window.matchMedia(MOTION_OK).matches;
    gsap.to("#vessel-path", { morphSVG: { shape: next, map: "position" }, duration: calm ? 0 : 0.95, ease: "power3.inOut", overwrite: true });
  }, { scope: root, dependencies: [i] });
  useGSAP(() => {
    if (seen.length < 2) return;
    gsap.matchMedia().add(MOTION_OK, () => {
      gsap.fromTo(".vessel img:last-child", { opacity: 0, scale: 1.22 }, { opacity: 1, scale: 1, duration: 0.95, ease: "power3.inOut" });
    });
  }, { scope: root, dependencies: [seen] });

  useGSAP(() => {
    gsap.matchMedia().add(`${MOTION_OK} and (min-width: 1200px)`, () => {
      gsap.fromTo(".vessel", { yPercent: 26, rotation: 5 }, {
        yPercent: 0, rotation: 0, ease: "power1.out",
        scrollTrigger: { trigger: root.current, start: "top bottom", end: "top 100px", scrub: 0.5 },
      });
    });
  }, { scope: root });

  return (
    <section id="menu" ref={root} className="screen menu" data-snap aria-labelledby="menu-title">
      <div className="menu-side">
        <Title id="menu-title">Menu</Title>
        <div className="tabs" role="tablist" aria-label="Menu categories" onKeyDown={onKey} data-lenis-prevent-touch>
          <span ref={pill} className="pill" aria-hidden="true" />
          {MENU.map((m, k) => (
            <button key={m.id} type="button" role="tab" id={`tab-${m.id}`} aria-controls="menu-panel" aria-selected={k === i}
              tabIndex={k === i ? 0 : -1} ref={(el) => { tabs.current[k] = el; }} onClick={() => pick(k)}
              onPointerEnter={() => { new Image().src = photo(m.id); }}>
              {m.label}
            </button>
          ))}
        </div>
      </div>
      <div className="menu-main">
        <div id="menu-panel" role="tabpanel" aria-labelledby={`tab-${cat.id}`} className="dishes" data-few={cat.items.length < 6 || undefined} key={cat.id}>
          {cat.items.map((d) => (
            <div className="dish" key={d.n}>
              <h3>
                {d.n.slice(0, d.n.lastIndexOf(" ") + 1)}
                <span className="keep">{d.n.slice(d.n.lastIndexOf(" ") + 1)} {d.t?.map((t) => <Mark key={t} t={t} />)}</span>
              </h3>
              <span className="price">{d.p}</span>
              {d.d && <p>{d.d}</p>}
            </div>
          ))}
        </div>
        <div className="menu-foot">
          <p>{cat.note && <><strong>{cat.note}</strong> </>}Prices in thousand rupiah, plus 10% tax and 6% service.</p>
          <p className="legend"><Mark t="r" text /><Mark t="v" text /><Mark t="s" text /></p>
          <p className="pdfs">
            Full menu PDFs: <a href="/menus/boandbun.pdf" target="_blank">Food</a> <a href="/menus/boandbun-drinks.pdf" target="_blank">Drinks</a> <a href="/menus/boandbun-kids.pdf" target="_blank">Kids</a>
          </p>
        </div>
      </div>
      <ClipShape id="vessel" d={VESSEL[MENU[0].id]} />
      <div className="vessel">
        {seen.map((k) => (
          <img key={MENU[k].id} src={photo(MENU[k].id)} width={480} height={768} alt={k === i ? MENU[k].alt : ""} loading="lazy" decoding="async" />
        ))}
      </div>
      <div className="menu-wide">
        <Pic name="pho" widths={[640, 1200]} w={1200} h={900} sizes="100vw" pos="64% 50%" alt="Red chopsticks lifting rice noodles from a blue bowl of beef phở" />
      </div>
      <Edge shape="bowl" color="#0b0807" />
    </section>
  );
}
