"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { ambilKontak, kontakAwal, type Kontak } from "../administrator/konten/data";

function LogoSurabaya() {
  return (
    <div className="flex items-center gap-2.5 rounded-2xl border border-slate-700/80 bg-slate-900/60 px-3.5 py-2 backdrop-blur">
      {/* Lambang ikonik Surabaya (Tugu & Sura-Boyo badge) */}
      <svg viewBox="0 0 64 64" className="h-10 w-10 shrink-0" aria-hidden="true">
        <defs>
          <linearGradient id="sby-shield" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fbbf24" />
            <stop offset="100%" stopColor="#f97316" />
          </linearGradient>
        </defs>
        <path
          d="M32 4 54 12v18c0 14.5-9.5 25-22 30C19.5 55 10 44.5 10 30V12L32 4Z"
          fill="#0f172a"
          stroke="url(#sby-shield)"
          strokeWidth="3"
        />
        {/* Tugu Pahlawan */}
        <path d="M32 12 35 42h-6l3-30Z" fill="#fbbf24" />
        <rect x="26" y="42" width="12" height="4" rx="1" fill="#f97316" />
        {/* Ombak Sura & Boyo */}
        <path
          d="M16 33c3-4 8-4 11 0m10 0c3-4 8-4 11 0"
          fill="none"
          stroke="#38bdf8"
          strokeLinecap="round"
          strokeWidth="2.5"
        />
        <path
          d="M18 49c4-2 8-2 14 0s10 2 14 0"
          fill="none"
          stroke="#22c55e"
          strokeLinecap="round"
          strokeWidth="2.5"
        />
      </svg>
      <div className="leading-tight">
        <p className="text-[10px] font-bold uppercase tracking-widest text-amber-400">
          Pemerintah Kota
        </p>
        <p className="text-xs font-extrabold text-white">Surabaya</p>
      </div>
    </div>
  );
}

export default function Footer() {
  const [k, setK] = useState<Kontak>(kontakAwal);

  useEffect(() => {
    let aktif = true;
    const muat = () => {
      void ambilKontak().then((data) => {
        if (aktif) setK(data);
      });
    };
    const perbarui = (event: StorageEvent) => {
      if (event.key === "blc-konten-kontak" || event.key === null) muat();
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

  return (
    <footer className="relative overflow-hidden bg-slate-800 text-slate-300">
      <Image
        src="/blc/tugu-pahlawan-footer.svg"
        alt=""
        width={360}
        height={160}
        unoptimized
        aria-hidden="true"
        className="pointer-events-none absolute bottom-14 right-5 z-0 hidden w-56 opacity-80 md:block"
      />
      <div className="relative z-10 mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-3">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-3">
              <Image
                src="/blc/logo-blc.svg"
                alt=""
                width={48}
                height={48}
                unoptimized
                className="h-12 w-12"
              />
              <span className="font-bold text-white">
                Broadband Learning Center
                <br />
                Surabaya
              </span>
            </div>
          </div>

          <div className="mt-4 inline-block">
            <LogoSurabaya />
          </div>

          <p className="mt-4 max-w-md text-sm leading-7 text-slate-400">
            Broadband Learning Center adalah program Pemerintah Kota Surabaya
            yang menyediakan pelatihan komputer dengan Gratis yang tersebar di
            seluruh Kota Surabaya.
          </p>
          <div className="mt-5 flex gap-3">
            <a
              href="https://twitter.com/blcsurabaya"
              target="_blank"
              rel="noreferrer"
              aria-label="Twitter"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-600 text-xs font-bold text-slate-300 hover:border-orange-500 hover:text-orange-400"
            >
              X
            </a>
            <a
              href="https://web.facebook.com/pg/blc.sby"
              target="_blank"
              rel="noreferrer"
              aria-label="Facebook"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-600 text-xs font-bold text-slate-300 hover:border-orange-500 hover:text-orange-400"
            >
              f
            </a>
            <a
              href="https://www.instagram.com/blc_surabaya"
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-600 text-xs font-bold text-slate-300 hover:border-orange-500 hover:text-orange-400"
            >
              ig
            </a>
          </div>
        </div>

        <div>
          <h3 className="text-lg font-bold text-white">Tautan Cepat</h3>
          <div className="mt-5 grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
            <Link className="hover:text-orange-400" href="/">Beranda</Link>
            <Link className="hover:text-orange-400" href="/#artikel">Artikel</Link>
            <Link className="hover:text-orange-400" href="/informasi/profil">Tentang BLC</Link>
            <Link className="hover:text-orange-400" href="/lokasi">Lokasi</Link>
            <Link className="hover:text-orange-400" href="/informasi/janji-layanan">Maklumat Pelayanan</Link>
            <Link className="hover:text-orange-400" href="/buku-tamu">Buku Tamu</Link>
            <Link className="hover:text-orange-400" href="/informasi/standar-layanan">Standar Pelayanan</Link>
            <Link className="hover:text-orange-400" href="/kontak">Kontak</Link>
            <Link className="hover:text-orange-400" href="/informasi/belajar">Pembelajaran</Link>
            <Link className="hover:text-orange-400" href="/informasi/pilih-tempat">Pendaftaran</Link>
            <Link className="hover:text-orange-400" href="/informasi/faq">FAQ</Link>
          </div>
        </div>

        <div>
          <h3 className="text-lg font-bold text-white">Hubungi Kami</h3>
          <ul className="mt-5 space-y-3 text-sm text-slate-300">
            {k.alamat && (
              <li className="flex items-start gap-2.5">
                <MapPin size={16} className="mt-0.5 shrink-0 text-amber-400" />
                <span className="leading-relaxed text-slate-400">{k.alamat}</span>
              </li>
            )}
            {k.telepon && (
              <li className="flex items-center gap-2.5">
                <Phone size={16} className="shrink-0 text-amber-400" />
                <span className="text-slate-300">{k.telepon}</span>
              </li>
            )}
            {k.email && (
              <li className="flex items-center gap-2.5">
                <Mail size={16} className="shrink-0 text-amber-400" />
                <a href={`mailto:${k.email}`} className="text-slate-300 hover:text-amber-400">
                  {k.email}
                </a>
              </li>
            )}
            {k.jam && (
              <li className="flex items-center gap-2.5">
                <Clock size={16} className="shrink-0 text-amber-400" />
                <span className="text-slate-400">{k.jam}</span>
              </li>
            )}
          </ul>
        </div>
      </div>

      <div
        className="relative z-10 px-4 py-4 text-center text-xs font-medium text-white"
        style={{ backgroundColor: "#f7931e" }}
      >
        © {new Date().getFullYear()}{" "}
        <strong className="text-white">
          Broadband Learning Center Surabaya
        </strong>
        . Semua Hak Dilindungi.
      </div>
    </footer>
  );
}
