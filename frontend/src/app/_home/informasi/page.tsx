"use client";

import { useEffect, useState } from "react";
import { Building2 } from "lucide-react";
import SectionWrap from "../SectionWrap";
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
      void ambilProfilBlc().then((data) => {
        if (aktif) setProfil(data);
      });
    };
    muat();
    window.addEventListener("konten-berubah", muat);
    const perbarui = (event: StorageEvent) => {
      if (event.key === "blc-konten-profil" || event.key === null) muat();
    };
    window.addEventListener("storage", perbarui);
    return () => {
      aktif = false;
      window.removeEventListener("konten-berubah", muat);
      window.removeEventListener("storage", perbarui);
    };
  }, []);

  return (
    <div className="relative overflow-hidden">
      <SectionWrap
        id="informasi"
        judul="Informasi"
        deskripsi="Profil Broadband Learning Center Surabaya."
      >
        {profil.gambar ? (
          <div className="mx-auto max-w-4xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl shadow-orange-100/60">
            <img
              src={profil.gambar}
              alt={profil.judul}
              className="aspect-[16/7] w-full object-cover"
            />
          </div>
        ) : (
          <div className="mx-auto flex max-w-4xl aspect-[16/7] items-center justify-center rounded-3xl border border-orange-100 bg-gradient-to-br from-orange-50 via-white to-orange-100">
            <div className="flex h-28 w-28 items-center justify-center rounded-[2rem] bg-orange-500 text-white shadow-xl shadow-orange-200">
              <Building2 size={52} strokeWidth={1.7} />
            </div>
          </div>
        )}
      </SectionWrap>
    </div>
  );
}
