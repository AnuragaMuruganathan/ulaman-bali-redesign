"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import Pic, { OPEN, SEED } from "./Pic";
import { Arrow, Go, Segments, calm } from "./ui";
import dims from "@/lib/dims.json";
import { BOOK, DIRECTIONS, Group, SITE, WHATSAPP, groups, packages, places, villas } from "@/lib/data";

gsap.registerPlugin(useGSAP);
const D = dims as unknown as Record<string, [number, number]>;

export function Villas() {
  const [[i, prev], set] = useState([0, 0]);
  const root = useRef<HTMLElement>(null);
  const pick = (n: number) => set(([cur, p]) => (n === cur ? [cur, p] : [n, cur]));
  useGSAP(() => {
    if (calm() || i === prev) return;
    gsap.fromTo(".vclip", { attr: { d: SEED } }, { attr: { d: OPEN }, duration: 1.1, ease: "power2.inOut", stagger: 0.08 });
    gsap.fromTo(".vnew", { scale: 1.16 }, { scale: 1, duration: 1.3, ease: "power3.out", stagger: 0.08 });
    gsap.from(".vtext > *", { y: 18, opacity: 0, duration: 0.6, stagger: 0.07, ease: "power3.out", delay: 0.2 });
  }, { dependencies: [i], scope: root, revertOnUpdate: true });
  const v = villas[i], o = villas[prev];
  const stage = (s: "a" | "b") => (
    <div className={`stage stage-${s}`}>
      <Image src={`/img/${o[s]}.webp`} width={D[o[s]][0]} height={D[o[s]][1]} alt="" loading="lazy" />
      <Image key={v[s]} className="vnew" src={`/img/${v[s]}.webp`} width={D[v[s]][0]} height={D[v[s]][1]} alt={s === "a" ? v.altA : v.altB} style={{ clipPath: `url(#v${s})` }} loading="lazy" />
    </div>
  );
  return (
    <section id="villas" data-scene="noon" className="sec villas" ref={root}>
      <svg width="0" height="0" className="defs" aria-hidden="true">
        {["a", "b"].map((s) => <clipPath key={s} id={`v${s}`} clipPathUnits="objectBoundingBox"><path className="vclip" d={OPEN} /></clipPath>)}
      </svg>
      <div className="wrap">
        <div className="vlist">
          <h2 data-split>Nine Ways to Sleep in the Jungle</h2>
          <ul>
            {villas.map((x, n) => (
              <li key={x.slug} data-rise>
                <button type="button" aria-pressed={n === i} onClick={() => pick(n)} onPointerEnter={(e) => { if (e.pointerType === "mouse") pick(n); }}><span>{x.name}</span></button>
              </li>
            ))}
          </ul>
        </div>
        {stage("a")}
        <div className="vside">
          {stage("b")}
          <div className="vtext" aria-live="polite"><h3>{v.name}</h3><p>{v.text}</p><Go href={`${SITE}/rooms/${v.slug}`}>View Villa</Go></div>
        </div>
      </div>
    </section>
  );
}

export function Packages() {
  const [i, setI] = useState(0);
  const p = packages[i], txt = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    if (!calm()) gsap.from(txt.current!.children, { y: 16, opacity: 0, duration: 0.5, stagger: 0.06, ease: "power3.out" });
  }, { dependencies: [i], revertOnUpdate: true });
  return (
    <section id="packages" data-scene="afternoon" className="sec packages">
      <div className="wrap">
        <div className="phead">
          <h2 data-split>A Getaway You’ll Never Forget</h2>
          <div className="ptext" ref={txt} aria-live="polite"><h3>{p.name}</h3><p>{p.days}&nbsp;days / {p.nights}&nbsp;nights</p><Go href={`${SITE}/packages-ulaman`}>See Package</Go></div>
        </div>
        <ul className="fan">
          {packages.map((x, n) => (
            <li key={x.img} className={n === i ? "on" : ""}>
              <button type="button" aria-pressed={n === i} onClick={() => setI(n)} onPointerEnter={(e) => { if (e.pointerType === "mouse") setI(n); }}>
                <Pic k={x.img} alt={x.name} /><span>{x.nights}&nbsp;nights</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function MapSection() {
  const [g, setG] = useState<Group>("Stay"), [spot, setSpot] = useState("Cocoon Villa");
  const tilt = useRef<HTMLDivElement>(null);
  const choose = (x: Group) => { setG(x); setSpot(places.find((p) => p[3] === x)![0]); };
  const move = (e: React.PointerEvent) => {
    if (e.pointerType !== "mouse" || calm()) return;
    const b = e.currentTarget.getBoundingClientRect();
    gsap.to(tilt.current, { rotateY: ((e.clientX - b.left) / b.width - 0.5) * 9, rotateX: 6 - ((e.clientY - b.top) / b.height) * 12, duration: 0.8, ease: "power2.out", overwrite: "auto" });
  };
  return (
    <section id="map" data-scene="morning" className="sec map">
      <div className="wrap">
        <div className="mapbox" onPointerMove={move} onPointerLeave={() => gsap.to(tilt.current, { rotateX: 0, rotateY: 0, duration: 1, ease: "power3.out" })}>
          <div className="tilt" ref={tilt}>
            <Image src="/img/map.webp" width={D.map[0]} height={D.map[1]} alt="Illustrated aerial map of the Ulaman grounds" loading="lazy" />
            {places.map(([n, x, y, k]) => (
              <button key={n} type="button" className="spot" data-on={k === g} data-pick={n === spot} aria-label={`${n} on the map`} aria-pressed={n === spot} style={{ left: `${x}%`, top: `${y}%` }} onClick={() => setSpot(n)} onPointerEnter={() => setSpot(n)}><i /></button>
            ))}
          </div>
        </div>
        <div className="mapside">
          <h2 data-split>Ulaman From Above</h2>
          <p data-rise>Among the rice fields and coconut trees of Tabanan, only 20&nbsp;minutes from the vibrant town of Canggu.</p>
          <Segments items={groups} value={g} onPick={choose} label="Filter places on the map" />
          <ul className="spots">
            {places.filter((p) => p[3] === g).map(([n]) => <li key={n}><button type="button" aria-pressed={n === spot} onClick={() => setSpot(n)} onPointerEnter={() => setSpot(n)}>{n}</button></li>)}
          </ul>
          <Go href={DIRECTIONS}>Get Directions</Go>
        </div>
      </div>
    </section>
  );
}

const LINKS = [
  ["WhatsApp", `https://wa.me/${WHATSAPP}`], ["Instagram", "https://www.instagram.com/ulamanbali"], ["Facebook", "https://www.facebook.com/UlamanBali/"],
  ["About", `${SITE}/about`], ["Contact", `${SITE}/contact`], ["Privacy", `${SITE}/legal/privacy-policy`], ["Terms", `${SITE}/legal/terms`],
];

export function Booking() {
  const [err, setErr] = useState<{ arrival?: string; departure?: string }>({});
  const [min, setMin] = useState<string>();
  useEffect(() => { const d = new Date(); setMin(new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10)); }, []);
  const send = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget, f = new FormData(form), a = String(f.get("arrival")), b = String(f.get("departure"));
    const x: typeof err = {};
    if (!a) x.arrival = "Choose an arrival date.";
    if (!b) x.departure = "Choose a departure date.";
    else if (a && b <= a) x.departure = "Choose a date after your arrival.";
    setErr(x);
    const bad = x.arrival ? "arrival" : x.departure ? "departure" : "";
    if (bad) { (form.elements.namedItem(bad) as HTMLElement).focus(); return; }
    const t = `Hello Ulaman, I would like to stay from ${a} to ${b}. Guests: ${f.get("guests")}. Villa: ${f.get("villa")}.`;
    window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(t)}`, "_blank", "noopener");
  };
  return (
    <section id="book" data-scene="noon" className="sec book">
      <div className="wrap">
        <div className="bform">
          <h2 data-split>Come Stay With Us</h2>
          <p data-rise>Send your dates and the team will answer on WhatsApp, or reserve online right away.</p>
          <form onSubmit={send} noValidate>
            {(["arrival", "departure"] as const).map((n) => (
              <label key={n}>{n === "arrival" ? "Arrival" : "Departure"}
                <input type="date" name={n} min={min} autoComplete="off" aria-invalid={!!err[n]} aria-describedby={`err-${n}`} />
                <small id={`err-${n}`} role="alert">{err[n]}</small>
              </label>
            ))}
            <label>Guests<select name="guests" defaultValue="2">{[1, 2, 3, 4, 5, 6].map((n) => <option key={n}>{n}</option>)}</select></label>
            <label>Villa<select name="villa" defaultValue="Any villa"><option>Any villa</option>{villas.map((v) => <option key={v.slug}>{v.name}</option>)}</select></label>
            <div className="acts"><button className="btn solid" type="submit"><span>Ask on WhatsApp</span><Arrow /></button><Go href={BOOK}>Reserve Online</Go></div>
          </form>
        </div>
        <Pic k="aerial" alt="Ulaman’s bamboo roofs among gardens and water, seen from a drone" />
      </div>
      <footer className="foot">
        <Image src="/img/logo.svg" width={72} height={65} alt="Ulaman" loading="lazy" />
        <address>Ulaman Road, Buwit, Kediri,<br />Tabanan Regency, Bali 82121</address>
        <ul>{LINKS.map(([t, h]) => <li key={t}><a href={h} target="_blank" rel="noopener noreferrer">{t}</a></li>)}</ul>
      </footer>
    </section>
  );
}
