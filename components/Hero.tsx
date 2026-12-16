"use client";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { BOOK } from "@/lib/content";
import { Edge } from "./Edge";
import { Ext } from "./Ext";
import { Headline } from "./Headline";
import { OpenNow } from "./OpenNow";
import { Pic } from "./Pic";
import { warmPaint } from "@/lib/warm";

const LampScene = dynamic(() => import("./LampScene"), { ssr: false });

const hasWebGL = () => {
  try {
    const gl = document.createElement("canvas").getContext("webgl2");
    // Free the probe now. Left to garbage collection, its teardown blocks the page in the middle of a scroll.
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    return !!gl;
  } catch { return false; }
};

export function Hero() {
  const [env, setEnv] = useState<{ narrow: boolean; still: boolean } | null>(null);
  const [ready, setReady] = useState(false);
  const [night, setNight] = useState(true);
  const [warm, setWarm] = useState(true);

  useEffect(() => {
    if (!hasWebGL()) return;
    const n = window.matchMedia("(max-width: 767px)");
    const r = window.matchMedia("(prefers-reduced-motion: reduce)");
    const set = () => setEnv({ narrow: n.matches, still: r.matches });
    // Let the photo and headline paint before the 3D bundle loads.
    const idle = window.requestIdleCallback ?? ((cb: () => void) => window.setTimeout(cb, 200));
    const cancel = window.cancelIdleCallback ?? window.clearTimeout;
    const id = idle(() => {
      const photo = document.querySelector<HTMLImageElement>(".hero-room img");
      if (photo?.currentSrc) warmPaint(photo.currentSrc);
      set();
    }, { timeout: 1200 });
    n.addEventListener("change", set);
    r.addEventListener("change", set);
    return () => { cancel(id as number); n.removeEventListener("change", set); r.removeEventListener("change", set); };
  }, []);

  // The 3D lamps start dark and come on one by one, so the headline dims and lights up with them.
  const still = env?.still;
  useEffect(() => {
    if (!ready || still) return;
    setWarm(false);
    const id = setTimeout(() => setWarm(true), 750);
    return () => clearTimeout(id);
  }, [ready, still]);

  return (
    <section id="top" className="screen hero" data-snap aria-labelledby="hero-title">
      <div className="hero-room">
        <Pic name="room" widths={[960, 1920]} w={1920} h={1280} sizes="100vw" priority pos="35% 33%"
          alt="The Bo & Bun dining room, with arched windows, pendant lamps and rose velvet banquettes" />
        {env && (
          <div className="hero-canvas" data-ready={ready}>
            <LampScene {...env} night={night} onReady={() => setReady(true)} />
          </div>
        )}
      </div>
      <div className="hero-seat">
        <Headline run={ready} lit={night && warm} />
        <div className="hero-side">
          <p><OpenNow /><br />Seminyak, Bali</p>
          <div className="row">
            <Ext href={BOOK} className="btn btn-black">Book a Table</Ext>
            <a href="#menu" className="btn btn-line">Menu</a>
            {ready && (
              <button type="button" className="switch" role="switch" aria-checked={night} onClick={() => setNight((v) => !v)}>
                <i aria-hidden="true" />Lamps
              </button>
            )}
          </div>
        </div>
      </div>
      <Edge shape="windows" color="var(--green)" />
    </section>
  );
}
