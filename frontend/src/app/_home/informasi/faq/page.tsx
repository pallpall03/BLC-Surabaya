"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Minus, Plus } from "lucide-react";
import { ambilFaq, type Faq as ItemFaq } from "@/app/administrator/faq/data";
import Navbar from "../../Navbar";
import Footer from "../../Footer";
import SidebarInformasi from "../SidebarInformasi";

function IlustrasiTanyaJawab() {
  return (
    <svg viewBox="0 0 130 105" className="h-24 w-28 shrink-0" aria-hidden="true">
      {/* Lingkaran latar lembut */}
      <circle cx="62" cy="50" r="40" fill="#e0f2fe" opacity="0.7" />
      <ellipse cx="64" cy="94" rx="44" ry="5" fill="#e2e8f0" />
      {/* Tanda tanya besar */}
      <path
        d="M52 38 C52 24 76 24 76 38 C76 47 64 49 64 58"
        fill="none"
        stroke="#0284c7"
        strokeWidth="11"
        strokeLinecap="round"
      />
      <circle cx="64" cy="72" r="5.5" fill="#0284c7" />
      {/* Figur kecil berdiri di depan */}
      <circle cx="80" cy="54" r="5" fill="#1e293b" />
      <path
        d="M75 61 L85 61 L87 76 L83 92 L80 92 L80 78 L78 92 L75 92 L74 76 Z"
        fill="#1e293b"
      />
      <path d="M76 61 L84 61 L85 73 L75 73 Z" fill="#f97316" />
    </svg>
  );
}

function BannerFaq() {
  return (
    <section className="relative overflow-hidden border-b border-slate-200 bg-gradient-to-r from-[#d4d4d8] via-[#e4e4e7] to-[#cbd5e1]">
      {/* Pola tanda tanya latar belakang */}
      <svg
        viewBox="0 0 1440 220"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-55"
      >
        <g fill="#f8fafc" fontFamily="Arial, sans-serif" fontWeight="900">
          <text x="40" y="150" fontSize="180" transform="rotate(-18 40 150)">?</text>
          <text x="260" y="120" fontSize="150" transform="rotate(15 260 120)">?</text>
          <text x="520" y="180" fontSize="175" transform="rotate(-12 520 180)">?</text>
          <text x="760" y="135" fontSize="160" transform="rotate(20 760 135)">?</text>
          <text x="1150" y="160" fontSize="190" transform="rotate(-15 1150 160)">?</text>
        </g>
        {/* Aksen tanda tanya merah di kanan seperti di referensi */}
        <text
          x="930"
          y="185"
          fontSize="195"
          fontFamily="Arial, sans-serif"
          fontWeight="900"
          fill="#dc2626"
          opacity="0.88"
          transform="rotate(-10 930 185)"
        >
          ?
        </text>
      </svg>

      <div className="relative mx-auto flex min-h-[168px] max-w-5xl items-center px-6 py-10 sm:min-h-[190px]">
        <div className="rounded bg-slate-800/65 px-6 py-4 text-white shadow-lg backdrop-blur-sm">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">FAQ</h1>
          <nav
            aria-label="Breadcrumb"
            className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-200"
          >
            <Link href="/" className="transition hover:text-amber-300">
              Beranda
            </Link>
            <span aria-hidden="true">&gt;</span>
            <Link href="/informasi" className="transition hover:text-amber-300">
              Informasi
            </Link>
            <span aria-hidden="true">&gt;</span>
            <span className="font-semibold text-amber-300">FAQ</span>
          </nav>
        </div>
      </div>
    </section>
  );
}

export default function InformasiFaqPage() {
  const [daftar, setDaftar] = useState<ItemFaq[]>([]);
  const [loading, setLoading] = useState(true);
  const [terbukaId, setTerbukaId] = useState<number | null>(null);

  useEffect(() => {
    let aktif = true;

    const muat = () => {
      void ambilFaq()
        .then((data) => {
          if (!aktif) return;
          const hasil = Array.isArray(data)
            ? data
                .filter((f) => f.aktif)
                .sort((a, b) => a.urutan - b.urutan)
            : [];
          setDaftar(hasil);
          setTerbukaId((sebelumnya) =>
            sebelumnya !== null
              ? sebelumnya
              : hasil[1]?.id ?? hasil[0]?.id ?? null
          );
        })
        .catch(() => {
          if (aktif) setDaftar([]);
        })
        .finally(() => {
          if (aktif) setLoading(false);
        });
    };

    const perbaruiStorage = (event: StorageEvent) => {
      if (event.key === null || event.key === "blc-faq") {
        muat();
      }
    };

    muat();
    window.addEventListener("faq-berubah", muat);
    window.addEventListener("storage", perbaruiStorage);

    return () => {
      aktif = false;
      window.removeEventListener("faq-berubah", muat);
      window.removeEventListener("storage", perbaruiStorage);
    };
  }, []);

  return (
    <div className="public-landing relative min-h-screen overflow-hidden bg-white text-slate-700">
      <Navbar />

      <main className="pt-20">
        <BannerFaq />

        <div className="bg-white px-6 py-12 sm:px-8 sm:py-14">
          <div className="mx-auto grid max-w-5xl items-start gap-10 lg:grid-cols-[1fr_230px]">
            {/* KONTEN KIRI: PENGANTAR & DAFTAR PERTANYAAN */}
            <div>
              {/* Pengantar */}
              <div className="mb-8 flex flex-col items-start gap-4 sm:flex-row sm:items-center">
                <IlustrasiTanyaJawab />
                <p className="max-w-md text-xs leading-6 text-slate-600 sm:text-sm">
                  Ada hal yang masih dibingungkan? Mungkin berikut ini bisa
                  menjawab hal yang kamu bingungkan.
                </p>
              </div>

              {/* Daftar Pertanyaan */}
              <h2 className="mb-3 text-xs font-semibold text-slate-700 sm:text-sm">
                Daftar pertanyaan
              </h2>

              {loading ? (
                <div className="border-y border-slate-200 py-8 text-center text-xs text-slate-400">
                  Memuat daftar pertanyaan...
                </div>
              ) : daftar.length === 0 ? (
                <div className="border-y border-slate-200 py-8 text-center text-xs text-slate-400">
                  Belum ada pertanyaan yang tersedia.
                </div>
              ) : (
                <div className="divide-y divide-slate-200 border-y border-slate-200">
                  {daftar.map((item) => {
                    const terbuka = terbukaId === item.id;
                    return (
                      <div key={item.id} className="py-3.5">
                        <button
                          type="button"
                          aria-expanded={terbuka}
                          onClick={() =>
                            setTerbukaId(terbuka ? null : item.id)
                          }
                          className={`flex w-full items-center justify-between gap-4 text-left text-xs transition sm:text-sm ${
                            terbuka
                              ? "font-medium text-sky-500"
                              : "text-slate-700 hover:text-orange-600"
                          }`}
                        >
                          <span>{item.pertanyaan}</span>
                          {terbuka ? (
                            <Minus
                              size={15}
                              className="shrink-0 text-slate-500"
                            />
                          ) : (
                            <Plus
                              size={15}
                              className="shrink-0 text-slate-500"
                            />
                          )}
                        </button>

                        {terbuka && (
                          <p className="mt-2.5 whitespace-pre-line pr-6 text-xs leading-6 text-slate-600 sm:text-sm">
                            {item.jawaban}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* SIDEBAR KANAN: MENU INFORMASI */}
            <SidebarInformasi slugAktif="faq" />
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
