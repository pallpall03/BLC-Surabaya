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

export default function MarqueeBLC() {
  return (
    <div className="relative z-10 overflow-hidden border-y border-amber-300/60 bg-gradient-to-r from-amber-100/75 via-yellow-50/85 to-orange-100/75 py-3.5 backdrop-blur-md">
      <div className="anim-marquee">
        {[0, 1].map((salinan) => (
          <div key={salinan} className="flex shrink-0 items-center gap-8 pr-8">
            {kata.map((teks, i) => (
              <span
                key={`${salinan}-${i}`}
                className="inline-flex items-center gap-3 text-xs font-extrabold uppercase tracking-[0.18em] text-amber-900/85 sm:text-sm"
              >
                <Sparkles size={14} className="text-orange-500" />
                {teks}
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
