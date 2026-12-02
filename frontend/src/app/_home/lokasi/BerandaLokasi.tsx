"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CalendarDays, MapPin, Navigation, Search } from "lucide-react";
import {
  ambilLokasi,
  type Lokasi as LokasiType,
} from "../../administrator/lokasi/data";

export default function BerandaLokasi() {
  const [daftar, setDaftar] = useState<LokasiType[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let batal = false;

    ambilLokasi()
      .then((data) => {
        if (batal) return;
        const list = Array.isArray(data) ? data.filter((item) => item.aktif) : [];
        setDaftar(list);
      })
      .catch((err) => {
        console.error("Gagal memuat lokasi di halaman utama:", err);
        if (!batal) setDaftar([]);
      })
      .finally(() => {
        if (!batal) setLoading(false);
      });

    return () => {
      batal = true;
    };
  }, []);

  const daftarLokasi = Array.isArray(daftar) ? daftar : [];

  const hitungWilayah = (kata: string) =>
    daftarLokasi.filter((item) =>
      (item.wilayah_surabaya || "").toLowerCase().includes(kata)
    ).length;

  const ringkasanWilayah = [
    { label: "Pusat", jumlah: hitungWilayah("pusat") },
    { label: "Utara", jumlah: hitungWilayah("utara") },
    { label: "Timur", jumlah: hitungWilayah("timur") },
    { label: "Selatan", jumlah: hitungWilayah("selatan") },
    { label: "Barat", jumlah: hitungWilayah("barat") },
  ];

  return (
    <section
      id="lokasi"
      className="relative scroll-mt-20 overflow-hidden bg-[#f4f5f7] text-slate-700"
    >
      {/* POTONGAN DIAGONAL ATAS */}
      <svg
        viewBox="0 0 1440 70"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none block h-10 w-full sm:h-14"
      >
        <polygon points="0,0 1440,0 0,70" fill="#ffffff" />
      </svg>

      <div className="relative mx-auto grid max-w-5xl items-center gap-12 px-6 py-12 sm:py-16 md:grid-cols-[0.95fr_1.05fr]">
        {/* KOLOM KIRI: MOCKUP SMARTPHONE MIRING DENGAN PETA SURABAYA DI DALAMNYA */}
        <div data-landing-parallax className="flex justify-center">
          <div className="relative w-full max-w-[290px] sm:max-w-[310px] md:-rotate-6">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-6 left-1/2 h-10 w-4/5 -translate-x-1/2 rounded-full bg-slate-900/15 blur-xl"
            />

            <div className="relative overflow-hidden rounded-[2.4rem] border-[7px] border-white bg-gradient-to-b from-white to-slate-50 p-4 shadow-[0_28px_60px_-15px_rgba(15,23,42,0.22)] ring-1 ring-slate-200/80">
              <div className="mx-auto mb-3 h-1.5 w-14 rounded-full bg-slate-200" />

              {/* Header aplikasi peta di dalam ponsel */}
              <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
                <div className="flex items-center gap-1.5">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-orange-500 text-[9px] font-black text-white">
                    blc
                  </span>
                  <span className="text-xs font-extrabold tracking-tight text-slate-800">
                    PETA <span className="text-orange-500">BLC</span>
                  </span>
                </div>
                <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                  {loading ? "..." : `${daftarLokasi.length} Titik`}
                </span>
              </div>

              {/* Gambar Peta Surabaya Besar di Layar Ponsel */}
              <Link
                href="/lokasi"
                className="mt-3 block overflow-hidden rounded-2xl border border-amber-100 bg-gradient-to-br from-amber-50/60 via-white to-orange-50/50 p-3 shadow-sm transition hover:border-orange-300"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="https://blc.surabaya.go.id/asset/new2/images/wilayahsby.png"
                  alt="Peta lokasi BLC Surabaya"
                  className="mx-auto h-48 w-full object-contain drop-shadow sm:h-52"
                />
                <p className="mt-2 text-center text-[10px] font-bold uppercase tracking-wider text-orange-600">
                  Jangkauan Wilayah Surabaya
                </p>
              </Link>

              {/* Ringkasan 5 Wilayah */}
              <div className="mt-3 grid grid-cols-5 gap-1">
                {ringkasanWilayah.map((w) => (
                  <Link
                    key={w.label}
                    href="/lokasi"
                    className="rounded-lg border border-slate-100 bg-white py-1.5 text-center shadow-sm transition hover:border-orange-300"
                  >
                    <span className="block text-[11px] font-black text-orange-600">
                      {loading ? "-" : w.jumlah}
                    </span>
                    <span className="block text-[8px] font-semibold text-slate-500">
                      {w.label}
                    </span>
                  </Link>
                ))}
              </div>

              {/* 2 Tombol bawah di layar ponsel */}
              <div className="mt-3.5 grid grid-cols-2 gap-2">
                <Link
                  href="/lokasi"
                  className="inline-flex items-center justify-center gap-1 rounded-full border border-amber-400 bg-white py-1.5 text-[10px] font-bold text-amber-600 transition hover:bg-amber-50"
                >
                  <Search size={11} />
                  Cari BLC
                </Link>
                <Link
                  href="/informasi/pilih-tempat"
                  className="inline-flex items-center justify-center gap-1 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 py-1.5 text-[10px] font-bold text-white shadow-sm"
                >
                  <Navigation size={11} />
                  Daftar Sesi
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* KOLOM KANAN: JUDUL, DESKRIPSI, & 2 TOMBOL PILL BERTUMPUK */}
        <div data-landing-reveal="late" className="text-center md:text-left">
          <p className="text-xl font-extrabold tracking-tight text-orange-500 sm:text-2xl">
            Lokasi BLC
          </p>
          <h2 className="mt-1 text-2xl font-black tracking-tight text-slate-900 sm:text-4xl">
            Temukan Terdekatmu
          </h2>

          <p className="mx-auto mt-4 max-w-md text-xs leading-6 text-slate-500 sm:text-sm sm:leading-7 md:mx-0">
            Broadband Learning Center hadir di Surabaya Pusat, Utara, Timur,
            Selatan, hingga Barat. Jelajahi peta dan titik BLC terdekat untuk
            melihat foto ruangan, instruktur, dan jadwal sesi gratis.
          </p>

          <div className="mt-7 flex flex-col items-center gap-3 md:items-start">
            <Link
              href="/lokasi"
              data-landing-action
              className="inline-flex min-w-[205px] items-center justify-center gap-2 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 px-6 py-2.5 text-xs font-bold text-white shadow-md shadow-orange-200 transition hover:brightness-105"
            >
              <MapPin size={15} />
              Lihat Semua Lokasi
            </Link>

            <Link
              href="/informasi/pilih-tempat"
              data-landing-action
              className="inline-flex min-w-[205px] items-center justify-center gap-2 rounded-full bg-emerald-500 px-6 py-2.5 text-xs font-bold text-white shadow-md shadow-emerald-200 transition hover:bg-emerald-600"
            >
              <CalendarDays size={15} />
              Pilih Tempat &amp; Jadwal
            </Link>
          </div>
        </div>
      </div>

      {/* POTONGAN DIAGONAL BAWAH */}
      <svg
        viewBox="0 0 1440 70"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none block h-10 w-full sm:h-14"
      >
        <polygon points="1440,0 1440,70 0,70" fill="#ffffff" />
      </svg>
    </section>
  );
}
