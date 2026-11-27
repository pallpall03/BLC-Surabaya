"use client";

import { useEffect, useState } from "react";
import {
  ambilProfilBlc,
  profilBlcAwal,
  type ProfilBlc,
} from "../../administrator/konten/data";

export default function Informasi() {
  const [profil, setProfil] = useState<ProfilBlc>(profilBlcAwal);

  useEffect(() => {
    let aktif = true;
    const muat = () => {
      void ambilProfilBlc()
        .then((data) => {
          if (aktif) setProfil(data);
        })
        .catch((error) => {
          console.error("Gagal memuat profil BLC:", error);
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

  return (
    <section id="informasi" className="scroll-mt-20 bg-white px-4 py-20 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <div className="mb-12 text-center">
          <h2 className="text-sm font-bold uppercase tracking-[0.25em] text-orange-500">Tentang Kami</h2>
          <h3 className="mt-3 text-3xl font-extrabold text-slate-800">
            Broadband Learning Center Surabaya
          </h3>
          <span className="mx-auto mt-5 block h-1 w-16 rounded-full bg-orange-500" />
        </div>

        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div className="order-2 lg:order-1">
            <p className="max-w-xl text-base leading-8 text-slate-600 sm:text-lg">
              {profil.deskripsi ||
                "Broadband Learning Center adalah program Pemerintah Kota Surabaya yang menyediakan pelatihan komputer dengan Gratis yang tersebar di seluruh Kota Surabaya."}
            </p>
            <a
              href="/informasi/profil"
              className="mt-7 inline-flex rounded-md bg-orange-500 px-7 py-3 text-sm font-bold text-white transition hover:bg-orange-600"
            >
              Selengkapnya
            </a>
          </div>
          <div className="order-1 flex justify-center lg:order-2">
            {profil.gambar ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={profil.gambar}
                alt={profil.judul}
                className="max-h-96 w-full max-w-lg rounded-2xl object-cover"
              />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src="https://blc.surabaya.go.id/asset/new2/images/svg/about.svg"
                alt="Tentang Broadband Learning Center Surabaya"
                className="w-full max-w-lg"
              />
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
