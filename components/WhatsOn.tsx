"use client";
import { useRef } from "react";
import { BRUNCH_BOOK } from "@/lib/content";
import { gsap, MOTION_OK, morphIn, thicken, useGSAP } from "@/lib/motion";
import { BUN, RECT } from "@/lib/shapes";
import { ClipShape } from "./ClipShape";
import { Edge } from "./Edge";
import { Ext } from "./Ext";
import { Pic } from "./Pic";
import { Title } from "./Title";

export function WhatsOn() {
  const root = useRef<HTMLElement>(null);
  useGSAP(() => {
    gsap.matchMedia().add(MOTION_OK, () => {
      // A single bun puffs up into the full photo.
      morphIn(root.current!.querySelector(".bao")!, "bun", BUN, RECT, root.current!);
      gsap.fromTo(".bao img", { scale: 1.3 }, { scale: 1, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "top 100px", scrub: 0.5 } });
      gsap.from(".flow dd", {
        opacity: 0, y: 24, duration: 0.8, stagger: 0.12, ease: "power3.out", clearProps: "transform,opacity",
        scrollTrigger: { trigger: root.current, start: "top 40%", once: true },
      });
      thicken(".flow dd", 700, { stagger: 0.12, clearProps: "fontWeight", scrollTrigger: { trigger: root.current, start: "top 40%", once: true } });
    });
  }, { scope: root });
  return (
    <section id="whats-on" ref={root} className="screen on" data-snap aria-labelledby="on-title">
      <ClipShape id="bun" d={BUN} />
      <div className="bao">
        <Pic name="bao" widths={[600, 1066]} w={1066} h={1600} sizes="(max-width:767px) 100vw, 40vw" pos="50% 78%"
          alt="A hand lifting a pork belly bao bun from a bamboo steamer, with an espresso martini behind" />
      </div>
      <div className="on-text">
        <Title id="on-title">What’s On</Title>
        <article>
          <h3>Boozy Sunday Brunch</h3>
          <p className="when">Sundays, 11 am to 3 pm. 330K++ per person.</p>
          <p>Unlimited starters and steamed buns, plus two brunch-only mains.</p>
          <dl className="flow">
            <div><dt>Free-flow cocktails</dt><dd>550K++</dd></div>
            <div><dt>Free-flow wine</dt><dd>675K++</dd></div>
            <div><dt>Both</dt><dd>875K++</dd></div>
          </dl>
          <Ext href={BRUNCH_BOOK} className="btn btn-black">Reserve Brunch</Ext>
        </article>
        <article>
          <h3>Happy Hour</h3>
          <p className="when">Daily, 3 to 6 pm. Buy one, get one.</p>
          <a href="#menu" data-menu="cocktails" className="btn btn-line">See the Cocktails</a>
        </article>
      </div>
      <Edge shape="lamps" color="var(--green-2)" />
    </section>
  );
}
