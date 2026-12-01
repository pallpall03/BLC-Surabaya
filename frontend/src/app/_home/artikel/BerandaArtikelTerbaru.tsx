
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Sparkles, Star } from "lucide-react";
import {
  ambilArtikelLanding,
  ambilKategori,
  formatTanggal,
  type Artikel,
  type Kategori,
} from "../../administrator/artikel/data";

const KUNCI_DATA_ARTIKEL = "blc-data-artikel";

export default function BerandaArtikelTerbaru() {
  // ==========================================
  // STATE DATA ARTIKEL DAN KATEGORI
  // ==========================================

  const [artikel, setArtikel] = useState<Artikel[]>([]);
  const [kategori, setKategori] = useState<Kategori[]>([]);
  const [galat, setGalat] = useState("");

  // ==========================================
  // MEMUAT DATA ARTIKEL DARI ADMIN
  // ==========================================

  useEffect(() => {
    let aktif = true;

    function muatArtikel() {
      void Promise.all([ambilArtikelLanding(), ambilKategori()])
        .then(([daftarArtikel, daftarKategori]) => {
          if (!aktif) return;

          setGalat("");
          setArtikel(
            Array.isArray(daftarArtikel)
              ? daftarArtikel.slice(0, 6)
              : []
          );
          setKategori(
            Array.isArray(daftarKategori)
              ? daftarKategori
              : []
          );
        })
        .catch((e: unknown) => {
          if (!aktif) return;

          setGalat(
            e instanceof Error
              ? e.message
              : "Artikel belum dapat dimuat."
          );
        });
    }

    // MEMPERBARUI ARTIKEL JIKA DATA BERUBAH
    function perbaruiArtikel(e: StorageEvent) {
      if (e.key === KUNCI_DATA_ARTIKEL || e.key === null) {
        muatArtikel();
      }
    }

    muatArtikel();

    window.addEventListener("storage", perbaruiArtikel);

    return () => {
      aktif = false;
      window.removeEventListener("storage", perbaruiArtikel);
    };
  }, []);

  // ==========================================
  // TAMPILAN BAGIAN ARTIKEL TERBARU DI BERANDA
  // ==========================================

  return (
    <section
      id="artikel"
      className="relative scroll-mt-20 overflow-hidden px-4 py-20 sm:px-6"
    >
      {/* DEKORASI BACKGROUND */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-6 top-12 h-40 w-40 bg-[radial-gradient(#f59e0b_1.5px,transparent_1.5px)] bg-[size:16px_16px] opacity-25"
      />

      <div className="relative mx-auto max-w-6xl">

        {/* ======================================
            BAGIAN JUDUL DAN TOMBOL LIHAT SEMUA
        ====================================== */}

        <div className="mb-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/70 bg-amber-100/80 px-3.5 py-1 text-xs font-bold uppercase tracking-[0.2em] text-amber-800 backdrop-blur">
              Artikel
            </span>

            <h2 className="mt-3 text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">
              Artikel <span className="text-orange-500">Terbaru</span>
            </h2>

            <p className="mt-3 max-w-2xl text-slate-600">
              Ikuti artikel seputar Surabaya terkini, kegiatan BLC, dan tips
              &amp; trik penggunaan teknologi informasi.
            </p>
          </div>

          {/* TOMBOL MENUJU HALAMAN DAFTAR ARTIKEL */}
          <Link
            href="/artikel"
            className="inline-flex w-fit shrink-0 items-center gap-2 rounded-full bg-gradient-to-r from-[#f7931e] to-[#fbbf24] px-5 py-3 text-sm font-bold text-white shadow-md shadow-orange-200 transition hover:-translate-y-0.5 hover:shadow-lg"
          >
            Lihat Semua Artikel
            <ArrowRight size={17} />
          </Link>
        </div>

        {/* ======================================
            BAGIAN PESAN ERROR
        ====================================== */}

        {galat ? (
          <p role="alert" className="text-center text-sm text-red-600">
            {galat}
          </p>
        ) : !Array.isArray(artikel) || artikel.length === 0 ? (
          <div className="glass-amber rounded-3xl p-10 text-center text-sm text-amber-900/70">
            Belum ada artikel yang dipublikasikan.
          </div>
        ) : (

          /* ======================================
             BAGIAN KARTU ARTIKEL TERBARU
          ====================================== */

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {artikel.map((item) => {
              // MENGAMBIL NAMA KATEGORI ARTIKEL
              const labelKategori =
                item.kategoriIds
                  .map(
                    (id) =>
                      kategori.find((k) => k.id === id)?.nama
                  )
                  .filter(Boolean)
                  .join(", ") || "Artikel";

              return (
                <Link
                  key={item.id}
                  // KLIK KARTU AKAN MENUJU DAFTAR ARTIKEL
                  href="/artikel"
                  className="glass-amber group relative flex flex-col overflow-hidden rounded-3xl"
                >
                  {/* GAMBAR ARTIKEL */}
                  <div className="relative h-52 w-full overflow-hidden">
                    {item.foto ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={item.foto}
                        alt={item.judul}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center bg-gradient-to-br from-amber-100/90 via-yellow-50 to-orange-100 text-orange-500">
                        <div className="flex flex-col items-center gap-1">
                          <Sparkles
                            size={28}
                            className="text-amber-500"
                          />

                          <span className="text-3xl font-black tracking-tight">
                            BLC
                          </span>
                        </div>
                      </div>
                    )}

                    {/* EFEK HOVER GAMBAR */}
                    <div className="absolute inset-0 flex items-center justify-center bg-slate-900/40 opacity-0 backdrop-blur-[2px] transition group-hover:opacity-100">
                      <span className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#f7931e] to-[#fbbf24] px-4 py-2 text-xs font-bold text-white shadow-lg">
                        Lihat Semua Artikel
                        <ArrowRight size={14} />
                      </span>
                    </div>
                  </div>

                  {/* INFORMASI ARTIKEL */}
                  <div className="flex flex-1 flex-col p-5">

                    {/* KATEGORI DAN LABEL UNGGULAN */}
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="rounded-full bg-amber-200/70 px-2.5 py-0.5 font-bold text-amber-900">
                        {labelKategori}
                      </span>

                      {item.unggulan && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-orange-100 px-2 py-0.5 font-semibold text-orange-700">
                          <Star
                            size={12}
                            className="fill-amber-400 text-amber-500"
                          />
                          Unggulan
                        </span>
                      )}

                      {/* TANGGAL PUBLIKASI */}
                      {item.dipublikasi && (
                        <span className="ml-auto text-[11px] text-slate-500">
                          {formatTanggal(item.dipublikasi)}
                        </span>
                      )}
                    </div>

                    {/* JUDUL ARTIKEL */}
                    <h3 className="mt-3 line-clamp-2 font-bold text-slate-900 transition group-hover:text-orange-600">
                      {item.judul}
                    </h3>

                    {/* RINGKASAN ARTIKEL */}
                    <p className="mt-2 line-clamp-3 flex-1 text-sm leading-6 text-slate-600">
                      {item.ringkasan}
                    </p>

                    {/* LINK LIHAT DETAIL */}
                    <div className="mt-4 flex items-center gap-1.5 text-xs font-extrabold text-orange-600">
                      <span>Lihat Artikel</span>

                      <ArrowRight
                        size={14}
                        className="transition group-hover:translate-x-1"
                      />
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
