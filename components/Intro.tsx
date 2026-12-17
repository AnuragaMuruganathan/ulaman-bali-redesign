"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { setIntro } from "@/lib/intro";

/* Night: the logo grows from its base, drawn by CSS so it starts before any script has loaded.
   Dawn: the dark screen turns open like the hero's bamboo blind while the logo moves to its place in the bar.
   Any click, key or scroll goes straight to the opening. */
const SLATS = 14;
const OUTER = "M304 297L287 292C205 268 156 214 155 130C154 72 160 26 103 22", INNER = "M302 282C230 205 246 128 231 78C219 38 180 16 103 22";
const LETTERS = [[8, 72], [112, 60], [190, 84], [296, 78], [396, 84], [500, 70]];

export default function Intro() {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = root.current!, html = document.documentElement;
    if (html.dataset.intro !== "play") return;
    if (getComputedStyle(el).visibility === "hidden") { setIntro("done"); return; } // the page waited too long and has already shown itself
    let live = true, opened = false, tl: gsap.core.Timeline | undefined;
    const drawing = el.getAnimations({ subtree: true }).filter((a) => (a.effect as KeyframeEffect).target !== el);

    const open = (fast = false) => {
      if (!live) return;
      if (opened) { if (fast) tl?.timeScale(1.8); return; }
      opened = true;
      drawing.forEach((a) => a.finish());
      const mark = el.querySelector<HTMLElement>(".imark")!, from = mark.getBoundingClientRect(), to = document.querySelector(".logo img")!.getBoundingClientRect();
      setIntro("open");
      tl = gsap.timeline({ onComplete: () => setIntro("done") })
        .to(el.querySelectorAll(".islat"), { rotateY: -90, duration: 0.95, ease: "power2.inOut", stagger: { each: 0.035, from: "center" } }, 0)
        .to(el.querySelectorAll(".islat i"), { opacity: 1, duration: 0.45, ease: "power1.out", stagger: { each: 0.035, from: "center" } }, 0)
        .to(mark, { x: to.left - from.left, y: to.top - from.top, scale: to.width / from.width, duration: 1.1, ease: "power3.inOut" }, 0.05)
        .from(".bar > :not(.logo, .menu)", { opacity: 0, duration: 0.5, stagger: 0.08, ease: "none", clearProps: "opacity" }, 0.65);
      if (fast) tl.timeScale(1.8);
    };

    /* wait for the drawing, the fonts and the first photo, but never long */
    const photo = document.querySelector<HTMLImageElement>("#top .face img");
    const assets = Promise.all([document.fonts?.ready, photo?.decode().catch(() => {})]);
    const drawn = Promise.all(drawing.map((a) => a.finished)).then(() => new Promise((r) => setTimeout(r, 260)));
    Promise.all([drawn, Promise.race([assets, new Promise((r) => setTimeout(r, 3000))])]).then(() => open(), () => open());

    const skip = () => open(true), kinds = ["pointerdown", "wheel", "keydown", "touchmove"];
    kinds.forEach((k) => addEventListener(k, skip, { passive: true }));
    return () => { live = false; tl?.kill(); kinds.forEach((k) => removeEventListener(k, skip)); };
  }, []);

  return (
    <div className="intro" ref={root} aria-hidden="true">
      {Array.from({ length: SLATS }, (_, i) => <span className="islat" key={i} style={{ "--i": i } as React.CSSProperties}><i /></span>)}
      <svg className="imark" viewBox="0 0 574.527 519.456">
        <mask id="grow" maskUnits="userSpaceOnUse" x="0" y="0" width="575" height="520">
          <g fill="none" stroke="#fff" strokeWidth="31">
            {[OUTER, INNER].map((d, i) => [undefined, "matrix(-1 0 0 1 574.6 0)"].map((t) => <path key={`${i}${t}`} className="shoot" d={d} transform={t} pathLength={1} style={{ animationDelay: `${i * 0.14 + 0.1}s` }} />))}
          </g>
          <g fill="#fff">
            {LETTERS.map(([x, w], i) => <rect key={x} className="letter" x={x} y="364" width={w} height="84" style={{ animationDelay: `${0.75 + i * 0.055}s` }} />)}
            <rect className="tagline" x="40" y="468" width="495" height="46" />
          </g>
        </mask>
        <image href="/img/logo.svg" width="574.527" height="519.456" mask="url(#grow)" />
      </svg>
    </div>
  );
}
