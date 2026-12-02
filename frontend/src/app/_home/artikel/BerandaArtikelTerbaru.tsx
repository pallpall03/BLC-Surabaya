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

function FotoArtikel({
  src,
  alt,
  isCenter,
}: {
  src: string | null;
  alt: string;
  isCenter: boolean;
}) {
  const [gagal, setGagal] = useState(false);

  return (
    <div
      className={`relative w-full overflow-hidden bg-amber-50 ${
        isCenter ? "h-52 sm:h-60" : "h-44 sm:h-48"
      }`}
    >
      {src && !gagal ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={alt}
          onError={() => setGagal(true)}
          className="artikel-img h-full w-full object-cover group-hover:scale-105"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-amber-100 via-orange-50 to-amber-200 text-orange-500">
          <div className="flex flex-col items-center gap-1">
            <Sparkles size={24} className="text-amber-500" />
            <span className="text-2xl font-black tracking-tight">BLC</span>
          </div>
        </div>
      )}
    </div>
  );
}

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
      <div className="relative mx-auto max-w-6xl">
        {/* JUDUL & DESKRIPSI TENGAH */}
        <div data-landing-reveal className="mb-12 text-center">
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
                    className="absolute -left-3 top-28 z-20 hidden h-9 w-9 items-center justify-center rounded-full border border-amber-200 bg-white/95 text-orange-600 shadow-md transition hover:bg-orange-500 hover:text-white md:flex"
                  >
                    <ArrowLeft size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={artikelBerikutnya}
                    aria-label="Artikel berikutnya"
                    className="absolute -right-3 top-28 z-20 hidden h-9 w-9 items-center justify-center rounded-full border border-amber-200 bg-white/95 text-orange-600 shadow-md transition hover:bg-orange-500 hover:text-white md:flex"
                  >
                    <ArrowRight size={16} />
                  </button>
                </>
              )}

              <div
                className={`mx-auto grid items-center gap-6 ${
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
                      .join(", ") || "Artikel";

                  return (
                    <Link
                      key={`${item.id}-${slotIdx}`}
                      href="/artikel"
                      className={`artikel-card group flex flex-col overflow-hidden rounded-2xl border border-amber-100 bg-white transition hover:-translate-y-1 hover:border-orange-200 ${
                        isCenter
                          ? "shadow-xl shadow-orange-900/10"
                          : "shadow-md shadow-slate-900/5"
                      }`}
                    >
                      {/* GAMBAR ARTIKEL DI DALAM KOTAK ATAS */}
                      <FotoArtikel
                        key={item.foto ?? `no-foto-${item.id}`}
                        src={item.foto}
                        alt={item.judul}
                        isCenter={isCenter}
                      />

                      {/* KATEGORI & TULISAN DI BAWAH KOTAK GAMBAR */}
                      <div className="flex flex-1 flex-col p-5">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                          <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-900">
                            {labelKategori}
                          </span>

                          {item.dipublikasi && (
                            <span className="ml-auto text-[11px] text-slate-400">
                              {formatTanggal(item.dipublikasi)}
                            </span>
                          )}
                        </div>

                        <h3 className="mt-3 line-clamp-2 text-base font-bold text-slate-900 transition group-hover:text-orange-600">
                          {item.judul}
                        </h3>

                        <p className="mt-2 line-clamp-2 flex-1 text-xs leading-5 text-slate-600 sm:text-sm">
                          {item.ringkasan || "Belum ada ringkasan artikel."}
                        </p>

                        <div className="mt-4 flex items-center gap-1.5 text-xs font-extrabold text-orange-600">
                          <span>Baca Selengkapnya</span>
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
            </div>

            {/* INDIKATOR GARIS DI BAWAH KARTU TENGAH */}
            {total > 1 && (
              <div className="mt-7 flex items-center justify-center gap-1.5">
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
                data-landing-action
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
