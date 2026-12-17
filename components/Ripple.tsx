"use client";
import { useEffect, useRef } from "react";
import { whenLinked } from "@/lib/gl";

/* Real photograph; only the water below `line` (0 = bottom, 1 = top) bends under the pointer. */
const FRAG = `precision highp float;varying vec2 v;uniform sampler2D t;uniform vec2 box,img;uniform vec3 d[10];uniform float line;
void main(){vec2 uv=v;float a=box.x/box.y;vec2 off=vec2(0.);float hi=0.;float depth=mix(1.,.35,clamp(v.y/line,0.,1.));
for(int i=0;i<10;i++){if(d[i].z<0.)continue;vec2 p=(v-d[i].xy)*vec2(a,2.2);float l=length(p);float age=d[i].z;
float w=l-age*.34;float e=exp(-w*w*260.)*exp(-age*1.5);float s=sin(w*62.)*e;off+=normalize(p+1e-4)*s*.016*depth;hi+=s;}
float m=1.-smoothstep(line-.05,line,v.y);off*=m;
float ia=img.x/img.y;vec2 sc=a>ia?vec2(1.,ia/a):vec2(a/ia,1.);vec2 q=(uv+off-vec2(.5,0.))*sc+vec2(.5,0.);
vec3 c=texture2D(t,q).rgb;gl_FragColor=vec4(c+hi*m*.10*vec3(1.,.9,.7),1.);}`;

export default function Ripple({ src, w, h, line }: { src: string; w: number; h: number; line: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current!, host = c.parentElement!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let dispose = () => {};
    const start = () => {
      const gl = c.getContext("webgl", { antialias: false }); if (!gl) return;
      const sh = (t: number, s: string) => { const x = gl.createShader(t)!; gl.shaderSource(x, s); gl.compileShader(x); return x; };
      const p = gl.createProgram()!; gl.attachShader(p, sh(gl.VERTEX_SHADER, "attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}")); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FRAG));
      gl.bindAttribLocation(p, 0, "a"); gl.linkProgram(p);
      dispose = whenLinked(gl, p, () => run(gl, p));
    };
    const run = (gl: WebGLRenderingContext, p: WebGLProgram) => {
      gl.useProgram(p);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      const u = (n: string) => gl.getUniformLocation(p, n), uB = u("box"), uD = u("d");
      gl.uniform2f(u("img"), w, h); gl.uniform1f(u("line"), line);
      const drops = Array.from({ length: 10 }, () => ({ x: 0, y: 0, t: -1 })); const buf = new Float32Array(30); let n = 0, raf = 0, lastT = 0, ready = false;
      const draw = (now: number) => { raf = 0; let live = false; drops.forEach((o, i) => { const age = o.t < 0 ? -1 : (now - o.t) / 1000; if (age > 4) o.t = -1; else if (age >= 0) live = true; buf.set([o.x, o.y, o.t < 0 ? -1 : Math.max(0, age)], i * 3); }); gl.uniform3fv(uD, buf); gl.drawArrays(gl.TRIANGLES, 0, 3); if (live) kick(); };
      const kick = () => { if (!raf && ready) raf = requestAnimationFrame(draw); };
      const drop = (x: number, y: number) => { drops[n++ % 10] = { x, y, t: performance.now() }; kick(); };
      const im = new Image(); im.onload = () => { gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im); for (const [k, val] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, val); ready = true; size(); c.dataset.on = "true"; drop(0.35, line * 0.5); setTimeout(() => drop(0.68, line * 0.3), 500); }; im.src = src;
      const size = () => { const r = Math.min(devicePixelRatio, 1.75); c.width = host.clientWidth * r; c.height = host.clientHeight * r; gl.viewport(0, 0, c.width, c.height); gl.uniform2f(uB, c.width, c.height); kick(); };
      const ro = new ResizeObserver(size); ro.observe(host);
      const mv = (e: PointerEvent) => { const now = performance.now(); if (now - lastT < 170 && e.type === "pointermove") return; lastT = now; const b = host.getBoundingClientRect(); const y = 1 - (e.clientY - b.top) / b.height; if (y < line) drop((e.clientX - b.left) / b.width, y); };
      host.addEventListener("pointermove", mv); host.addEventListener("pointerdown", mv);
      dispose = () => { cancelAnimationFrame(raf); ro.disconnect(); host.removeEventListener("pointermove", mv); host.removeEventListener("pointerdown", mv); };
    };
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); start(); } }); io.observe(host);
    return () => { io.disconnect(); dispose(); };
  }, [src, w, h, line]);
  return <canvas ref={ref} className="ripple" aria-hidden="true" />;
}
