"use client";

import type { CSSProperties } from "react";

const TOTAL_SEGITIGA = 90;
const DURASI = 10;

// Pseudo-random deterministik agar SSR dan client render identik (bebas hydration mismatch)
function acak(benih: number) {
  const x = Math.sin(benih * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

const partikel = Array.from({ length: TOTAL_SEGITIGA }, (_, i) => {
  const r1 = acak(i + 1);
  const r2 = acak(i + 101);
  const r3 = acak(i + 202);
  const r4 = acak(i + 303);
  const r5 = acak(i + 404);

  const size = Math.round(14 + r1 * 34); // 14px - 48px
  const rotStart = Math.round(r2 * 360);
  const rotEnd = Math.round(rotStart * 1.5);
  const tx = Math.round((r3 - 0.5) * 1600);
  const ty = Math.round((r4 - 0.5) * 1200);
  // Nuansa emas, kuning, dan oranye BLC
  const hue = Math.round(24 + r5 * 24); // 24 (orange) - 48 (kuning emas)
  const delay = -(i * (DURASI / TOTAL_SEGITIGA));

  return {
    id: i,
    size,
    hue,
    style: {
      borderTop: `${size}px solid hsla(${hue}, 95%, 55%, 0.42)`,
      borderRight: `${size}px solid transparent`,
      borderLeft: `${size}px solid transparent`,
      marginLeft: `${-size / 2}px`,
      marginTop: `${-size / 2}px`,
      animationDelay: `${delay.toFixed(2)}s`,
      "--tx": `${tx}px`,
      "--ty": `${ty}px`,
      "--rot-start": `${rotStart}deg`,
      "--rot-end": `${rotEnd}deg`,
    } as CSSProperties,
  };
});

export default function Latar3DSegitiga() {
  return (
    <div
      aria-hidden="true"
      className="wrap-3d-tri pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {partikel.map((p) => (
        <div key={p.id} className="tri-3d" style={p.style} />
      ))}
    </div>
  );
}
