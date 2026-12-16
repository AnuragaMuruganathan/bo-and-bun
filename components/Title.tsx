"use client";
import { useRef } from "react";
import { gsap, MOTION_OK, ScrollTrigger, SplitText, thicken, useGSAP } from "@/lib/motion";

/** Section heading. Its letters thicken from hairline to bold in a wave, once, as the section arrives. */
export function Title({ id, children }: { id: string; children: React.ReactNode }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useGSAP(() => {
    gsap.matchMedia().add(MOTION_OK, () => {
      const el = ref.current!;
      let split: SplitText | undefined;
      gsap.set(el, { opacity: 0 });
      ScrollTrigger.create({
        trigger: el, start: "top 80%", once: true,
        onEnter: () => {
          split = SplitText.create(el, { type: "lines,words,chars", linesClass: "t-line" });
          gsap.set(el, { opacity: 1 });
          const stagger = { amount: 0.5 };
          thicken(split.chars, 700, { stagger });
          gsap.fromTo(split.chars, { opacity: 0, yPercent: 24 }, {
            opacity: 1, yPercent: 0, duration: 0.95, ease: "power3.out", stagger,
            onComplete: () => split?.revert(),
          });
        },
      });
      return () => split?.revert();
    });
  }, { scope: ref });
  return <h2 id={id} ref={ref}>{children}</h2>;
}
