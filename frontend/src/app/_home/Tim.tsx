"use client";

import { useEffect, useState } from "react";
import SectionWrap from "./SectionWrap";
import { ambilTim, type AnggotaTim } from "../administrator/tim_blc/data";

export default function Tim() {
  const [daftar, setDaftar] = useState<AnggotaTim[]>([]);

  useEffect(() => {
    let aktif = true;
    const muat = () => {
      if (aktif) {
        setDaftar(ambilTim().filter((anggota) => anggota.aktif).sort((a, b) => a.urutan - b.urutan));
      }
    };
    const perbarui = (event: StorageEvent) => {
      if (event.key === "blc-tim" || event.key === null) muat();
    };

    muat();
    window.addEventListener("storage", perbarui);
    window.addEventListener("tim-blc-berubah", muat);
    return () => {
      aktif = false;
      window.removeEventListener("storage", perbarui);
      window.removeEventListener("tim-blc-berubah", muat);
    };
  }, []);

  if (daftar.length === 0) return null;

  return (
    <SectionWrap id="tim" judul="Tim BLC" deskripsi="Kenali tim yang mendukung kegiatan belajar di BLC Surabaya.">
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {daftar.map((anggota) => (
          <article key={anggota.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white text-center shadow-sm">
            {anggota.foto ? (
              <img src={anggota.foto} alt={anggota.nama} className="h-52 w-full object-cover" />
            ) : (
              <div className="flex h-52 items-center justify-center bg-orange-50 text-5xl font-bold text-orange-300">
                {anggota.nama.charAt(0).toUpperCase()}
              </div>
            )}
            <div className="p-4">
              <h3 className="font-semibold text-slate-800">{anggota.nama}</h3>
              <p className="mt-1 text-sm text-slate-500">{anggota.jabatan}</p>
            </div>
          </article>
        ))}
      </div>
    </SectionWrap>
  );
}
