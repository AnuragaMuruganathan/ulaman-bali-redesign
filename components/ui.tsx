"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { nav } from "@/lib/data";

export const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

export const Arrow = () => (
  <svg className="arrow" viewBox="0 0 18 18" width="18" height="18" aria-hidden="true">
    <path d="M3 9h11M9.5 4.5 14 9l-4.5 4.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export function Go({ href, children, solid }: { href: string; children: React.ReactNode; solid?: boolean }) {
  const out = href.startsWith("http");
  return (
    <a className={solid ? "btn solid" : "btn"} href={href} {...(out ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
      <span>{children}</span><Arrow />
    </a>
  );
}

/* A pill that slides and stretches to the chosen option */
export function Segments<T extends string>({ items, value, onPick, label }: { items: readonly T[]; value: T; onPick: (v: T) => void; label: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const place = useCallback(() => {
    const b = ref.current?.querySelector<HTMLElement>("[aria-pressed=true]"), p = ref.current?.querySelector<HTMLElement>(".pill");
    if (b && p) gsap.to(p, { x: b.offsetLeft, width: b.offsetWidth, duration: calm() ? 0 : 0.45, ease: "power3.out" });
  }, []);
  useEffect(() => {
    place();
    document.fonts?.ready.then(place);
    addEventListener("resize", place);
    return () => removeEventListener("resize", place);
  }, [value, place]);
  return (
    <div className="segments" role="group" aria-label={label} ref={ref}>
      <span className="pill" aria-hidden="true" />
      {items.map((t) => <button key={t} type="button" aria-pressed={t === value} onClick={() => onPick(t)}>{t}</button>)}
    </div>
  );
}

export function Header({ active }: { active: string }) {
  const [open, setOpen] = useState(false);
  const bar = useRef<HTMLElement>(null);
  useEffect(() => {
    const p = bar.current?.querySelector<HTMLElement>(".navpill"), a = bar.current?.querySelector<HTMLElement>(`nav.wide a[href="#${active}"]`);
    if (!p) return;
    if (a) gsap.to(p, { x: a.offsetLeft, width: a.offsetWidth, opacity: 1, duration: calm() ? 0 : 0.5, ease: "power3.out" });
    else gsap.to(p, { opacity: 0, duration: 0.2 });
  }, [active]);
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setOpen(false); bar.current?.querySelector<HTMLElement>(".burger")?.focus(); }
    };
    addEventListener("keydown", k);
    document.documentElement.classList.add("locked");
    return () => { removeEventListener("keydown", k); document.documentElement.classList.remove("locked"); };
  }, [open]);
  return (
    <header ref={bar} className={open ? "bar open" : "bar"}>
      <a href="#top" className="logo" aria-label="Ulaman, back to top" onClick={() => setOpen(false)}>
        <Image src="/img/logo.svg" width={64} height={58} alt="Ulaman" loading="eager" />
      </a>
      <nav className="wide" aria-label="Main">
        <span className="navpill" aria-hidden="true" />
        {nav.map(([t, id]) => <a key={id} href={`#${id}`} aria-current={active === id ? "true" : undefined}>{t}</a>)}
      </nav>
      <a className="btn solid small" href="#book" onClick={() => setOpen(false)}><span>Book Your Stay</span></a>
      <button type="button" className="burger" aria-expanded={open} aria-controls="menu" aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)}><i /><i /></button>
      <div id="menu" className="menu" inert={!open}>
        <nav aria-label="Mobile">
          {nav.map(([t, id], i) => <a key={id} href={`#${id}`} style={{ transitionDelay: open ? `${80 + i * 35}ms` : "0ms" }} onClick={() => setOpen(false)}>{t}</a>)}
        </nav>
      </div>
    </header>
  );
}
