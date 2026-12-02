"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Sparkles,
} from "lucide-react";

import {
  ambilBeranda,
  berandaAwal,
  type Beranda as DataBeranda,
} from "../administrator/konten/data";

import {
  ambilFotoSlider,
  type FotoSlider,
} from "../administrator/slider/data";

const slideBawaan: FotoSlider[] = [
  {
    id: -1,
    judul: "Apa itu Broadband Learning Center?",
    deskripsi: "Belajar dan mengembangkan keterampilan digital bersama BLC Surabaya.",
    gambar: "/images/slide-2.png",
    urutan: 1,
    aktif: true,
  },
  {
    id: -2,
    judul: "Pelatihan Komputer Gratis",
    deskripsi: "Temukan pelatihan digital yang terbuka untuk seluruh warga Surabaya.",
    gambar: "/images/profil-blc-ilustrasi.svg",
    urutan: 2,
    aktif: true,
  },
];

export default function Beranda() {
  // ==================================================
  // STATE DATA BERANDA
  // ==================================================

  const [d, setD] = useState<DataBeranda>(berandaAwal);
  const [slides, setSlides] = useState<FotoSlider[]>(slideBawaan);
  const [indeks, setIndeks] = useState(0);
  const [jeda, setJeda] = useState(false);

  const slideAktif = slides[indeks] ?? null;

  // ==================================================
  // MENGAMBIL DATA KONTEN BERANDA
  // ==================================================

  useEffect(() => {
    let aktif = true;

    const muat = () => {
      void ambilBeranda().then((data) => {
        if (aktif) setD(data);
      });
    };

    const perbarui = (event: StorageEvent) => {
      if (event.key === "blc-konten-beranda" || event.key === null) {
        muat();
      }
    };

    muat();

    window.addEventListener("storage", perbarui);
    window.addEventListener("konten-berubah", muat);

    return () => {
      aktif = false;
      window.removeEventListener("storage", perbarui);
      window.removeEventListener("konten-berubah", muat);
    };
  }, []);

  // ==================================================
  // MENGAMBIL DATA FOTO SLIDER DARI ADMIN
  // ==================================================

  useEffect(() => {
    let aktif = true;

    const muat = () => {
      void ambilFotoSlider()
        .then((data) => {
          const foto = data
            .filter(
              (slide) =>
                slide.aktif &&
                slide.gambar &&
                slide.gambar.trim() !== ""
            )
            .sort((a, b) => a.urutan - b.urutan);

          if (aktif) {
            setSlides(foto.length > 0 ? foto : slideBawaan);
            setIndeks(0);
          }
        })
        .catch((error) => {
          console.error("Gagal memuat foto slider:", error);
        });
    };

    const perbarui = (event: StorageEvent) => {
      if (event.key === "blc-foto-slider" || event.key === null) {
        muat();
      }
    };

    muat();

    window.addEventListener("slider-berubah", muat);
    window.addEventListener("storage", perbarui);

    return () => {
      aktif = false;
      window.removeEventListener("slider-berubah", muat);
      window.removeEventListener("storage", perbarui);
    };
  }, []);

  // ==================================================
  // SLIDER OTOMATIS SETIAP 6 DETIK
  // ==================================================

  useEffect(() => {
    if (slides.length < 2 || jeda) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const timer = window.setInterval(() => {
      setIndeks((sebelumnya) => {
        return (sebelumnya + 1) % slides.length;
      });
    }, 6000);

    return () => window.clearInterval(timer);
  }, [slides.length, jeda]);

  // ==================================================
  // NAVIGASI SLIDER
  // ==================================================

  function slideSebelumnya() {
    if (slides.length === 0) return;

    setIndeks(
      (sebelumnya) =>
        (sebelumnya - 1 + slides.length) % slides.length
    );
  }

  function slideBerikutnya() {
    if (slides.length === 0) return;

    setIndeks(
      (sebelumnya) =>
        (sebelumnya + 1) % slides.length
    );
  }

  // ==================================================
  // TAMPILAN UTAMA BERANDA
  // ==================================================

  return (
    <>
      {/* ==============================================
          HERO / SLIDER BERANDA
      ============================================== */}

      <section
        id="beranda"
        role="region"
        aria-roledescription="carousel"
        aria-label="Slide beranda"
        onMouseEnter={() => setJeda(true)}
        onMouseLeave={() => setJeda(false)}
        onFocusCapture={() => setJeda(true)}
        onBlurCapture={() => setJeda(false)}
        className="relative isolate min-h-[600px] overflow-hidden bg-slate-900 pt-20"
      >
        {/* FOTO SLIDER */}

        {slides.map((slide, index) => (
          <Image
            key={slide.id}
            src={slide.gambar}
            alt={slide.judul || "Foto kegiatan BLC Surabaya"}
            fill
            unoptimized
            priority={index === 0}
            sizes="100vw"
            aria-hidden={index !== indeks}
            className={`object-cover transition-opacity duration-1000 ${
              index === indeks
                ? "opacity-100"
                : "opacity-0"
            }`}
          />
        ))}

        {/* BACKGROUND JIKA BELUM ADA FOTO */}

        {slides.length === 0 && (
          <div className="absolute inset-0 bg-gradient-to-br from-amber-100 via-orange-50 to-orange-200" />
        )}

        {/* OVERLAY GELAP AGAR FOTO TETAP JELAS DAN TULISAN TERBACA */}

        {slides.length > 0 && (
          <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/45 to-black/10" />
        )}

        {/* DEKORASI */}

        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-8 top-36 h-32 w-32 bg-[radial-gradient(#fbbf24_1.5px,transparent_1.5px)] bg-[size:16px_16px] opacity-40"
        />

        {/* KONTEN JUDUL SLIDER */}

        <div className="relative mx-auto flex min-h-[600px] max-w-6xl items-center px-4 pb-24 sm:px-6">
          <div
            key={slideAktif?.id ?? "konten-beranda"}
            className="max-w-2xl animate-[fadeIn_0.7s_ease-in-out]"
          >
            <span
              className={`mb-5 inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-bold uppercase tracking-widest shadow-sm ${
                slides.length > 0
                  ? "border-white/30 bg-white/15 text-white backdrop-blur"
                  : "border-amber-300 bg-amber-100 text-amber-800"
              }`}
            >
              <Sparkles size={14} className="text-amber-400" />
              {d.lencana || "Pelatihan Digital Gratis Surabaya"}
            </span>

            {/* JUDUL MENGIKUTI SLIDE AKTIF */}

            <h1
              className={`text-4xl font-black leading-tight tracking-tight sm:text-5xl md:text-6xl ${
                slides.length > 0
                  ? "text-white"
                  : "text-slate-900"
              }`}
            >
              {slideAktif?.judul || d.judul}

              {!slideAktif?.judul && d.sorot && (
                <span className="mt-2 block bg-gradient-to-r from-orange-400 to-amber-300 bg-clip-text text-transparent">
                  {d.sorot}
                </span>
              )}
            </h1>

            {/* DESKRIPSI MENGIKUTI SLIDE AKTIF */}

            {(slideAktif?.deskripsi || d.deskripsi) && (
              <p
                className={`mt-6 max-w-xl text-base leading-relaxed sm:text-lg ${
                  slides.length > 0
                    ? "text-white/90"
                    : "text-slate-600"
                }`}
              >
                {slideAktif?.deskripsi || d.deskripsi}
              </p>
            )}

            {/* TOMBOL BERANDA */}

            <div className="mt-8 flex flex-wrap gap-3">
              {d.tombolUtama && (
                <Link
                  href="/informasi"
                  className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-orange-500 to-amber-400 px-7 py-3.5 text-sm font-extrabold text-white shadow-lg transition hover:scale-105 hover:shadow-xl"
                >
                  {d.tombolUtama}
                  <ArrowRight size={16} />
                </Link>
              )}

              <a
                href="#lokasi"
                className={`rounded-full border px-6 py-3.5 text-sm font-bold transition ${
                  slides.length > 0
                    ? "border-white/60 bg-white/15 text-white backdrop-blur hover:bg-white/30"
                    : "border-amber-300 bg-white text-amber-900 hover:bg-amber-50"
                }`}
              >
                {d.tombolKedua || "Lihat Lokasi BLC"}
              </a>
            </div>
          </div>
        </div>

        {/* TOMBOL NAVIGASI SLIDER */}

        {slides.length > 1 && (
          <div className="absolute inset-x-0 bottom-8 z-20 flex items-center justify-between px-5 sm:px-10">
            <button
              type="button"
              onClick={slideSebelumnya}
              aria-label="Slide sebelumnya"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-white/50 bg-black/30 text-white backdrop-blur transition hover:bg-orange-500"
            >
              <ChevronLeft size={23} />
            </button>

            {/* INDIKATOR SLIDE */}

            <div className="flex items-center gap-2 rounded-full bg-black/30 px-4 py-3 backdrop-blur">
              {slides.map((slide, index) => (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => setIndeks(index)}
                  aria-label={`Tampilkan slide ${index + 1}`}
                  aria-current={
                    index === indeks ? "true" : undefined
                  }
                  className={`h-2.5 rounded-full transition-all ${
                    index === indeks
                      ? "w-8 bg-amber-400"
                      : "w-2.5 bg-white/60 hover:bg-white"
                  }`}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={slideBerikutnya}
              aria-label="Slide berikutnya"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-white/50 bg-black/30 text-white backdrop-blur transition hover:bg-orange-500"
            >
              <ChevronRight size={23} />
            </button>
          </div>
        )}
      </section>

      {/* ==============================================
          STATISTIK BLC
          DILETAKKAN DI LUAR SLIDER
      ============================================== */}

      {d.statistik.length > 0 && (
        <section
          aria-label="Statistik peserta BLC"
          className="relative z-10 mt-8 px-4 pb-10 sm:px-6"
        >
          <div className="mx-auto grid max-w-5xl grid-cols-1 gap-5 sm:grid-cols-3">
            {d.statistik.map((s, i) => (
              <div
                key={i}
                className="rounded-3xl border border-amber-200 bg-gradient-to-br from-amber-50 to-orange-50 p-6 text-center shadow-md"
              >
                <p className="bg-gradient-to-r from-orange-600 to-amber-500 bg-clip-text text-3xl font-black text-transparent sm:text-4xl">
                  {s.angka}
                </p>

                <p className="mt-2 text-xs font-bold uppercase tracking-wider text-amber-900/75 sm:text-sm">
                  {s.label}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
