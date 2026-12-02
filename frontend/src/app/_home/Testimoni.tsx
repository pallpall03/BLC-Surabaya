"use client";

import { useEffect, useState } from "react";
import { Quote } from "lucide-react";
import { ambilTestimoni, type Testimoni as DataTestimoni } from "../administrator/testimoni/data";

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
  const [idAktif, setIdAktif] = useState<DataTestimoni["id"] | null>(null);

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

  const indeksAktif = Math.max(0, daftar.findIndex((item) => item.id === idAktif));
  const testimoni = daftar[indeksAktif];

  return (
    <section
      id="testimoni"
      aria-labelledby="judul-testimoni"
      className="relative isolate scroll-mt-20 overflow-hidden bg-white px-5 py-24 sm:px-8 md:py-32"
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 1440 64"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 top-0 h-9 w-full sm:h-14"
      >
        <path d="M0 0h890C618 20 296 63 0 60Z" fill="#fbbf24" />
        <path d="M0 0h720C489 11 213 31 0 25Z" fill="#221a0a" />
      </svg>

      <div className="mx-auto grid max-w-5xl items-start gap-8 md:grid-cols-[minmax(0,4fr)_minmax(0,6fr)] md:gap-12 lg:gap-16">
        <div data-landing-reveal>
          <span className="inline-flex rounded-full bg-stone-100 px-4 py-1.5 text-sm font-medium text-stone-600">
            Testimoni Peserta
          </span>
          <h2 id="judul-testimoni" className="mt-4 max-w-sm text-3xl leading-tight font-extrabold tracking-tight text-stone-950 italic sm:text-4xl">
            Apa kata <span className="text-amber-700 underline decoration-amber-400 underline-offset-8">peserta BLC?</span>
          </h2>
        </div>

        <div data-landing-reveal="late" className="grid min-w-0 items-center gap-4 md:grid-cols-[minmax(0,1fr)_auto]">
          <div aria-live="polite" aria-atomic="true" className="min-w-0">
            <figure>
              <blockquote className="relative isolate grid min-h-44 place-items-center bg-[#221a0a] px-7 py-8 text-center text-sm leading-relaxed font-medium text-amber-50 wrap-break-word sm:px-12 sm:text-base">
                <Quote aria-hidden="true" className="absolute top-5 left-5 -z-10 size-14 rotate-180 fill-current text-amber-400/20 sm:size-20" />
                <p>&ldquo;{testimoni.isi}&rdquo;</p>
              </blockquote>
              <figcaption className="relative -mt-4 flex items-end gap-3.5 px-5 sm:px-10">
                <IlustrasiWajah indeks={indeksAktif} />
                <div className="min-w-0 pb-0.5 wrap-break-word">
                  <p className="font-bold text-stone-950">{testimoni.nama}</p>
                  <p className="text-xs text-stone-600">Peserta BLC Surabaya</p>
                </div>
              </figcaption>
            </figure>
          </div>

          {daftar.length > 1 && (
            <div role="group" aria-label="Pilih testimoni" className="flex flex-wrap justify-center md:max-h-48 md:flex-col md:flex-nowrap md:justify-start md:overflow-y-auto md:p-1">
              {daftar.map((item, indeks) => (
                <button
                  key={item.id}
                  type="button"
                  aria-label={`Testimoni ${indeks + 1}: ${item.nama}`}
                  aria-pressed={indeks === indeksAktif}
                  data-landing-indicator
                  onClick={() => setIdAktif(item.id)}
                  className="grid size-8 shrink-0 cursor-pointer place-items-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-amber-700"
                >
                  <span aria-hidden="true" className={`size-2.5 rounded-full border ${indeks === indeksAktif ? "border-stone-900 bg-stone-900" : "border-stone-500 bg-white"}`} />
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      <svg
        aria-hidden="true"
        viewBox="0 0 1440 64"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-9 w-full rotate-180 sm:h-14"
      >
        <path d="M0 0h950C647 26 316 65 0 63Z" fill="#e7e5e4" />
        <path d="M0 0h820C553 16 267 43 0 41Z" fill="#fbbf24" />
        <path d="M0 0h630C435 9 193 22 0 18Z" fill="#221a0a" />
      </svg>
    </section>
  );
}
