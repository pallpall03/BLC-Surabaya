"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ambilInformasi,
  type Informasi,
} from "@/app/administrator/konten/data";

export default function SidebarInformasi({
  slugAktif,
}: {
  slugAktif: string;
}) {
  const [daftarInfo, setDaftarInfo] = useState<Informasi[]>([]);

  useEffect(() => {
    let aktif = true;

    const muat = () => {
      void ambilInformasi().then((dataInformasi) => {
        if (!aktif) return;
        setDaftarInfo(
          dataInformasi
            .filter((item) => item.aktif && !["pilih-tempat", "pendaftaran"].includes(item.slug))
            .sort((a, b) => a.urutan - b.urutan)
        );
      });
    };

    const perbaruiStorage = (event: StorageEvent) => {
      if (event.key === null || event.key === "blc-konten-informasi") {
        muat();
      }
    };

    muat();
    window.addEventListener("konten-berubah", muat);
    window.addEventListener("storage", perbaruiStorage);

    return () => {
      aktif = false;
      window.removeEventListener("konten-berubah", muat);
      window.removeEventListener("storage", perbaruiStorage);
    };
  }, []);

  return (
    <aside aria-label="Menu informasi" className="lg:sticky lg:top-24">
      <h2 className="mb-2 text-xs font-bold text-slate-700">Informasi</h2>
      <nav className="divide-y divide-slate-200 border border-slate-200 bg-white">
        {daftarInfo.map((entry) => {
          const aktif =
            entry.slug === slugAktif ||
            ((slugAktif === "profil" || slugAktif === "tentangblc") &&
              entry.slug === "profil-blc") ||
            (slugAktif === "pembelajaran" && entry.slug === "belajar");
          const label =
            entry.slug === "profil-blc" ? "Tentang BLC" :
              entry.slug === "daftar" ? "Pendaftaran" : entry.judul;

          return (
            <Link
              key={entry.id}
              href={entry.slug === "daftar" ? "/informasi/pilih-tempat" : `/informasi/${entry.slug}`}
              aria-current={aktif ? "page" : undefined}
              className={`block px-3.5 py-2.5 text-xs transition ${
                aktif
                  ? "bg-orange-500 font-semibold text-white"
                  : "text-slate-600 hover:bg-orange-50 hover:text-orange-600"
              }`}
            >
              {label}
            </Link>
          );
        })}
        <Link
          href="/informasi/faq"
          aria-current={slugAktif === "faq" ? "page" : undefined}
          className={`block px-3.5 py-2.5 text-xs transition ${
            slugAktif === "faq"
              ? "bg-orange-500 font-semibold text-white"
              : "text-slate-600 hover:bg-orange-50 hover:text-orange-600"
          }`}
        >
          FAQ
        </Link>
      </nav>
    </aside>
  );
}
