"use client";
import { useEffect, useRef } from "react";
import { whenLinked } from "@/lib/gl";
import { whenIntro } from "@/lib/intro";

/* Palm-frond light across the page ground. It travels with scroll and pointer, then settles:
   nothing loops forever, so it needs no pause control and costs nothing at rest. */
const FRAG = `precision mediump float;
uniform vec2 r; uniform float s; uniform vec2 m;
mat2 rot(float a){float c=cos(a),d=sin(a);return mat2(c,-d,d,c);}
float frond(vec2 p,vec2 o,float a,float k,float blur){
  p=rot(a)*(p-o); p.y+=.16*p.x*p.x; float x=p.x/k; float y=abs(p.y)/k;
  if(x<0.||x>1.35) return 0.;
  float w=.46*pow(max(sin(min(x/1.35,1.)*3.1416),0.),.55);
  float u=(x-y*.75)*25.;
  float leaf=smoothstep(.15-blur,.15+blur,sin(u*1.0)*.5+.35-y*.55);
  float stem=1.-smoothstep(.004,.02+blur*.03,y);
  return max(leaf*(1.-smoothstep(w-.09,w+.02,y)),stem)*smoothstep(0.,.08,x);
}
void main(){
  vec2 p=(gl_FragCoord.xy-.5*r)/r.y; p+=m*.02;
  float q=s*.35; float asp=r.x/r.y;
  float f=0.;
  f+=.75*frond(p,vec2(-.58*asp,.62),.55+.10*sin(q),1.05,.14);
  f+=.60*frond(p,vec2(.56*asp,.40),2.55+.12*sin(q*1.3+1.),.95,.18);
  f+=.60*frond(p,vec2(.42*asp,-.62),-2.25+.10*sin(q*.8+2.),.9,.2);
  f+=.45*frond(p,vec2(-.52*asp,-.42),-.45+.12*sin(q*1.1+3.),.8,.24);
  gl_FragColor=vec4(vec3(.10,.14,.10)*1.,1.)*min(f,1.)*.1;
}`;

export default function Canopy() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let live = true, dispose = () => {};
    whenIntro("done", () => { if (live) dispose = start(ref.current!); });
    return () => { live = false; dispose(); };
  }, []);
  return <canvas ref={ref} className="canopy" aria-hidden="true" />;
}

function start(c: HTMLCanvasElement) {
  const gl = c.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: "low-power" });
  if (!gl) return () => {};
  const sh = (t: number, src: string) => { const x = gl.createShader(t)!; gl.shaderSource(x, src); gl.compileShader(x); return x; };
  const pr = gl.createProgram()!;
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, "attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}"));
  gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FRAG));
  gl.bindAttribLocation(pr, 0, "a"); gl.linkProgram(pr);
  let stop = () => {};
  const wait = whenLinked(gl, pr, () => { stop = run(c, gl, pr); });
  return () => { wait(); stop(); };
}

function run(c: HTMLCanvasElement, gl: WebGLRenderingContext, pr: WebGLProgram) {
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const uR = gl.getUniformLocation(pr, "r"), uS = gl.getUniformLocation(pr, "s"), uM = gl.getUniformLocation(pr, "m");
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let raf = 0, s = 0, ts = 0, mx = 0, my = 0, tx = 0, ty = 0;
  const draw = () => {
    raf = 0;
    s += (ts - s) * 0.06; mx += (tx - mx) * 0.05; my += (ty - my) * 0.05;
    gl.uniform2f(uR, c.width, c.height); gl.uniform1f(uS, s); gl.uniform2f(uM, mx, my);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    if (Math.abs(ts - s) > 0.002 || Math.abs(tx - mx) + Math.abs(ty - my) > 0.004) kick();
  };
  const kick = () => { if (!raf) raf = requestAnimationFrame(draw); };
  const size = () => { c.width = innerWidth * 0.5; c.height = innerHeight * 0.5; gl.viewport(0, 0, c.width, c.height); kick(); };
  const scroll = () => { ts = scrollY / innerHeight * 4; kick(); };
  const move = (e: PointerEvent) => { tx = (e.clientX / innerWidth - 0.5) * 2; ty = (0.5 - e.clientY / innerHeight) * 2; kick(); };
  size(); addEventListener("resize", size);
  if (!still) { addEventListener("scroll", scroll, { passive: true }); addEventListener("pointermove", move, { passive: true }); }
  return () => { cancelAnimationFrame(raf); removeEventListener("resize", size); removeEventListener("scroll", scroll); removeEventListener("pointermove", move); };
}
