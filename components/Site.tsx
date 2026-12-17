"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import Lenis from "lenis";
import Snap from "lenis/snap";
import Canopy from "./Canopy";
import Hero from "./Hero";
import Intro from "./Intro";
import Ripple from "./Ripple";
import Pic, { SEED } from "./Pic";
import { Booking, MapSection, Packages, Villas } from "./sections";
import { Go, Header, Segments, calm } from "./ui";
import type { CocoonApi } from "./Cocoon";
import dims from "@/lib/dims.json";
import { SITE } from "@/lib/data";
import { whenIntro } from "@/lib/intro";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);
const Cocoon = dynamic(() => import("./Cocoon"), { ssr: false });
const POOL = (dims as unknown as Record<string, [number, number]>).pool;
const FORMS = ["Grove", "Column", "Cocoon"] as const;
type Form = (typeof FORMS)[number];

export default function Site() {
  const root = useRef<HTMLDivElement>(null), api = useRef<CocoonApi | null>(null), stageAt = useRef(0);
  const [active, setActive] = useState("top"), [form, setForm] = useState<Form>("Grove"), [settled, setSettled] = useState(false);
  useEffect(() => whenIntro("done", () => setSettled(true)), []); // the 3D scene loads after the intro, so neither stutters
  const setStage = useCallback((n: number) => { stageAt.current = n; api.current?.to(n); setForm(FORMS[Math.round(n)]); }, []);
  const ready = useCallback(() => { if (stageAt.current) api.current?.to(stageAt.current); }, []);

  /* Smooth scroll, anchors, and a gentle settle on whole screens */
  useEffect(() => {
    if (calm()) return;
    const lenis = new Lenis({ lerp: 0.11, anchors: { duration: 1.2 } });
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (t: number) => lenis.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    let snap: Snap | undefined, stops: (() => void)[] = [];
    /* a section rests just below the fixed bar, not at the very top of the window */
    const place = () => {
      const bar = document.querySelector<HTMLElement>(".bar")!.offsetHeight;
      stops.forEach((drop) => drop());
      stops = [...document.querySelectorAll(".sec")].map((s) => snap!.add(Math.round(s.getBoundingClientRect().top + scrollY - bar)));
    };
    if (matchMedia("(min-width:1024px) and (min-height:640px) and (pointer:fine)").matches) {
      snap = new Snap(lenis, { type: "proximity", distanceThreshold: "38%", debounce: 220, duration: 0.9 });
      place();
      ScrollTrigger.addEventListener("refresh", place);
    }
    return () => { ScrollTrigger.removeEventListener("refresh", place); snap?.destroy(); gsap.ticker.remove(tick); lenis.destroy(); };
  }, []);

  useGSAP(() => {
    gsap.utils.toArray<HTMLElement>(".sec").forEach((s) =>
      ScrollTrigger.create({
        trigger: s, start: "top 50%", end: "bottom 50%",
        onToggle: (t) => { if (t.isActive) { document.documentElement.dataset.scene = s.dataset.scene!; setActive(s.id); } },
      }));
    ScrollTrigger.create({ trigger: "#architecture", start: "top 85%", end: "top 12%", onUpdate: (t) => setStage(t.progress * 2) });

    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const small = innerWidth < 1024;
      let opened = false, headline: gsap.core.Tween | undefined;
      gsap.utils.toArray<HTMLElement>("[data-split]").forEach((h) => SplitText.create(h, {
        type: "lines", mask: "lines", autoSplit: true, linesClass: "ln",
        onSplit: (s) => {
          const first = !!h.closest("#top");
          const t = gsap.from(s.lines, { yPercent: 108, rotate: 2.5, duration: 1.05, stagger: 0.09, ease: "power4.out", paused: first && !opened, scrollTrigger: first ? undefined : { trigger: h, start: "top 88%", once: true } });
          if (first) headline = t;
          return t;
        },
      }));
      whenIntro("open", () => { opened = true; headline?.delay(0.45).restart(true); });
      gsap.utils.toArray<HTMLElement>("[data-pic]").forEach((f) => {
        const sec = f.closest(".sec")!, order = [...sec.querySelectorAll("[data-pic]")].indexOf(f);
        gsap.from(f.querySelector("clipPath path"), {
          attr: { d: SEED }, duration: 1.3, ease: "power3.inOut", delay: order * 0.08,
          scrollTrigger: { trigger: small ? f : sec, start: small ? "top 88%" : "top 62%", once: true },
        });
        gsap.fromTo(f.querySelector("img"), { yPercent: -3.5, scale: 1.09 }, { yPercent: 3.5, scale: 1.09, ease: "none", scrollTrigger: { trigger: f, start: "top bottom", end: "bottom top", scrub: 0.6 } });
      });
      const rise = gsap.utils.toArray<HTMLElement>("[data-rise]");
      gsap.set(rise, { y: 26, opacity: 0 });
      ScrollTrigger.batch(rise, { start: "top 98%", once: true, onEnter: (b) => whenIntro("open", () => gsap.to(b, { y: 0, opacity: 1, duration: 0.8, stagger: 0.05, ease: "power3.out", delay: b[0].closest("#top") ? 0.75 : 0 })) });
      gsap.from(".mapbox .tilt", { rotateX: 48, rotateZ: -8, scale: 0.86, duration: 1.5, ease: "power3.out", scrollTrigger: { trigger: "#map", start: "top 60%", once: true } });
    });
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
  }, { scope: root });

  return (
    <div ref={root}>
      <a className="skip" href="#main">Skip to content</a>
      <Intro />
      <Canopy />
      <Header active={active} />
      <main id="main">
        <Hero />

        <section id="architecture" data-scene="morning" className="sec arch">
          <div className="wrap">
            <div className="model">{settled && <Cocoon api={api} onReady={ready} />}</div>
            <div className="atext">
              <h2 data-split>It All Begins as Bamboo</h2>
              <p data-rise>We believe nature and luxury can coexist. Here a standing grove bends into a woven column, then into the cocoon shape of our villas.</p>
              <Segments items={FORMS} value={form} onPick={(f) => setStage(FORMS.indexOf(f))} label="Choose the bamboo form" />
              <p className="hint" data-rise>Drag the structure to turn it.</p>
              <div data-rise><Go href={`${SITE}/about`}>About Ulaman</Go></div>
            </div>
          </div>
        </section>

        <Villas />
        <Packages />

        <section id="spa" data-scene="dawn" className="sec spa">
          <div className="wrap">
            <Pic k="pool" pos="50% 100%" className="water" alt="Infinity pool at sunset with lights reflected in the water"><Ripple src="/img/pool.webp" w={POOL[0]} h={POOL[1]} line={0.42} /></Pic>
            <div className="stext">
              <h2 data-split>Balance, Renewal, Stillness</h2>
              <p data-rise>Ice bath, hot bath and sauna at Riverside Spa. Not staying overnight? The Day Pass opens the spa and the E.A.R.T.H. Restaurant pool to you.</p>
              <div className="acts" data-rise><Go href="https://riversidespabyulaman.com/" solid>Visit Riverside Spa</Go><Go href={`${SITE}/facilities`}>Day Pass</Go></div>
              <div className="duo"><Pic k="bath" alt="Ice bath and hot bath at Riverside Spa" /><Pic k="sauna" alt="Round wooden sauna with a starlit wall" /></div>
            </div>
          </div>
        </section>

        <section id="retreats" data-scene="afternoon" className="sec retreats">
          <div className="wrap">
            <div className="rtext">
              <h2 data-split>Bring Your Circle Into the Jungle</h2>
              <p data-rise>Rivers and waterfalls set a calm atmosphere from the moment you arrive. With local healers, curated wellness and cultural experiences, Ulaman suits leaders seeking a transformative journey.</p>
              <div data-rise><Go href={`${SITE}/retreats`} solid>Plan Your Retreat</Go></div>
            </div>
            <Pic k="shala" alt="Open-air bamboo yoga shala on the cliffside" />
            <div className="rstack"><Pic k="ritual" alt="Guests with flower crowns after a Balinese purification ritual" /><Pic k="yoga" pos="50% 80%" alt="Group yoga class inside the bamboo shala" /></div>
          </div>
        </section>

        <section id="weddings" data-scene="golden" className="sec weddings">
          <div className="wrap">
            <Pic k="petals" alt="Pool covered in rose petals with a heart of white blossoms" />
            <Pic k="wed" pos="50% 20%" alt="Newlyweds embracing in the garden at Ulaman" />
            <div className="wtext">
              <h2 data-split>Say Yes Under the Bamboo</h2>
              <p data-rise>Exchange vows at the Cliffside Chapel, then celebrate in the gardens with the people you love.</p>
              <div data-rise><Go href={`${SITE}/weddings`} solid>Weddings at Ulaman</Go></div>
            </div>
          </div>
        </section>

        <section id="dine" data-scene="night" className="sec dine">
          <div className="wrap">
            <Pic k="earth" alt="E.A.R.T.H. Restaurant’s sculptural bamboo roof lit at dusk" />
            <div className="dtext">
              <h2 data-split>Dinner at E.A.R.T.H.</h2>
              <p data-rise>A world-class gastronomic journey where nature’s finest ingredients meet culinary craftsmanship.</p>
              <div data-rise><Go href="https://earthbyulaman.com/" solid>Visit the Restaurant</Go></div>
            </div>
            <Pic k="deck" className="d2" alt="Table set for two on the bamboo waterfall deck" />
            <Pic k="canoe" className="d3" pos="50% 75%" alt="Candle-lit canoe on the lake at night" />
          </div>
        </section>

        <MapSection />
        <Booking />
      </main>
    </div>
  );
}
