"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Briefcase,
  GraduationCap,
  LogIn,
  MapPin,
  TrendingUp,
  Users,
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
    deskripsi:
      "Belajar komputer dan keterampilan digital gratis bersama Pemerintah Kota Surabaya. Cari tahu programnya dan temukan lokasi BLC terdekatmu.",
    gambar: "/images/slide-2.png",
    urutan: 1,
    aktif: true,
  },
  {
    id: -2,
    judul: "Pelatihan Komputer Gratis",
    deskripsi:
      "Temukan pelatihan digital yang terbuka untuk seluruh warga Surabaya di berbagai wilayah.",
    gambar: "/images/profil-blc-ilustrasi.svg",
    urutan: 2,
    aktif: true,
  },
];

function infoStatistik(label: string) {
  const lower = label.toLowerCase();
  if (lower.includes("pelajar")) {
    return {
      ikon: GraduationCap,
      ringkas:
        "Pelajar dan mahasiswa yang aktif mengikuti pelatihan komputer & literasi digital.",
      tautan: "/informasi/belajar",
      tombol: "Lihat Materi",
    };
  }
  if (lower.includes("non")) {
    return {
      ikon: Users,
      ringkas:
        "Masyarakat umum dari berbagai usia yang belajar teknologi informasi secara gratis.",
      tautan: "/lokasi",
      tombol: "Lihat Lokasi",
    };
  }
  if (lower.includes("pekerja")) {
    return {
      ikon: Briefcase,
      ringkas:
        "Pekerja dan pelaku usaha yang mengasah keterampilan perkantoran & bisnis digital.",
      tautan: "/informasi/profil-blc",
      tombol: "Cari Tahu",
    };
  }
  return {
    ikon: TrendingUp,
    ringkas: "Peserta aktif program pelatihan digital BLC Kota Surabaya.",
    tautan: "/informasi/profil-blc",
    tombol: "Selengkapnya",
  };
}

export default function Beranda() {
  const [d, setD] = useState<DataBeranda>(berandaAwal);
  const [slides, setSlides] = useState<FotoSlider[]>(slideBawaan);
  const [indeks, setIndeks] = useState(0);
  const [jeda, setJeda] = useState(false);
  const [ikonDiputar, setIkonDiputar] = useState<Set<number>>(() => new Set());

  const slideAktif = slides[indeks] ?? null;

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

  useEffect(() => {
    if (slides.length < 2 || jeda) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const timer = window.setInterval(() => {
      setIndeks((sebelumnya) => (sebelumnya + 1) % slides.length);
    }, 6000);

    return () => window.clearInterval(timer);
  }, [slides.length, jeda]);

  function slideSebelumnya() {
    if (slides.length === 0) return;
    setIndeks((sebelumnya) => (sebelumnya - 1 + slides.length) % slides.length);
  }

  function slideBerikutnya() {
    if (slides.length === 0) return;
    setIndeks((sebelumnya) => (sebelumnya + 1) % slides.length);
  }

  const subjudul =
    slideAktif?.deskripsi?.trim() ||
    d.deskripsi?.trim() ||
    "Akses pelatihan komputer dan keterampilan digital gratis untuk seluruh warga Surabaya. Cari tahu program belajarnya dan temukan lokasi BLC terdekatmu.";

  return (
    <>
      {/* ==============================================
          HERO / SLIDER BERANDA DENGAN LENGKUNGAN BAWAH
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
        className="relative isolate flex min-h-[620px] items-center justify-center overflow-hidden bg-slate-900 pb-40 pt-28 sm:min-h-[660px] sm:pb-44 sm:pt-32"
      >
        {/* FOTO SLIDER */}
        {slides.filter(slide => slide.gambar && slide.gambar.trim()).map((slide, index) => (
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
              index === indeks ? "opacity-100" : "opacity-0"
            }`}
          />
        ))}

        {/* BACKGROUND JIKA BELUM ADA FOTO */}
        {slides.length === 0 && (
          <div className="absolute inset-0 bg-gradient-to-br from-slate-800 via-slate-900 to-slate-800" />
        )}

        {/* OVERLAY GELAP MERATA */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-slate-900/60"
        />

        <a
          href="/login"
          className="absolute right-4 top-20 z-30 inline-flex items-center gap-2 rounded-full border border-orange-300/50 bg-gradient-to-r from-orange-500 to-amber-500 px-4 py-1 text-xs font-bold text-white shadow-lg hover:from-orange-600 hover:to-amber-600 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white sm:top-24 lg:top-7 lg:px-5 lg:py-3 lg:text-sm"
        >
          <LogIn size={18} aria-hidden="true" />
          Login
        </a>

        {/* TOMBOL PANAH KIRI */}
        {slides.length > 1 && (
          <button
            type="button"
            onClick={slideSebelumnya}
            aria-label="Slide sebelumnya"
            className="absolute left-4 top-[42%] z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/25 text-white backdrop-blur-sm transition hover:bg-orange-500 sm:left-8"
          >
            <ArrowLeft size={20} />
          </button>
        )}

        {/* KONTEN TENGAH: JUDUL, DESKRIPSI, TOMBOL, & TITIK SLIDE */}
        <div className="relative z-10 mx-auto max-w-4xl px-14 text-center sm:px-20">
          <p className="text-2xl font-black tracking-tight text-orange-400 drop-shadow-sm sm:text-4xl">
            {d.judul || "Tahukah Anda Tentang"}
          </p>

          <h1 className="mt-2 text-3xl font-black uppercase leading-tight tracking-tight text-white drop-shadow-[0_3px_12px_rgba(0,0,0,0.45)] sm:text-5xl md:text-6xl">
            {d.sorot || "Broadband Learning Center"}
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-white/90 sm:text-base">
            {subjudul}
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/informasi/profil-blc"
              className="inline-flex items-center gap-2 rounded-full bg-orange-500 px-7 py-3 text-xs font-extrabold uppercase tracking-wider text-white shadow-lg transition hover:scale-105 hover:bg-orange-600 sm:text-sm"
            >
              {d.tombolUtama || "CARI TAHU"}
              <ArrowRight size={16} />
            </Link>

            <a
              href="#lokasi"
              className="inline-flex items-center gap-2 rounded-full border border-white/60 bg-white/15 px-6 py-3 text-xs font-bold text-white backdrop-blur-sm transition hover:bg-white/25 sm:text-sm"
            >
              <MapPin size={15} />
              {d.tombolKedua || "Lihat Lokasi BLC"}
            </a>
          </div>

          {slides.length > 1 && (
            <div className="mt-6 inline-flex items-center gap-2 rounded-full bg-black/30 px-4 py-2 backdrop-blur-sm">
              {slides.filter(slide => slide.gambar && slide.gambar.trim()).map((slide, index) => (
                <button
                  key={slide.id}
                  type="button"
                  onClick={() => setIndeks(index)}
                  aria-label={`Tampilkan slide ${index + 1}`}
                  aria-current={index === indeks ? "true" : undefined}
                  className={`h-2 rounded-full transition-all ${
                    index === indeks
                      ? "w-6 bg-orange-500"
                      : "w-2 bg-white/60 hover:bg-white"
                  }`}
                />
              ))}
            </div>
          )}
        </div>

        {/* TOMBOL PANAH KANAN */}
        {slides.length > 1 && (
          <button
            type="button"
            onClick={slideBerikutnya}
            aria-label="Slide berikutnya"
            className="absolute right-4 top-[42%] z-20 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/25 text-white backdrop-blur-sm transition hover:bg-orange-500 sm:right-8"
          >
            <ArrowRight size={20} />
          </button>
        )}

        {/* LENGKUNGAN PUTIH CEMBUNG DI BAGIAN BAWAH HERO */}
        <svg
          viewBox="0 0 1440 96"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-14 w-full sm:h-24"
        >
          <path d="M0,96 Q720,0 1440,96 L1440,96 L0,96 Z" fill="#ffffff" />
        </svg>
      </section>

      {/* ==============================================
          3 KOTAK STATISTIK MENGAMBANG DI ATAS LENGKUNGAN
      ============================================== */}
      {d.statistik.length > 0 && (
        <section
          aria-label="Statistik peserta BLC"
          className="relative z-20 bg-white px-4 pb-16 pt-2 sm:px-6"
        >
          <div className="mx-auto -mt-20 grid max-w-5xl grid-cols-1 items-start gap-12 sm:-mt-24 md:grid-cols-3 md:gap-7">
            {d.statistik.map((s, i) => {
              const info = infoStatistik(s.label);
              const Ikon = info.ikon;
              const kartuTengah = i === 1 && d.statistik.length === 3;

              return (
                <article
                  key={i}
                  className={`relative rounded-xl border border-slate-100 bg-white px-6 pb-9 pt-12 text-center shadow-[0_18px_40px_-15px_rgba(15,23,42,0.14)] transition hover:-translate-y-1 ${
                    kartuTengah ? "md:-translate-y-5" : ""
                  }`}
                >
                  {/* Ikon lingkaran di tengah atas kartu */}
                  <span className="absolute -top-8 left-1/2 flex h-16 w-16 -translate-x-1/2 items-center justify-center rounded-full bg-gradient-to-br from-orange-500 to-amber-500 text-white shadow-lg ring-4 ring-white">
                    <button
                      type="button"
                      aria-label={`Putar ikon ${s.label}`}
                      aria-pressed={ikonDiputar.has(i)}
                      onClick={() =>
                        setIkonDiputar((sebelumnya) => {
                          const berikutnya = new Set(sebelumnya);
                          if (berikutnya.has(i)) berikutnya.delete(i);
                          else berikutnya.add(i);
                          return berikutnya;
                        })
                      }
                      className={`stat-icon flex h-full w-full items-center justify-center rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-700 ${
                        ikonDiputar.has(i) ? "is-rotated" : ""
                      }`}
                    >
                      <Ikon size={26} />
                    </button>
                  </span>

                  <p className="text-3xl font-black tracking-tight text-amber-600 sm:text-4xl">
                    {s.angka}
                  </p>

                  <h2 className="mt-1.5 text-base font-bold text-slate-800 sm:text-lg">
                    {s.label}
                  </h2>

                  <p className="mt-2.5 text-xs leading-5 text-slate-500">
                    {info.ringkas}
                  </p>

                  {/* Tombol kecil menempel di bawah tengah kartu */}
                  <Link
                    href={info.tautan}
                    className="absolute -bottom-4 left-1/2 inline-flex -translate-x-1/2 items-center gap-1 whitespace-nowrap rounded bg-amber-500 px-5 py-2 text-[11px] font-bold uppercase tracking-wider text-white shadow-md transition hover:bg-orange-600"
                  >
                    {info.tombol}
                  </Link>
                </article>
              );
            })}
          </div>
        </section>
      )}
    </>
  );
}
