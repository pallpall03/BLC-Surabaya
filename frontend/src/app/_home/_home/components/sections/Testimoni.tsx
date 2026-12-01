"use client";

import { useEffect, useState } from "react";
import { Quote, Sparkles } from "lucide-react";
import { ambilTestimoni, type Testimoni as DataTestimoni } from "@/app/administrator/testimoni/data";

const testimoniCadangan: DataTestimoni[] = [
  {
    id: 1,
    nama: "Siti Rahmawati",
    isi: "Belajar komputer di BLC sangat menyenangkan dan gratis! Instrukturnya sabar membimbing dari nol sampai bisa mengoperasikan Word dan Excel.",
    status: "tampil",
  },
  {
    id: 2,
    nama: "Budi Santoso",
    isi: "Fasilitas komputernya lengkap dan bersih. Sangat membantu saya meningkatkan skill administrasi perkantoran untuk melamar kerja.",
    status: "tampil",
  },
  {
    id: 3,
    nama: "Anisa Putri",
    isi: "Program pelatihan desain grafis dan internet sehat di BLC Surabaya membuat saya lebih percaya diri mengelola promosi UMKM keluarga.",
    status: "tampil",
  },
];

function IlustrasiWajah({ indeks }: { indeks: number }) {
  const varian = indeks % 4;
  const warnaBg = [
    "from-amber-200 to-orange-200",
    "from-yellow-200 to-amber-300",
    "from-orange-200 to-amber-200",
    "from-amber-100 to-yellow-300",
  ][varian];
  const warnaRambut = ["#334155", "#78350f", "#1e293b", "#92400e"][varian];
  const warnaBaju = ["#f97316", "#f59e0b", "#ea580c", "#d97706"][varian];

  return (
    <div
      className={`relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-amber-300 bg-gradient-to-br ${warnaBg} shadow-md shadow-amber-200/60`}
    >
      <svg viewBox="0 0 64 64" className="h-14 w-14" aria-hidden="true">
        {/* Bahu / baju */}
        <path
          d="M12 62c2-12 10-18 20-18s18 6 20 18z"
          fill={warnaBaju}
        />
        {/* Leher */}
        <rect x="27" y="38" width="10" height="8" rx="4" fill="#f3c9a8" />
        {/* Rambut belakang untuk varian tertentu */}
        {varian % 2 === 0 && (
          <circle cx="32" cy="26" r="16" fill={warnaRambut} />
        )}
        {/* Wajah */}
        <circle cx="32" cy="27" r="13" fill="#f6d2b5" />
        {/* Rambut atas */}
        <path
          d="M19 25c0-9 6-14 13-14s13 5 13 14c-4-3-8-5-13-5s-9 2-13 5z"
          fill={warnaRambut}
        />
        {/* Mata */}
        <circle cx="27" cy="27" r="1.6" fill="#1e293b" />
        <circle cx="37" cy="27" r="1.6" fill="#1e293b" />
        {/* Pipi hangat */}
        <circle cx="23.5" cy="30" r="2" fill="#fb923c" opacity="0.35" />
        <circle cx="40.5" cy="30" r="2" fill="#fb923c" opacity="0.35" />
        {/* Senyum */}
        <path
          d="M27.5 32.5q4.5 4 9 0"
          fill="none"
          stroke="#9a3412"
          strokeLinecap="round"
          strokeWidth="2"
        />
      </svg>
    </div>
  );
}

export default function Testimoni() {
  const [daftar, setDaftar] = useState<DataTestimoni[]>(testimoniCadangan);

  useEffect(() => {
    let aktif = true;
    const muat = async () => {
      try {
        const data = await ambilTestimoni();
        if (aktif && Array.isArray(data)) {
          const hasil = data
            .filter((item) => item.status === "tampil")
            .sort(
              (a, b) =>
                new Date(b.updatedAt ?? b.createdAt ?? 0).getTime() -
                new Date(a.updatedAt ?? a.createdAt ?? 0).getTime()
            );
          if (hasil.length > 0) setDaftar(hasil);
        }
      } catch (error) {
        console.error("Gagal memuat testimoni:", error);
      }
    };
    const perbarui = (event: StorageEvent) => {
      if (event.key === "blc-testimoni" || event.key === null) muat();
    };

    muat();
    window.addEventListener("storage", perbarui);
    window.addEventListener("testimoni-berubah", muat);
    return () => {
      aktif = false;
      window.removeEventListener("storage", perbarui);
      window.removeEventListener("testimoni-berubah", muat);
    };
  }, []);

  return (
    <section id="testimoni" className="relative scroll-mt-20 overflow-hidden px-4 py-20 sm:px-6">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 top-16 h-64 w-64 rounded-full bg-amber-300/20 blur-3xl"
      />
      <div className="relative mx-auto max-w-6xl">
        <div className="mb-12 text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/70 bg-amber-100/80 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.2em] text-amber-800 backdrop-blur">
            <Sparkles size={13} className="text-orange-500" />
            Testimoni
          </span>
          <h2 className="mt-3 text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">
            Kata <span className="text-orange-500">Mereka</span>
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-slate-600">
            Beberapa kesan dari pengunjung dan peserta yang telah mengikuti Broadband Learning Center Surabaya.
          </p>
          <span className="mx-auto mt-5 block h-1.5 w-16 rounded-full bg-gradient-to-r from-amber-400 to-orange-500" />
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {daftar.map((item, idx) => (
            <figure
              key={item.id}
              className="glass-amber-strong relative flex flex-col justify-between rounded-3xl p-6"
            >
              <div>
                <div className="mb-4 flex items-center justify-between">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-400/30 text-orange-600">
                    <Quote size={18} />
                  </span>
                  <div className="flex gap-0.5 text-amber-500" aria-hidden="true">
                    {"★★★★★"}
                  </div>
                </div>
                <blockquote className="text-sm leading-7 text-slate-700">
                  &ldquo;{item.isi}&rdquo;
                </blockquote>
              </div>

              <figcaption className="mt-6 flex items-center gap-3.5 border-t border-amber-200/70 pt-4">
                <IlustrasiWajah indeks={idx} />
                <div>
                  <p className="font-extrabold text-slate-900">{item.nama}</p>
                  <p className="text-xs font-semibold text-amber-800/80">
                    Peserta BLC Surabaya
                  </p>
                </div>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
