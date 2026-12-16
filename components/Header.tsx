"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { BOOK, NAV } from "@/lib/content";
import { flowTo } from "@/lib/motion";
import { Ext } from "./Ext";

const Bars = () => <span className="bars" aria-hidden="true"><i /><i /><i /></span>;

export function Header() {
  const [active, setActive] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const line = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-50% 0px -49% 0px" },
    );
    document.querySelectorAll("main > section[id]").forEach((s) => io.observe(s));
    const wide = window.matchMedia("(min-width: 1160px)");
    const close = () => wide.matches && dialog.current?.close();
    wide.addEventListener("change", close);
    return () => { io.disconnect(); wide.removeEventListener("change", close); };
  }, []);

  // One gold line flows from link to link: to the one you point at, then back to where you are.
  const follow = useCallback((to?: Element | null, instant?: boolean) => {
    const a = to ?? list.current?.querySelector("[aria-current]");
    flowTo(line.current, a?.closest("li"), instant);
  }, []);
  useEffect(() => {
    follow();
    const ro = new ResizeObserver(() => follow(null, true));
    if (list.current) ro.observe(list.current);
    return () => ro.disconnect();
  }, [active, follow]);

  const links = (onClick?: () => void) =>
    NAV.map((n, i) => (
      <li key={n.id} style={{ "--i": i } as React.CSSProperties}>
        <a href={`#${n.id}`} aria-current={active === n.id ? "true" : undefined} onClick={onClick}>{n.label}</a>
      </li>
    ));

  return (
    <header className="header">
      <a href="#top" className="brand" aria-label="Bo & Bun, back to top" translate="no">
        <img src="/img/logo-wordmark.png" width={276} height={182} alt="" />
      </a>
      <nav className="nav" aria-label="Main">
        <ul ref={list} onPointerLeave={() => follow()}
          onPointerOver={(e) => { const a = (e.target as Element).closest("a"); if (a && e.pointerType === "mouse") follow(a); }}>
          {links()}
        </ul>
        <span ref={line} className="nav-line" aria-hidden="true" />
      </nav>
      <Ext href={BOOK} className="btn btn-gold header-book">Book a Table</Ext>
      <button className="burger" type="button" aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}>
        <Bars /><span className="sr">Open menu</span>
      </button>
      <dialog ref={dialog} className="sheet" aria-label="Site menu" data-lenis-prevent>
        <div className="sheet-top">
          <img src="/img/logo-wordmark.png" width={276} height={182} alt="" />
          <button type="button" className="burger" onClick={() => dialog.current?.close()}>
            <Bars /><span className="sr">Close menu</span>
          </button>
        </div>
        <ul>{links(() => dialog.current?.close())}</ul>
        <Ext href={BOOK} className="btn btn-gold">Book a Table</Ext>
      </dialog>
    </header>
  );
}
