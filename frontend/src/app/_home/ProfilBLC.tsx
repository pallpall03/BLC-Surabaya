"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, Laptop, MapPin, Sparkles, Users } from "lucide-react";
import {
  ambilProfilBlc,
  profilBlcAwal,
  type ProfilBlc,
} from "../administrator/konten/data";

const ilustrasiDefault = "/images/profil-blc-ilustrasi.svg";

const manfaat = [
  { ikon: Laptop, judul: "Pembelajaran Digital", teks: "Kelas komputer dan teknologi yang mudah diikuti." },
  { ikon: Users, judul: "Terbuka untuk Semua", teks: "Kesempatan belajar bagi seluruh masyarakat Surabaya." },
  { ikon: MapPin, judul: "Dekat dengan Warga", teks: "Layanan BLC tersebar di berbagai lokasi kota." },
];

export default function ProfilBLC() {
  const [profil, setProfil] = useState<ProfilBlc>(profilBlcAwal);

  useEffect(() => {
    let aktif = true;
    const muat = () => {
      void ambilProfilBlc().then((data) => {
        if (aktif) setProfil(data);
      });
    };
    const perbarui = (event: StorageEvent) => {
      if (event.key === "blc-konten-profil" || event.key === null) muat();
    };

    muat();
    window.addEventListener("konten-berubah", muat);
    window.addEventListener("storage", perbarui);
    return () => {
      aktif = false;
      window.removeEventListener("konten-berubah", muat);
      window.removeEventListener("storage", perbarui);
    };
  }, []);

  const gambar = profil.gambar.trim() || ilustrasiDefault;

  return (
    <section id="profil-blc" className="relative scroll-mt-24 overflow-hidden bg-white px-4 py-20 sm:px-6">
      <div aria-hidden="true" className="absolute -left-24 top-20 h-72 w-72 rounded-full bg-orange-100/60 blur-3xl" />
      <div aria-hidden="true" className="absolute -right-24 bottom-10 h-80 w-80 rounded-full bg-amber-100/70 blur-3xl" />
      <div
        aria-hidden="true"
        className="absolute right-10 top-10 h-40 w-40 opacity-30 [background-image:radial-gradient(#f59e0b_1.5px,transparent_1.5px)] [background-size:16px_16px]"
      />

      <div className="relative mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[0.95fr_1.05fr]">
        <div className="relative order-2 lg:order-1">
          <div className="absolute -inset-5 rounded-[2.8rem] bg-gradient-to-br from-orange-200/60 via-amber-100/50 to-teal-100/40 blur-2xl" />
          <div className="relative overflow-hidden rounded-[2rem] border border-white bg-gradient-to-br from-orange-50 via-white to-amber-50 p-3 shadow-2xl shadow-orange-900/10">
            <div className="overflow-hidden rounded-[1.45rem] bg-white">
              <Image
                src={gambar}
                alt="Ilustrasi kegiatan belajar di BLC Surabaya"
                width={800}
                height={600}
                unoptimized
                sizes="(max-width: 1024px) 92vw, 520px"
                className="h-auto w-full"
              />
            </div>
          </div>

          <div className="absolute -left-3 top-8 hidden items-center gap-3 rounded-2xl border border-white bg-white/95 px-4 py-3 shadow-xl backdrop-blur sm:flex">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-500 text-sm font-black text-white">blc</span>
            <span>
              <span className="block text-xs font-extrabold text-slate-800">BLC Surabaya</span>
              <span className="block text-[10px] text-slate-400">Digital Learning Center</span>
            </span>
          </div>

          <div className="absolute -bottom-5 right-4 flex items-center gap-2 rounded-2xl border border-white bg-white/95 px-4 py-3 text-xs font-bold text-teal-700 shadow-xl backdrop-blur">
            <Sparkles size={16} className="text-orange-500" />
            Belajar, berkarya, berinovasi
          </div>
        </div>

        <div className="order-1 lg:order-2">
          <span className="inline-flex items-center gap-2 rounded-full border border-orange-200 bg-orange-50 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-orange-600">
            <span className="h-2 w-2 rounded-full bg-orange-500" />
            Profil BLC
          </span>
          <h2 className="mt-5 text-3xl font-black leading-tight tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
            {profil.judul || "Profil BLC Surabaya"}
          </h2>
          <p className="mt-5 max-w-2xl text-sm leading-7 text-slate-600 sm:text-base sm:leading-8">
            {profil.deskripsi ||
              "Broadband Learning Center Surabaya adalah pusat pembelajaran digital yang membuka akses pengetahuan, keterampilan, dan teknologi bagi seluruh masyarakat Surabaya."}
          </p>

          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {manfaat.map((item) => {
              const Ikon = item.ikon;
              return (
                <div key={item.judul} className="rounded-2xl border border-orange-100 bg-orange-50/60 p-4">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-orange-500 shadow-sm">
                    <Ikon size={20} />
                  </span>
                  <h3 className="mt-3 text-sm font-extrabold text-slate-800">{item.judul}</h3>
                  <p className="mt-1.5 text-xs leading-5 text-slate-500">{item.teks}</p>
                </div>
              );
            })}
          </div>

          <Link
            href="/informasi/profil-blc"
            className="mt-8 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-orange-500 to-amber-500 px-6 py-3 text-sm font-extrabold text-white shadow-lg shadow-orange-200 transition hover:-translate-y-0.5 hover:shadow-xl"
          >
            Lihat Profil Lengkap <ArrowRight size={17} />
          </Link>
        </div>
      </div>
    </section>
  );
}
