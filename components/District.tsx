"use client";
import { useRef } from "react";
import { D1_BOOK } from "@/lib/content";
import { gsap, MOTION_OK, useGSAP } from "@/lib/motion";
import { Edge } from "./Edge";
import { Ext } from "./Ext";
import { Pic } from "./Pic";
import { Title } from "./Title";

export function District() {
  const root = useRef<HTMLElement>(null);
  useGSAP(() => {
    gsap.matchMedia().add(MOTION_OK, () => {
      gsap.set(".door", { autoAlpha: 1 });
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: root.current, start: "top 45%", end: "bottom bottom", scrub: 0.5 },
      });
      // Push the red door open, then walk through the frame into the bar.
      tl.fromTo(".door", { rotateY: -4 }, { rotateY: -106, duration: 5, ease: "power1.inOut" })
        .fromTo(".bar-photo img", { scale: 1.5, opacity: 0.32 }, { scale: 1.04, opacity: 1, duration: 8 }, 0.6)
        .fromTo(".doorway", { "--w": 0 }, { "--w": 1, duration: 4, ease: "power2.inOut" }, 4)
        .to(".door", { autoAlpha: 0, duration: 0.8 }, 4.6);
    });
  }, { scope: root });

  return (
    <section id="district-1" ref={root} className="district" data-snap={2} aria-labelledby="d1-title">
      <div className="screen district-in">
        <div className="district-text">
          <Title id="d1-title">Behind the red door, District&nbsp;1</Title>
          <p>Our speakeasy cocktail bar, right upstairs.</p>
          <p className="strong">Nightly, 5:30 pm to 1 am</p>
          <div className="row">
            <Ext href={D1_BOOK} className="btn btn-gold">Book on WhatsApp</Ext>
            <Ext href="https://eatcompany.co/district1" className="btn btn-line">Visit District 1</Ext>
          </div>
        </div>
        <div className="doorway">
          <div className="bar-photo">
            <Pic name="bar" widths={[800, 1600]} w={1600} h={1067} sizes="(max-width:767px) 100vw, 60vw" pos="46% 60%"
              alt="Two guests on a leather sofa in the dark green District 1 bar, under crystal wall lamps" />
          </div>
          <img className="door" src="/img/door.webp" width={680} height={1400} alt="" loading="lazy" decoding="async" />
        </div>
      </div>
      <Edge shape="bun" color="var(--gold)" />
    </section>
  );
}
