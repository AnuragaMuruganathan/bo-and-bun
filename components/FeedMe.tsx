"use client";
import { useRef } from "react";
import { BOOK, FEED_ME } from "@/lib/content";
import { gsap, MOTION_OK, morphIn, useGSAP } from "@/lib/motion";
import { OVAL, RECT } from "@/lib/shapes";
import { ClipShape } from "./ClipShape";
import { Edge } from "./Edge";
import { Ext } from "./Ext";
import { Pic } from "./Pic";
import { Title } from "./Title";

export function FeedMe() {
  const root = useRef<HTMLElement>(null);
  useGSAP(() => {
    gsap.matchMedia().add(MOTION_OK, () => {
      // One platter widens into the whole table, coming up out of the dark under the lamp.
      morphIn(root.current!.querySelector(".spread")!, "platter", OVAL, RECT, root.current!);
      gsap.from(".feed-text dl > div", {
        autoAlpha: 0, x: 60, duration: 0.8, stagger: 0.09, ease: "power3.out", clearProps: "all",
        scrollTrigger: { trigger: root.current, start: "top 45%", once: true },
      });
      gsap.fromTo(".spread img", { scale: 1.16, opacity: 0.28 }, {
        scale: 1, opacity: 1, ease: "none",
        scrollTrigger: { trigger: root.current, start: "top 85%", end: "top 5%", scrub: 0.5 },
      });
    });
  }, { scope: root });
  return (
    <section id="feed-me" ref={root} className="screen feed" data-snap aria-labelledby="feed-title">
      <ClipShape id="platter" d={OVAL} />
      <div className="spread">
        <Pic name="table" widths={[640, 1139]} w={1139} h={1400} sizes="(max-width:767px) 100vw, 52vw" pos="50% 62%"
          alt="A timber table covered in shared plates, including noodles, bao, rice paper rolls, fish cakes and dipping sauces" />
      </div>
      <div className="feed-text">
        <Title id="feed-title">Feed Me!</Title>
        <p className="lead">Let the kitchen fill the table. 475++ per person, for 4&nbsp;or&nbsp;more.</p>
        <dl>
          {FEED_ME.map((c) => (
            <div key={c.when}><dt>{c.when}</dt><dd>{c.what}</dd></div>
          ))}
        </dl>
        <div className="row"><Ext href={BOOK} className="btn btn-gold">Book for Your Group</Ext></div>
      </div>
      <Edge shape="doors" color="var(--red)" />
    </section>
  );
}
