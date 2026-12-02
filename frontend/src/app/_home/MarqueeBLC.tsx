"use client";

import { Sparkles } from "lucide-react";

const kata = [
  "Pelatihan Komputer Gratis",
  "Broadband Learning Center Surabaya",
  "Aplikasi Perkantoran",
  "Desain Grafis",
  "Internet Sehat & Aman",
  "Tersebar di Seluruh Surabaya",
  "Terbuka untuk Semua Warga",
];

function DaftarTeksBerjalan({ salinan = false }: { salinan?: boolean }) {
  return (
    <div
      aria-hidden={salinan || undefined}
      className="flex shrink-0 items-center gap-8 pr-8"
    >
      {kata.map((teks) => (
        <span
          key={`${salinan ? "b" : "a"}-${teks}`}
          className="inline-flex shrink-0 items-center gap-3 whitespace-nowrap text-xs font-extrabold uppercase tracking-[0.18em] text-amber-900/90 sm:text-sm"
        >
          <Sparkles size={14} className="shrink-0 text-orange-500" />
          {teks}
        </span>
      ))}
    </div>
  );
}

export default function MarqueeBLC() {
  return (
    <div className="marquee-wrap relative z-10 overflow-hidden border-y border-amber-300/70 bg-gradient-to-r from-amber-100/85 via-yellow-50/95 to-orange-100/85 py-3.5">
      {/* Efek pudar lembut di tepi kiri & kanan */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 bg-gradient-to-r from-amber-100/90 to-transparent sm:w-16"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 bg-gradient-to-l from-orange-100/90 to-transparent sm:w-16"
      />

      <div className="marquee-track">
        <DaftarTeksBerjalan />
        <DaftarTeksBerjalan salinan />
      </div>
    </div>
  );
}
