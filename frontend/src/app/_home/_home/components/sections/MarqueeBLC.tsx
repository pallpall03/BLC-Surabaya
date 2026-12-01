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
    <div className="relative z-10 border-y border-amber-300/60 bg-gradient-to-r from-amber-100/75 via-yellow-50/85 to-orange-100/75 py-3.5">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-8 gap-y-3 px-4">
        {kata.map((teks) => (
          <span
            key={teks}
            className="inline-flex items-center gap-3 text-xs font-extrabold uppercase tracking-[0.18em] text-amber-900/85 sm:text-sm"
          >
            <Sparkles size={14} className="text-orange-500" />
            {teks}
          </span>
        ))}
      </div>
    </div>
  );
}
