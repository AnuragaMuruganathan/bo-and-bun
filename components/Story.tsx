"use client";
import { useRef } from "react";
import { gsap, MOTION_OK, morphIn, useGSAP } from "@/lib/motion";
import { arch, BELL } from "@/lib/shapes";
import { ClipShape } from "./ClipShape";
import { Edge } from "./Edge";
import { Ext } from "./Ext";
import { Pic } from "./Pic";
import { Title } from "./Title";

export function Story() {
  const root = useRef<HTMLElement>(null);
  useGSAP(() => {
    gsap.matchMedia().add(MOTION_OK, () => {
      // The hero's lamp bells open out into the dining room's arched windows.
      gsap.utils.toArray<HTMLElement>(".arch").forEach((el, i) => {
        morphIn(el, `arch-${i}`, BELL, arch(el), root.current!, `top ${92 - i * 8}%`);
        gsap.fromTo(el.querySelector("img"), { scale: 1.3 }, {
          scale: 1, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "top 100px", scrub: 0.5 },
        });
      });
    });
  }, { scope: root });

  return (
    <section id="about" ref={root} className="screen story" data-snap aria-labelledby="about-title">
      {[0, 1, 2].map((i) => <ClipShape key={i} id={`arch-${i}`} d={BELL} />)}
      <div className="story-text">
        <Title id="about-title">Vietnamese heart, French bistro</Title>
        <p>Flavours from across Asia, fresh local produce, and only the food our chefs love to eat. Since 2014.</p>
        <div className="row">
          <Ext href="https://www.instagram.com/boandbun/" className="link">Instagram</Ext>
          <Ext href="https://www.facebook.com/BoandBun" className="link">Facebook</Ext>
        </div>
      </div>
      <div className="arches">
        <div className="arch a1"><Pic name="mono" widths={[666]} w={666} h={1000} sizes="(max-width:767px) 30vw, 18vw" alt="Café tables and hanging plants in the dining room, in black and white" /></div>
        <div className="arch a2"><Pic name="dining" widths={[640, 1280]} w={1280} h={853} sizes="(max-width:767px) 70vw, 50vw" pos="46% 50%" alt="A full dining room at lunch, seen from the bar" /></div>
        <div className="arch a3"><Pic name="team" widths={[666]} w={666} h={1000} sizes="(max-width:767px) 30vw, 18vw" pos="94% 50%" alt="A bartender and a server smiling at the marble-topped bar" /></div>
      </div>
      <Edge shape="table" color="var(--plaster)" />
    </section>
  );
}
