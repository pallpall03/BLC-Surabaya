"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { ChevronRight, FileText, Info } from "lucide-react";
import { ambilInformasi, type Informasi as ItemInformasi } from "../../administrator/konten/data";
import { ambilIkon } from "@/app/administrator/konten/ikon";

export default function Informasi() {
  const [daftar, setDaftar] = useState<ItemInformasi[]>([]);

  useEffect(() => {
    ambilInformasi()
      .then((data) => {
        if (Array.isArray(data)) {
          setDaftar(
            data
              .filter((i) => i.aktif && !["pilih-tempat", "pendaftaran"].includes(i.slug))
              .sort((a, b) => a.urutan - b.urutan)
          );
        } else {
          setDaftar([]);
        }
      })
      .catch(() => setDaftar([]));
  }, []);

  return (
    <section id="informasi" className="relative bg-[#fff8ed] px-4 pb-12 pt-2 sm:px-6">
      <div className="mx-auto grid max-w-6xl items-center gap-8 rounded-[28px] border border-orange-100 bg-white/95 p-5 shadow-[0_14px_44px_rgba(120,74,20,0.10)] sm:p-8 lg:grid-cols-[1.55fr_0.85fr]">
        <article className="min-w-0">
          <span className="inline-flex items-center gap-2 rounded-full bg-orange-50 px-3 py-1.5 text-xs font-semibold text-orange-600">
            <FileText size={15} /> Dokumen Resmi
          </span>
          <h2 className="mt-3 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Maklumat Pelayanan
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
            {daftar.find((item) => item.slug === "janji-layanan")?.konten ||
              "Sebagai penyelenggara pelayanan publik, kami berkomitmen memberikan pelayanan yang profesional, cepat, mudah, dan transparan."}
          </p>
          <div className="mt-4 overflow-hidden rounded-2xl border border-slate-200 bg-[#fffdf7] p-2 sm:p-3">
            <Image
              src="/images/maklumat-pelayanan.png"
              alt="Maklumat Pelayanan BLC Surabaya"
              width={250}
              height={245}
              sizes="(max-width: 640px) 90vw, 250px"
              className="mx-auto h-auto max-h-[250px] w-auto max-w-full object-contain"
            />
          </div>
        </article>

        <aside className="min-w-0">
          <div className="border-l-4 border-orange-500 pl-3">
            <h2 className="text-xl font-bold text-slate-900">Informasi</h2>
            <p className="mt-1 text-sm leading-5 text-slate-500">
              Akses informasi terkait layanan BLC Surabaya dengan mudah dan cepat.
            </p>
          </div>

          <nav className="mt-4 space-y-1.5" aria-label="Daftar informasi">
            {daftar.length === 0 ? (
              <p className="rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-500">
                Belum ada informasi.
              </p>
            ) : (
              daftar.map((item, index) => {
                const Ikon = ambilIkon(item.ikon);
                const unggulan = index === 0;
                return (
                  <Link
                    key={item.id}
                    href={`/informasi/${item.slug}`}
                    className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm transition ${
                      unggulan
                        ? "bg-orange-500 font-medium text-white shadow-sm hover:bg-orange-600"
                        : "border border-slate-100 bg-white text-slate-700 hover:border-orange-200 hover:bg-orange-50"
                    }`}
                  >
                    <Ikon size={17} className={unggulan ? "shrink-0" : "shrink-0 text-slate-700"} />
                    <span className="flex-1">
                      {item.slug === "daftar" ? "Pendaftaran" : item.judul}
                    </span>
                    <ChevronRight
                      size={16}
                      className={unggulan ? "shrink-0" : "shrink-0 text-slate-400"}
                    />
                  </Link>
                );
              })
            )}
          </nav>

          <div className="mt-2 flex items-center gap-3 rounded-xl bg-orange-50 p-3 text-sm leading-5 text-slate-700">
            <Info size={20} className="shrink-0 text-orange-500" />
            <span>Pelayanan dengan integritas untuk Surabaya.</span>
          </div>
        </aside>
      </div>
    </section>
  );
}