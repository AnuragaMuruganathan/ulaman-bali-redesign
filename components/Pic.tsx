"use client";
import Image from "next/image";
import { useId } from "react";
import dims from "@/lib/dims.json";

/* The cocoon silhouette of Ulaman's villas, in four curves so any two shapes can morph. */
export const SEED = "M.5,.36 C.58,.4 .62,.46 .62,.53 C.62,.6 .57,.65 .5,.65 C.43,.65 .38,.6 .38,.53 C.38,.46 .42,.4 .5,.36Z";
export const OPEN = "M.5,-1.6 C1.4,-1.2 2.4,-.3 2.4,.6 C2.4,1.6 1.5,2.5 .5,2.5 C-.5,2.5 -1.4,1.6 -1.4,.6 C-1.4,-.3 -.4,-1.2 .5,-1.6Z";

type Props = { k: string; alt: string; className?: string; eager?: boolean; pos?: string; children?: React.ReactNode };

export default function Pic({ k, alt, className = "", eager, pos, children }: Props) {
  const id = "c" + useId().replace(/[^a-z0-9]/gi, "");
  const [w, h] = (dims as unknown as Record<string, [number, number]>)[k];
  return (
    <figure className={`pic ${className}`} data-pic style={{ clipPath: `url(#${id})` }}>
      <svg width="0" height="0" aria-hidden="true">
        <clipPath id={id} clipPathUnits="objectBoundingBox"><path d={OPEN} /></clipPath>
      </svg>
      <Image src={`/img/${k}.webp`} width={w} height={h} alt={alt} loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : undefined} style={pos ? { objectPosition: pos } : undefined} />
      {children}
    </figure>
  );
}
