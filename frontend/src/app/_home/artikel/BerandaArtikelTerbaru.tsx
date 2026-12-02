"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Sparkles } from "lucide-react";
import {
  ambilArtikelLanding,
  ambilKategori,
  formatTanggal,
  type Artikel,
  type Kategori,
} from "../../administrator/artikel/data";

const KUNCI_DATA_ARTIKEL = "blc-data-artikel";

export default function BerandaArtikelTerbaru() {
  const [artikel, setArtikel] = useState<Artikel[]>([]);
  const [kategori, setKategori] = useState<Kategori[]>([]);
  const [indeksAktif, setIndeksAktif] = useState(0);
  const [jeda, setJeda] = useState(false);
  const [galat, setGalat] = useState("");

  useEffect(() => {
    let aktif = true;

    function muatArtikel() {
      void Promise.all([ambilArtikelLanding(), ambilKategori()])
        .then(([daftarArtikel, daftarKategori]) => {
          if (!aktif) return;

          const hasilArtikel = Array.isArray(daftarArtikel)
            ? daftarArtikel.slice(0, 12)
            : [];

          setGalat("");
          setArtikel(hasilArtikel);
          setKategori(Array.isArray(daftarKategori) ? daftarKategori : []);
          setIndeksAktif(hasilArtikel.length >= 3 ? 1 : 0);
        })
        .catch((e: unknown) => {
          if (!aktif) return;

          setGalat(
            e instanceof Error ? e.message : "Artikel belum dapat dimuat."
          );
        });
    }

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

  useEffect(() => {
    if (artikel.length < 2 || jeda) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const timer = window.setInterval(() => {
      setIndeksAktif((sebelumnya) => (sebelumnya + 1) % artikel.length);
    }, 4500);

    return () => window.clearInterval(timer);
  }, [artikel.length, jeda]);

  const total = artikel.length;

  function artikelSebelumnya() {
    if (total === 0) return;
    setIndeksAktif((sebelumnya) => (sebelumnya - 1 + total) % total);
  }

  function artikelBerikutnya() {
    if (total === 0) return;
    setIndeksAktif((sebelumnya) => (sebelumnya + 1) % total);
  }
  const posisiIndeks =
    total === 0
      ? []
      : total === 1
        ? [0]
        : total === 2
          ? [indeksAktif % 2, (indeksAktif + 1) % 2]
          : [
              (indeksAktif - 1 + total) % total,
              indeksAktif % total,
              (indeksAktif + 1) % total,
            ];

  return (
    <section
      id="artikel"
      className="relative scroll-mt-20 overflow-hidden bg-white px-4 py-20 sm:px-6"
    >
      <div className="relative mx-auto max-w-5xl">
        {/* JUDUL & DESKRIPSI TENGAH */}
        <div className="mb-12 text-center">
          <h2 className="text-2xl font-bold tracking-tight text-slate-800 sm:text-3xl">
            Artikel{" "}
            <span className="border-b-2 border-orange-400 pb-0.5 text-orange-500">
              Terbaru
            </span>
          </h2>

          <p className="mx-auto mt-4 max-w-lg text-xs leading-6 text-slate-500 sm:text-sm">
            Ikuti artikel seputar Surabaya terkini, kegiatan BLC, dan tips &amp;
            trik penggunaan teknologi informasi.
          </p>
        </div>

        {/* PESAN ERROR / KOSONG / KARTU ARTIKEL */}
        {galat ? (
          <p role="alert" className="text-center text-sm text-red-600">
            {galat}
          </p>
        ) : total === 0 ? (
          <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-10 text-center text-sm text-amber-900/70">
            Belum ada artikel yang dipublikasikan.
          </div>
        ) : (
          <div
            onMouseEnter={() => setJeda(true)}
            onMouseLeave={() => setJeda(false)}
            onFocusCapture={() => setJeda(true)}
            onBlurCapture={() => setJeda(false)}
          >
            {/* 3 KARTU BERJEJER DENGAN KARTU TENGAH LEBIH BESAR */}
            <div className="relative">
              {total > 1 && (
                <>
                  <button
                    type="button"
                    onClick={artikelSebelumnya}
                    aria-label="Artikel sebelumnya"
                    className="absolute -left-3 top-1/2 z-20 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-amber-200 bg-white/95 text-orange-600 shadow-md transition hover:bg-orange-500 hover:text-white md:flex"
                  >
                    <ArrowLeft size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={artikelBerikutnya}
                    aria-label="Artikel berikutnya"
                    className="absolute -right-3 top-1/2 z-20 hidden h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-amber-200 bg-white/95 text-orange-600 shadow-md transition hover:bg-orange-500 hover:text-white md:flex"
                  >
                    <ArrowRight size={16} />
                  </button>
                </>
              )}
              <div
                className={`mx-auto grid items-center gap-5 ${
                  posisiIndeks.length === 1
                    ? "max-w-md grid-cols-1"
                    : posisiIndeks.length === 2
                      ? "max-w-3xl grid-cols-1 md:grid-cols-2"
                      : "grid-cols-1 md:grid-cols-[0.9fr_1.15fr_0.9fr]"
                }`}
              >
              {posisiIndeks.map((artikelIdx, slotIdx) => {
                const item = artikel[artikelIdx];
                if (!item) return null;

                const isCenter =
                  posisiIndeks.length === 1 ||
                  (posisiIndeks.length === 3 && slotIdx === 1) ||
                  (posisiIndeks.length === 2 && slotIdx === 0);

                const labelKategori =
                  item.kategoriIds
                    .map((id) => kategori.find((k) => k.id === id)?.nama)
                    .filter(Boolean)
                    .join(", ") || "Artikel BLC";

                return (
                  <Link
                    key={`${item.id}-${slotIdx}`}
                    href="/artikel"
                    title={item.judul}
                    className={`artikel-card group relative block overflow-hidden bg-slate-100 ${
                      isCenter
                        ? "h-56 shadow-xl shadow-slate-900/15 sm:h-64"
                        : "h-44 shadow-md shadow-slate-900/10 sm:h-48"
                    }`}
                  >
                    {item.foto ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={item.foto}
                        alt={item.judul}
                        className="artikel-img h-full w-full object-cover group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-amber-100 via-orange-50 to-amber-200 text-orange-500">
                        <div className="flex flex-col items-center gap-1">
                          <Sparkles size={24} className="text-amber-500" />
                          <span className="text-2xl font-black tracking-tight">
                            BLC
                          </span>
                        </div>
                      </div>
                    )}

                    {/* OVERLAY TINT ORANYE SAAT HOVER (DAN SELALU TERLIHAT JIKA TANPA FOTO) */}
                    <div
                      className={`artikel-overlay absolute inset-0 flex flex-col justify-between bg-orange-400/80 p-5 text-white ${
                        item.foto
                          ? "opacity-0 group-focus-within:opacity-100 group-hover:opacity-100"
                          : "opacity-100"
                      }`}
                    >
                      <div>
                        <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-amber-50">
                          {labelKategori}
                        </span>
                        <h3 className="mt-1 line-clamp-2 text-sm font-bold leading-snug sm:text-base">
                          {item.judul}
                        </h3>
                        {item.ringkasan && (
                          <p className="mt-1.5 line-clamp-2 text-xs leading-5 text-white/90">
                            {item.ringkasan}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center justify-between text-[11px] font-semibold">
                        <span>
                          {item.dipublikasi
                            ? formatTanggal(item.dipublikasi)
                            : ""}
                        </span>
                        <span className="inline-flex items-center gap-1 font-bold">
                          Baca <ArrowRight size={13} />
                        </span>
                      </div>
                    </div>

                    {/* LABEL RINGKAS DI MOBILE AGAR JUDUL TETAP TERBACA */}
                    {item.foto && (
                      <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent px-3 pb-2.5 pt-6 md:hidden">
                        <p className="truncate text-xs font-bold text-white">
                          {item.judul}
                        </p>
                      </div>
                    )}
                  </Link>
                );
              })}
              </div>
            </div>

            {/* INDIKATOR GARIS DI BAWAH KARTU TENGAH */}
            {total > 1 && (
              <div className="mt-6 flex items-center justify-center gap-1.5">
                {artikel.map((item, idx) => {
                  const aktif = idx === indeksAktif % total;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setIndeksAktif(idx)}
                      aria-label={`Tampilkan artikel ${idx + 1}: ${item.judul}`}
                      aria-current={aktif ? "true" : undefined}
                      className={`h-1 rounded-full transition-all ${
                        aktif
                          ? "w-6 bg-orange-500"
                          : "w-3 bg-orange-200 hover:bg-orange-400"
                      }`}
                    />
                  );
                })}
              </div>
            )}

            {/* TAUTAN LIHAT SEMUA ARTIKEL */}
            <div className="mt-7 text-center">
              <Link
                href="/artikel"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-orange-600 transition hover:text-orange-700 hover:underline sm:text-sm"
              >
                Lihat Semua Artikel
                <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
