"use client";
import { useEffect, useRef } from "react";
import * as THREE from "three";

/* Every pole is a chain of bamboo internodes. Moving the chain between three curves
   turns a standing grove into a woven column, then into Ulaman's cocoon. */
const POLES = 46, SEG = 16, HOOPS = 8, HSEG = 34, H = 4.3;
const rnd = (i: number, k = 1) => { const x = Math.sin(i * 127.1 * k + 311.7) * 43758.5453; return x - Math.floor(x); };
const smooth = (x: number) => { x = Math.min(1, Math.max(0, x)); return x * x * x * (x * (x * 6 - 15) + 10); };

function grove(i: number, t: number, o: THREE.Vector3) {
  const a = i * 2.39996, r = 0.25 + 2.0 * Math.sqrt((i + 0.5) / POLES);
  const h = 3.1 + rnd(i) * 1.8, l = 0.35 * (rnd(i, 2) - 0.2);
  return o.set(Math.cos(a) * r + Math.cos(a) * l * t * t, h * t, Math.sin(a) * r + Math.sin(a) * l * t * t);
}
const A = new THREE.Vector3(), B = new THREE.Vector3();
function column(i: number, t: number, o: THREE.Vector3) {
  const pair = Math.floor(i / 2), a = (pair / (POLES / 2)) * Math.PI * 2, w = i % 2 ? 2.15 : -2.15;
  A.set(Math.cos(a) * 1.55, 0, Math.sin(a) * 1.55);
  B.set(Math.cos(a + w) * 1.8, H, Math.sin(a + w) * 1.8);
  return o.lerpVectors(A, B, t);
}
const OPEN = 0.72;
function shell(ang: number, t: number, o: THREE.Vector3) {
  const r = 1.72 * Math.pow(Math.max(0, 1 - Math.pow(t, 2.3)), 0.72) * (0.92 + 0.32 * Math.sin(Math.PI * Math.min(1, t * 1.05)));
  const front = Math.max(0, Math.sin(ang));
  return o.set(Math.cos(ang) * r, (H + 0.1) * Math.pow(t, 0.92), Math.sin(ang) * r * 1.02 + 1.05 * t * t + front * 0.35 * Math.sin(Math.PI * t) - 0.35);
}
const span = (u: number) => Math.PI / 2 + OPEN + u * (Math.PI * 2 - OPEN * 2);
function cocoon(i: number, t: number, o: THREE.Vector3) {
  if (i < 4) return shell(span(i % 2 ? 1 : 0) + (i < 2 ? 0 : i % 2 ? -0.05 : 0.05), t, o);
  return shell(span((i - 3) / (POLES - 3)), t, o);
}
function hoop(j: number, u: number, s: number, o: THREE.Vector3) {
  const t = 0.06 + (j / (HOOPS - 1)) * 0.86;
  column(0, t, o); const r1 = Math.hypot(o.x, o.z) + 0.04, a = u * Math.PI * 2 + Math.PI / 2;
  const cx = Math.cos(a) * r1, cz = Math.sin(a) * r1;
  shell(span(u), t, o);
  return o.set(cx + (o.x - cx) * s, t * H + (o.y - t * H) * s, cz + (o.z - cz) * s);
}

function bamboo() {
  const c = document.createElement("canvas"); c.width = 256; c.height = 512; const x = c.getContext("2d")!;
  const g = x.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0, "#7d6238"); g.addColorStop(0.05, "#c9a76a"); g.addColorStop(0.5, "#dcc08a"); g.addColorStop(0.93, "#cdb077"); g.addColorStop(1, "#6f5530");
  x.fillStyle = g; x.fillRect(0, 0, 256, 512);
  for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(${rnd(i) > 0.5 ? "84,58,24" : "255,236,190"},${0.03 + rnd(i, 3) * 0.08})`; x.fillRect(rnd(i, 4) * 256, rnd(i, 5) * 512 - 120, 0.6 + rnd(i, 6) * 1.6, 60 + rnd(i, 7) * 340); }
  for (let i = 0; i < 60; i++) { x.fillStyle = `rgba(70,46,20,${0.04 + rnd(i, 8) * 0.12})`; x.beginPath(); x.ellipse(rnd(i, 9) * 256, rnd(i, 10) * 512, 1 + rnd(i, 11) * 5, 2 + rnd(i, 12) * 14, 0, 0, 7); x.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 4; return t;
}
function earth() {
  const c = document.createElement("canvas"); c.width = 1024; c.height = 64; const x = c.getContext("2d")!;
  ["#8f6b45", "#a88159", "#77573a", "#b3926a", "#86643f", "#9c774f"].forEach((col, k) => {
    x.fillStyle = col; x.beginPath(); x.moveTo(0, 64);
    for (let u = 0; u <= 1024; u += 8) x.lineTo(u, k * 11 + 3 * Math.sin((u / 1024) * Math.PI * 2 * (k + 2) + k));
    x.lineTo(1024, 64); x.fill();
  });
  for (let i = 0; i < 5000; i++) { x.fillStyle = `rgba(${rnd(i) > 0.5 ? "40,26,14" : "240,214,170"},.14)`; x.fillRect(rnd(i, 2) * 1024, rnd(i, 3) * 64, 1.5, 1.5); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; return t;
}
function deck() {
  const c = document.createElement("canvas"); c.width = c.height = 1024; const x = c.getContext("2d")!;
  x.fillStyle = "#4b3019"; x.fillRect(0, 0, 1024, 1024); x.translate(512, 512);
  for (let i = 0; i < 64; i++) { // starburst boards, as in the Ulin villa floor
    const a = (i / 64) * Math.PI * 2; x.fillStyle = `hsl(${25 + rnd(i) * 8},${26 + rnd(i, 2) * 12}%,${19 + rnd(i, 3) * 10}%)`;
    x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, 560, a + 0.004, a + Math.PI / 32 - 0.004); x.fill();
    x.save(); x.rotate(a + Math.PI / 64); for (let k = 0; k < 9; k++) { x.fillStyle = `rgba(20,10,4,${0.06 + rnd(i * 9 + k) * 0.1})`; x.fillRect(90 + rnd(i * 9 + k, 2) * 200, (rnd(i * 9 + k, 3) - 0.5) * 24, 120 + rnd(k + i) * 180, 1); } x.restore();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

function contact() {
  const c = document.createElement("canvas"); c.width = c.height = 256; const x = c.getContext("2d")!;
  const g = x.createRadialGradient(128, 128, 84, 128, 128, 127);
  g.addColorStop(0, "rgba(44,40,26,.5)"); g.addColorStop(0.4, "rgba(44,40,26,.26)"); g.addColorStop(1, "rgba(44,40,26,0)");
  x.fillStyle = g; x.fillRect(0, 0, 256, 256); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export type CocoonApi = { to: (s: number) => void };

export default function Cocoon({ api, onReady }: { api: React.RefObject<CocoonApi | null>; onReady?: () => void }) {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = host.current!;
    let renderer: THREE.WebGLRenderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" }); } catch { el.dataset.failed = "true"; return; }
    renderer.setPixelRatio(Math.min(devicePixelRatio, innerWidth < 768 ? 1.5 : 1.75));
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.94;
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(29, 1, 1, 40);
    const sun = new THREE.DirectionalLight("#ffdfae", 3.3); sun.position.set(3.4, 9, 4.6); sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -4.5, right: 4.5, top: 5.5, bottom: -4, near: 1, far: 20 }); sun.shadow.bias = -0.0012; sun.shadow.normalBias = 0.035; sun.shadow.radius = 4;
    /* sky and a soft fill stand in for a reflection map, which would hold the page up while it is built */
    const sky = new THREE.HemisphereLight("#eceee6", "#a08a68", 2.1), fill = new THREE.DirectionalLight("#eef0ea", 0.9); fill.position.set(-5, 3.5, 5);
    const lamp = new THREE.PointLight("#ffb056", 0, 7, 1.6); lamp.position.set(0, 1.9, 0.1);
    scene.add(sun, sky, fill);

    const world = new THREE.Group(); scene.add(world); world.add(lamp);
    const tex = bamboo();
    const prof = [[0.9, 0], [1.07, 0.012], [1.09, 0.026], [1.0, 0.05], [0.95, 0.3], [0.95, 0.7], [1.0, 0.955], [1.05, 0.985], [0.9, 1]].map(([r, y]) => new THREE.Vector2(r, y - 0.5));
    const geo = new THREE.LatheGeometry(prof, 10);
    const mat = new THREE.MeshStandardMaterial({ map: tex, bumpMap: tex, bumpScale: 0.6, roughness: 0.46, metalness: 0 });
    const count = POLES * SEG + HOOPS * HSEG;
    const mesh = new THREE.InstancedMesh(geo, mat, count); mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false;
    const col = new THREE.Color();
    for (let i = 0; i < POLES; i++) for (let k = 0; k < SEG; k++) { const v = rnd(i, 13) * 0.75 + rnd(i * SEG + k) * 0.25; col.setHSL(0.078 + v * 0.035, 0.5 - v * 0.1, 0.36 + rnd(i, 14) * 0.2); mesh.setColorAt(i * SEG + k, col); }
    for (let i = POLES * SEG; i < count; i++) { col.setHSL(0.07, 0.5, 0.3); mesh.setColorAt(i, col); }
    world.add(mesh);

    const base = new THREE.Mesh(new THREE.CylinderGeometry(2.72, 2.8, 0.34, 96), [
      new THREE.MeshStandardMaterial({ map: earth(), roughness: 0.95 }),
      new THREE.MeshStandardMaterial({ map: deck(), roughness: 0.55 }),
      new THREE.MeshStandardMaterial({ color: "#4b3019" }),
    ]);
    base.position.y = -0.18; base.receiveShadow = true; world.add(base);
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(6.9, 6.9), new THREE.MeshBasicMaterial({ map: contact(), transparent: true, depthWrite: false, toneMapped: false }));
    ground.rotation.x = -Math.PI / 2; ground.position.y = -0.36; scene.add(ground);

    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), d = new THREE.Vector3(), mid = new THREE.Vector3(), sc = new THREE.Vector3();
    const p0 = new THREE.Vector3(), p1 = new THREE.Vector3(), pa = new THREE.Vector3(), pb = new THREE.Vector3();
    const place = (id: number, thick: number) => { d.subVectors(p1, p0); const len = d.length() || 1e-4; q.setFromUnitVectors(up, d.divideScalar(len)); mid.addVectors(p0, p1).multiplyScalar(0.5); sc.set(thick, len * 1.01, thick); mesh.setMatrixAt(id, m.compose(mid, q, sc)); };
    const layout = (s: number) => {
      for (let i = 0; i < POLES; i++) {
        const late = rnd(i, 21) * 0.4, fa = s <= 1 ? grove : column, fb = s <= 1 ? column : cocoon, e = smooth((s <= 1 ? s : s - 1) * 1.4 - late);
        const th0 = 0.05 + rnd(i, 22) * 0.02, thick = s > 1 && i < 4 ? th0 + 0.035 * e : th0;
        pa.copy(fa(i, 0, pa)); pb.copy(fb(i, 0, pb)); p0.lerpVectors(pa, pb, e);
        for (let k = 1; k <= SEG; k++) { fa(i, k / SEG, pa); fb(i, k / SEG, pb); p1.lerpVectors(pa, pb, e); place(i * SEG + k - 1, thick * (1 - 0.22 * (k / SEG))); p0.copy(p1); }
      }
      for (let j = 0; j < HOOPS; j++) {
        const grow = smooth((s - 0.55) * 2.4 - (j / HOOPS) * 0.5), e = smooth(s - 1);
        hoop(j, 0, e, p0);
        for (let k = 1; k <= HSEG; k++) { hoop(j, k / HSEG, e, p1); place(POLES * SEG + j * HSEG + k - 1, 0.034 * (k / HSEG <= grow ? 1 : 0.0001)); p0.copy(p1); }
      }
      mesh.instanceMatrix.needsUpdate = true;
      const glow = smooth((s - 1.4) * 2); lamp.intensity = glow * 11;
    };

    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let cur = still ? 2 : 0, target = cur, rot = -0.55, tRot = -0.55, tilt = 0, tTilt = 0, raf = 0, visible = false, compiled = false, last = -1;
    const frame = () => {
      raf = 0; if (!visible || !compiled) return;
      const ds = target - cur; cur += still ? ds : Math.sign(ds) * Math.min(Math.abs(ds), Math.max(0.0015, Math.abs(ds) * 0.055)); rot += (tRot - rot) * 0.09; tilt += (tTilt - tilt) * 0.07;
      if (Math.abs(cur - last) > 1e-4) { layout(cur); last = cur; }
      world.rotation.y = rot + cur * 0.42; world.rotation.x = tilt;
      renderer.render(scene, cam);
      if (Math.abs(target - cur) > 5e-4 || Math.abs(tRot - rot) > 5e-4 || Math.abs(tTilt - tilt) > 5e-4) kick();
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(frame); };
    const size = () => { const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return; renderer.setSize(w, h); cam.aspect = w / h; const dist = Math.max(13.4, 11.2 / cam.aspect + 2.2); cam.position.set(0, 3.5, dist); cam.lookAt(0, 1.75, 0); cam.updateProjectionMatrix(); kick(); };
    const ro = new ResizeObserver(size); ro.observe(el); size();
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) kick(); }, { rootMargin: "120px" }); io.observe(el);
    /* compile in the background while the hero is idle, then upload, so the page never waits */
    let alive = true;
    renderer.compileAsync(scene, cam).then(() => { if (!alive) return; compiled = true; layout(cur); last = cur; renderer.render(scene, cam); kick(); });
    let down = false, px = 0;
    const pd = (e: PointerEvent) => { down = true; px = e.clientX; el.setPointerCapture(e.pointerId); };
    const mv = (e: PointerEvent) => { if (down) { tRot += (e.clientX - px) * 0.008; px = e.clientX; } else if (e.pointerType === "mouse" && !still) tTilt = (e.offsetY / el.clientHeight - 0.5) * 0.1; kick(); };
    const pu = () => { down = false; };
    const key = (e: KeyboardEvent) => { if (e.key === "ArrowLeft" || e.key === "ArrowRight") { e.preventDefault(); tRot += e.key === "ArrowLeft" ? -0.35 : 0.35; kick(); } };
    el.addEventListener("pointerdown", pd); el.addEventListener("pointermove", mv); el.addEventListener("pointerup", pu); el.addEventListener("pointercancel", pu); el.addEventListener("keydown", key);
    api.current = { to: (s) => { target = s; kick(); } };
    onReady?.();
    return () => {
      alive = false; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); api.current = null;
      el.removeEventListener("pointerdown", pd); el.removeEventListener("pointermove", mv); el.removeEventListener("pointerup", pu); el.removeEventListener("pointercancel", pu); el.removeEventListener("keydown", key);
      scene.traverse((o) => { if (o instanceof THREE.Mesh) { o.geometry.dispose(); (Array.isArray(o.material) ? o.material : [o.material]).forEach((x: THREE.MeshStandardMaterial) => { x.map?.dispose?.(); x.dispose(); }); } });
      renderer.dispose(); renderer.domElement.remove();
    };
  }, [api, onReady]);
  return <div ref={host} className="cocoon" tabIndex={0} role="img" aria-label="Interactive 3D bamboo structure that changes from a grove to a woven column to a cocoon villa. Use the left and right arrow keys to turn it." />;
}
