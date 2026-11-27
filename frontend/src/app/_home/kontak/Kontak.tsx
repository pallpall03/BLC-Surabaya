"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Clock, Mail, MapPin, Phone } from "lucide-react";
import SectionWrap from "../SectionWrap";
import { ambilKontak, kontakAwal, type Kontak as DataKontak } from "../../administrator/konten/data";

export default function Kontak() {
  const [k, setK] = useState<DataKontak>(kontakAwal);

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

  const daftar = [
    { ikon: MapPin, label: "Alamat", isi: k.alamat },
    { ikon: Phone, label: "Telepon", isi: k.telepon },
    { ikon: Mail, label: "Email", isi: k.email },
    { ikon: Clock, label: "Jam layanan", isi: k.jam },
  ].filter((item) => item.isi.trim());

  return (
    <SectionWrap id="kontak" judul="Kontak" deskripsi="Hubungi kami kalau ada yang ingin ditanyakan.">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {daftar.map((item) => {
          const Ikon = item.ikon;
          return (
            <div key={item.label} className="rounded-2xl border border-slate-200 bg-white p-5 text-center shadow-sm">
              <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-orange-100 text-orange-600">
                <Ikon size={22} />
              </span>
              <p className="mt-3 text-xs font-semibold uppercase tracking-widest text-slate-400">{item.label}</p>
              <p className="mt-1 break-words text-sm font-medium text-slate-700">{item.isi}</p>
            </div>
          );
        })}
      </div>
      <div className="mt-8 text-center">
        <Link
          href="/kontak"
          className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#f7931e] to-[#ffa83d] px-7 py-3 text-sm font-bold text-white shadow-lg shadow-orange-200 transition hover:-translate-y-0.5"
        >
          Kirim Kritik &amp; Saran <ArrowRight size={16} />
        </Link>
      </div>
    </SectionWrap>
  );
}