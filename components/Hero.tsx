"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { Go, Segments, calm } from "./ui";
import { whenIntro } from "@/lib/intro";

gsap.registerPlugin(useGSAP);

/* One photograph cut into the slats of a bamboo blind. Each slat has two faces:
   the hidden face takes the next photo, then the blind turns. */
const SLATS = 14;
const HOLD = 5000; // ms each hour stays before the blind turns by itself
const TIMES = ["Dawn", "Day", "Night"] as const;
type Time = (typeof TIMES)[number];
const VIEW: Record<Time, { src: string; scene: string; alt: string }> = {
  Dawn: { src: "/img/dawn.webp", scene: "dawn", alt: "Ulaman’s bamboo villas above the lake at first light" },
  Day: { src: "/img/day.webp", scene: "noon", alt: "A couple on the deck of a garden villa in full sun" },
  Night: { src: "/img/night.webp", scene: "night", alt: "A bamboo villa lounge glowing over its pool at night" },
};

export default function Hero() {
  const root = useRef<HTMLElement>(null), stage = useRef<HTMLDivElement>(null);
  const turn = useRef(0), busy = useRef(false);
  const [time, setTime] = useState<Time>("Dawn");
  const [chosen, setChosen] = useState(false); // the visitor picked this hour, so announce it
  const [seen, setSeen] = useState(false), [hover, setHover] = useState(false), [focus, setFocus] = useState(false);
  const [faces, setFaces] = useState<[Time, Time]>(["Dawn", "Day"]);

  const { contextSafe } = useGSAP(() => {
    if (calm()) return;
    busy.current = true;
    const turnIn = gsap.fromTo(".slat", { rotateY: -88 }, { rotateY: 0, duration: 1.25, ease: "power3.out", stagger: 0.045, delay: 0.4, paused: true, onComplete: () => { busy.current = false; } });
    whenIntro("open", () => turnIn.restart(true));
  }, { scope: root });

  /* the page takes on the light of the chosen hour while the hero is on screen */
  useEffect(() => {
    const el = root.current!, html = document.documentElement, scene = VIEW[time].scene;
    el.dataset.scene = scene;
    const b = el.getBoundingClientRect();
    if (b.bottom > innerHeight / 2 && b.top < innerHeight / 2) html.dataset.scene = scene;
  }, [time]);

  const show = contextSafe((t: Time, from: "start" | "end") => {
    if (t === time) return;
    const back = turn.current % 2 === 0 ? 1 : 0; // the face now turned away
    setFaces((f) => (back ? [f[0], t] : [t, f[1]]));
    setTime(t);
    turn.current += 1;
    busy.current = true;
    const slats = stage.current!.querySelectorAll(".slat"), shades = stage.current!.querySelectorAll(".shade");
    gsap.to(slats, { rotateY: turn.current * 180, duration: calm() ? 0 : 1.15, ease: "power2.inOut", stagger: calm() ? 0 : { each: 0.05, from }, overwrite: true, onComplete: () => { busy.current = false; } });
    if (!calm()) gsap.fromTo(shades, { opacity: 0 }, { keyframes: [{ opacity: 0.55, duration: 0.55 }, { opacity: 0, duration: 0.6 }], ease: "none", stagger: { each: 0.025, from }, overwrite: true });
  });

  const pick = (t: Time) => {
    setChosen(true);
    show(t, TIMES.indexOf(t) > TIMES.indexOf(time) ? "start" : "end");
  };

  useEffect(() => {
    let inView = false;
    const sync = () => setSeen(inView && !document.hidden);
    const io = new IntersectionObserver(([e]) => { inView = e.isIntersecting; sync(); }, { threshold: 0.5 });
    whenIntro("done", () => stage.current && io.observe(stage.current));
    document.addEventListener("visibilitychange", sync);
    return () => { io.disconnect(); document.removeEventListener("visibilitychange", sync); };
  }, []);

  /* the day passes by itself: dawn, day, night, dawn. It waits while the hero is off screen
     or the visitor is on the time buttons, and never runs under reduced motion. */
  useEffect(() => {
    if (!seen || hover || focus || calm()) return;
    const next = TIMES[(TIMES.indexOf(time) + 1) % TIMES.length];
    const photo = document.createElement("img");
    photo.src = VIEW[next].src;
    let live = true;
    const turnOn = () => { if (live) { setChosen(false); show(next, "start"); } };
    const id = setTimeout(() => photo.decode().then(turnOn, turnOn), HOLD);
    return () => { live = false; clearTimeout(id); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [time, seen, hover, focus]);

  /* slats near the cursor tilt, as if a hand ran along the blind */
  const brush = contextSafe((e: React.PointerEvent) => {
    if (busy.current || e.pointerType !== "mouse" || calm()) return;
    const b = stage.current!.getBoundingClientRect(), x = ((e.clientX - b.left) / b.width) * SLATS;
    stage.current!.querySelectorAll(".slat").forEach((s, i) => {
      const d = i + 0.5 - x, a = Math.exp(-(d * d) / 3.2) * 30;
      gsap.to(s, { rotateY: turn.current * 180 + a, duration: 0.5, ease: "power2.out", overwrite: true });
    });
  });
  const rest = contextSafe(() => {
    if (!busy.current) gsap.to(stage.current!.querySelectorAll(".slat"), { rotateY: turn.current * 180, duration: 0.9, ease: "power3.out", stagger: 0.012, overwrite: true });
  });

  return (
    <section id="top" data-scene="dawn" className="sec hero" ref={root}>
      <div className="wrap">
        <div className="htext">
          <h1 data-split>Where Nature and Luxury Grow Together</h1>
          <p data-rise>An award-winning eco-luxury resort in Tabanan, Bali, with bamboo villas, a riverside spa and the jungle on every side.</p>
          <div className="acts" data-rise><Go href="#book" solid>Book Your Stay</Go><Go href="#villas">See the Villas</Go></div>
        </div>
        <div className="view">
          <div className="blind" ref={stage} role="img" aria-label={VIEW[time].alt} onPointerMove={brush} onPointerLeave={rest}>
            {Array.from({ length: SLATS }, (_, i) => (
              <div className="slat" key={i} style={{ "--i": i } as React.CSSProperties}>
                {faces.map((f, side) => (
                  <div className={side ? "face rear" : "face"} key={side}>
                    <Image src={VIEW[f].src} width={1500} height={1200} alt="" loading="eager" fetchPriority={side ? "low" : "high"} draggable={false} />
                    <span className="shade" />
                  </div>
                ))}
              </div>
            ))}
          </div>
          <div
            className="hours"
            onPointerEnter={(e) => e.pointerType === "mouse" && setHover(true)}
            onPointerLeave={() => setHover(false)}
            onFocus={(e) => setFocus(e.target.matches(":focus-visible"))}
            onBlur={() => setFocus(false)}
          >
            <Segments items={TIMES} value={time} onPick={pick} label="See Ulaman at a different time of day" />
            <p aria-live={chosen ? "polite" : "off"}>{VIEW[time].alt}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
