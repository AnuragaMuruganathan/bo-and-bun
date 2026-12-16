"use client";
import { useRef } from "react";
import { BOOK, GOFOOD, MAP, PHONE, WHATSAPP } from "@/lib/content";
import { gsap, MOTION_OK, morphIn, useGSAP } from "@/lib/motion";
import { ajar, arch, RECT } from "@/lib/shapes";
import { ClipShape } from "./ClipShape";
import { Ext } from "./Ext";
import { Hours } from "./Hours";
import { Pic } from "./Pic";
import { Title } from "./Title";

const EATCO: [string, string][] = [
  ["About", "/corporate/about"], ["Events", "/events"], ["News", "/news"], ["Jobs", "/jobs"], ["Contact", "/contact"],
];

export function FindUs() {
  const root = useRef<HTMLElement>(null);
  useGSAP(() => {
    gsap.matchMedia().add(MOTION_OK, () => {
      // The door stands ajar, then opens onto the room.
      const door = root.current!.querySelector<HTMLElement>(".way-in")!;
      morphIn(door, "way-in", ajar(door), arch(door), root.current!, "top 75%");
      gsap.fromTo(".way-in img", { scale: 1.35 }, { scale: 1, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "top 100px", scrub: 0.5 } });
      // Walk down the street: 20, 22, 24, and here it is.
      const walk = gsap.timeline({ scrollTrigger: { trigger: root.current, start: "top 60%", once: true } });
      gsap.set(".roll", { yPercent: 300 });
      [200, 100, 0].forEach((y, k) => walk.to(".roll", { yPercent: y, duration: 0.42 + k * 0.16, ease: k === 2 ? "back.out(1.3)" : "power2.inOut" }));
      gsap.from(".reach li, .find .row", {
        autoAlpha: 0, y: 26, duration: 0.7, stagger: 0.07, ease: "power3.out", clearProps: "all",
        scrollTrigger: { trigger: root.current, start: "top 45%", once: true },
      });
    });
  }, { scope: root });
  return (
    <section id="find-us" ref={root} className="screen find" data-snap aria-labelledby="find-title">
      <ClipShape id="way-in" d={RECT} />
      <div className="find-main">
        <div className="sign">
          <Title id="find-title">Jl. Raya <br />Basangkasa</Title>
          <p className="num">
            <span className="sr">No. 26</span>
            <span aria-hidden="true">2<span className="digit"><span className="roll"><i>0</i><i>2</i><i>4</i>6</span></span></span>
          </p>
          <p className="town">Seminyak, Bali</p>
        </div>
        <div className="way-in">
          <Pic name="evening" widths={[640, 1000]} w={1000} h={666} sizes="(max-width:899px) 100vw, 75vw" pos="37% 50%"
            alt="The Bo & Bun dining room full of guests in the evening" />
        </div>
        <div className="find-info">
          <Hours />
          <ul className="reach">
            <li><a href={PHONE}><b>Call</b> 0859-3549-3484</a></li>
            <li><Ext href={WHATSAPP}><b>Message</b> WhatsApp</Ext></li>
            <li><a href="mailto:hungry@eatcompany.co"><b>Write</b> hungry@eatcompany.co</a></li>
            <li><Ext href={GOFOOD}><b>Eat at home</b> GoFood or takeaway</Ext></li>
          </ul>
          <div className="row">
            <Ext href={BOOK} className="btn btn-gold">Book a Table</Ext>
            <Ext href={MAP} className="btn btn-line">Directions</Ext>
          </div>
        </div>
      </div>
      <footer className="footer">
        <a href="#top" aria-label="Bo & Bun, back to top"><img src="/img/logo-full.png" width={276} height={259} alt="" loading="lazy" /></a>
        <nav aria-label="Eat Company">
          <ul>
            {EATCO.map(([l, h]) => <li key={h}><a href={`https://eatcompany.co${h}`}>{l}</a></li>)}
            <li><Ext href="https://loyalty.eat-apps.com/">Gift Cards</Ext></li>
          </ul>
        </nav>
        <p><img src="/img/eatco.webp" width={60} height={60} alt="" loading="lazy" /> An Eat Company restaurant, Bali</p>
      </footer>
    </section>
  );
}
