"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import {
  ambilInformasi,
  type Informasi,
} from "@/app/administrator/konten/data";

export default function HalamanInformasi({
  slug,
  judulCadangan,
  ringkasCadangan,
}: {
  slug: string;
  judulCadangan: string;
  ringkasCadangan: string;
}) {
  const [item, setItem] = useState<Informasi | null>(null);
  const [memuat, setMemuat] = useState(true);

  useEffect(() => {
    let aktif = true;

    const muat = () => {
      void ambilInformasi().then((daftar) => {
        if (!aktif) return;
        setItem(daftar.find((data) => data.slug === slug) || null);
        setMemuat(false);
      });
    };

    muat();
    window.addEventListener("konten-berubah", muat);
    const perbarui = (event: StorageEvent) => {
      if (event.key === "blc-konten-informasi" || event.key === null) muat();
    };
    window.addEventListener("storage", perbarui);

    return () => {
      aktif = false;
      window.removeEventListener("konten-berubah", muat);
      window.removeEventListener("storage", perbarui);
    };
  }, [slug]);

  const judul = item?.judul || judulCadangan;
  const ringkas = item?.ringkas || ringkasCadangan;
  const konten = item?.konten || ringkas;

  return (
    <div className="min-h-screen bg-white text-slate-700">
      <main className="px-4 pb-16 pt-10 sm:px-6 sm:pt-12">
        <div className="mx-auto max-w-5xl">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-orange-600"
          >
            <ArrowLeft size={17} />
            Kembali ke Beranda
          </Link>

          {memuat ? (
            <p className="py-20 text-center text-sm text-slate-400">
              Memuat informasi...
            </p>
          ) : (
            <article className="mt-8 rounded-[2rem] border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/50 sm:p-10">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-orange-600">
                Informasi BLC
              </p>
              <h1 className="mt-3 text-3xl font-extrabold text-slate-800">
                {judul}
              </h1>
              {ringkas && (
                <p className="mt-5 text-lg leading-8 text-slate-600">{ringkas}</p>
              )}
              {konten && konten !== ringkas && (
                <div className="mt-6 whitespace-pre-line border-t border-slate-100 pt-6 leading-8 text-slate-600">
                  {konten}
                </div>
              )}
            </article>
          )}
        </div>
      </main>
    </div>
  );
}
