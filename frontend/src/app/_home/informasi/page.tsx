"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ChevronRight, Circle } from "lucide-react";
import { ambilInformasi, type Informasi } from "@/app/administrator/konten/data";
import { daftarIkon } from "@/app/administrator/konten/ikon";

export default function DaftarInformasiPage() {
  const [daftar, setDaftar] = useState<Informasi[]>([]);

  useEffect(() => {
    let aktif = true;
    ambilInformasi()
      .then((data) => {
        if (aktif) {
          setDaftar(
            data
              .filter((item) => item.aktif && !["pilih-tempat", "pendaftaran"].includes(item.slug))
              .sort((a, b) => a.urutan - b.urutan)
          );
        }
      })
      .catch((error: unknown) => {
        if (aktif) {
          console.error("Gagal memuat daftar informasi:", error);
          setDaftar([]);
        }
      });

    return () => {
      aktif = false;
    };
  }, []);

  return (
    <section className="min-h-[65vh] bg-[#fffaf0] px-4 py-16 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <div className="mb-9 text-center">
          <span className="inline-flex rounded-full border border-amber-300/70 bg-amber-100/80 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.2em] text-amber-800">
            Informasi
          </span>
          <h1 className="mt-4 text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">
            Informasi Layanan BLC
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-slate-600 sm:text-base">
            Temukan informasi mengenai profil, layanan, dan kegiatan BLC Surabaya.
          </p>
        </div>

        {daftar.length === 0 ? (
          <p className="rounded-2xl border border-amber-100 bg-white p-8 text-center text-sm text-slate-500">
            Belum ada informasi yang tersedia.
          </p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {daftar.map((item) => {
              const Ikon = daftarIkon[item.ikon] ?? Circle;
              return (
                <Link
                  key={item.id}
                  href={item.slug === "daftar" ? "/informasi/pilih-tempat" : `/informasi/${item.slug}`}
                  className="glass-amber flex items-center gap-4 rounded-2xl p-5 transition hover:-translate-y-1 hover:shadow-xl"
                >
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-orange-100 text-orange-600">
                    <Ikon size={23} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-bold text-slate-800">
                      {item.slug === "daftar" ? "Pendaftaran" : item.judul}
                    </span>
                    <span className="mt-1 line-clamp-2 block text-sm text-slate-600">{item.ringkas}</span>
                  </span>
                  <ChevronRight size={18} className="shrink-0 text-orange-500" />
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
