"use client";

import Link from "next/link";
import { use, useEffect, useState } from "react";
import {
  ChevronRight,
  Circle,
  Info,
  MapPin,
} from "lucide-react";

import {
  ambilInformasi,
  type Informasi,
} from "@/app/administrator/konten/data";

import { daftarIkon } from "@/app/administrator/konten/ikon";
import Navbar from "../../Navbar";
import Footer from "../../Footer";
import KontenLayanan from "../KontenLayanan";
import JanjiLayanan, { IlustrasiJanjiLayanan } from "../janji-layanan/page";
import StandarLayanan from "../standar-layanan/page";
import BelajarPage from "../belajar/page";
import ProfilBLCPage from "../profil-blc/page";

function InformasiDariParams({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  return <InformasiKonten slug={slug} />;
}

export default function InformasiPage({
  params,
  slugProp,
}: {
  params?: Promise<{ slug: string }>;
  slugProp?: string;
}) {
  if (slugProp !== undefined) {
    return <InformasiKonten slug={slugProp} />;
  }
  if (params) {
    return <InformasiDariParams params={params} />;
  }
  return <InformasiKonten slug="" />;
}

function InformasiKonten({ slug }: { slug: string }) {

  const halamanProfil =
    slug === "profil-blc" || slug === "profil" || slug === "tentangblc";
  const halamanBelajar = slug === "belajar" || slug === "pembelajaran";
  const janjiLayanan = slug === "janji-layanan";

  const [daftar, setDaftar] = useState<Informasi[]>([]);
  const [item, setItem] = useState<Informasi | null>(null);
  const [memuat, setMemuat] = useState(true);

  // ==========================================
  // MEMUAT DATA INFORMASI
  // ==========================================
  useEffect(() => {
    if (halamanProfil || halamanBelajar) {
      return;
    }

    let aktif = true;

    async function muatData() {
      try {
        const dataInformasi = await ambilInformasi();

        if (!aktif) return;

        const terbit = dataInformasi
          .filter((entry) => entry.aktif)
          .sort((a, b) => a.urutan - b.urutan);

        setDaftar(terbit);
        setItem(terbit.find((entry) => entry.slug === slug) ?? null);
      } catch {
        if (aktif) setItem(null);
      } finally {
        if (aktif) setMemuat(false);
      }
    }

    void muatData();

    const perbarui = () => {
      void muatData();
    };

    const perbaruiStorage = (event: StorageEvent) => {
      if (event.key === null || event.key === "blc-konten-informasi") {
        void muatData();
      }
    };

    window.addEventListener("konten-berubah", perbarui);
    window.addEventListener("storage", perbaruiStorage);

    return () => {
      aktif = false;
      window.removeEventListener("konten-berubah", perbarui);
      window.removeEventListener("storage", perbaruiStorage);
    };
  }, [slug, halamanProfil, halamanBelajar]);

  if (halamanProfil) {
    return <ProfilBLCPage slug={slug} />;
  }

  if (halamanBelajar) {
    return <BelajarPage slug={slug} />;
  }

  // ==========================================
  // TAMPILAN LOADING
  // ==========================================
  if (memuat) {
    return (
      <div className="public-landing min-h-screen bg-[#fff8ed] text-slate-700">
        <Navbar />
        <main className="pt-20">
          <section className="flex min-h-[420px] items-center justify-center">
            <p className="text-sm text-slate-500">Memuat informasi...</p>
          </section>
        </main>
        <Footer />
      </div>
    );
  }

  // ==========================================
  // JIKA INFORMASI TIDAK DITEMUKAN
  // ==========================================
  if (!item) {
    return (
      <div className="public-landing min-h-screen bg-[#fff8ed] text-slate-700">
        <Navbar />
        <main className="pt-20">
          <section className="px-6 py-24 text-center">
            <h1 className="text-3xl font-bold text-slate-900">
              Halaman tidak ditemukan
            </h1>

            <p className="mt-3 text-sm text-slate-500">
              Informasi tidak tersedia atau belum dipublikasikan.
            </p>

            <Link
              href="/"
              className="mt-7 inline-flex rounded-lg bg-orange-500 px-5 py-3 text-sm font-semibold text-white"
            >
              Kembali ke Beranda
            </Link>
          </section>
        </main>
        <Footer />
      </div>
    );
  }

  const IkonUtama = daftarIkon[item.ikon] ?? Circle;
  const Konten = {
    "janji-layanan": JanjiLayanan,
    "standar-layanan": StandarLayanan,
  }[item.slug];

  // ==========================================
  // SIDEBAR INFORMASI
  // ==========================================
  const sidebar = (
    <aside className="h-fit overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-lg">
      <div className="border-b border-slate-100 px-6 py-6">
        <h2 className="border-l-4 border-orange-500 pl-3 text-xl font-bold text-slate-900">
          Informasi
        </h2>

        <p className="mt-3 pl-4 text-sm leading-6 text-slate-500">
          Akses informasi terkait layanan BLC Surabaya dengan mudah dan cepat.
        </p>
      </div>

      <nav className="space-y-2 p-4" aria-label="Daftar informasi">
        {daftar.map((entry) => {
          const Ikon = daftarIkon[entry.ikon] ?? Circle;
          const aktif = entry.slug === item.slug;

          return (
            <Link
              key={entry.id}
              href={`/informasi/${entry.slug}`}
              aria-current={aktif ? "page" : undefined}
              className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                aktif
                  ? "bg-orange-500 text-white"
                  : "text-slate-600 hover:bg-orange-50 hover:text-orange-600"
              }`}
            >
              <span
                className={`flex h-8 w-8 items-center justify-center rounded-full ${
                  aktif
                    ? "bg-white/20"
                    : "bg-orange-50 text-orange-500"
                }`}
              >
                <Ikon size={16} />
              </span>

              <span className="flex-1">{entry.judul}</span>
              <ChevronRight size={16} />
            </Link>
          );
        })}
      </nav>

      <div className="m-4 flex gap-3 rounded-xl bg-orange-50 p-4 text-sm leading-6 text-orange-800">
        <MapPin size={19} className="shrink-0 text-orange-500" />
        <p>Pelayanan terintegrasi untuk seluruh masyarakat Surabaya.</p>
      </div>
    </aside>
  );

  // ==========================================
  // HALAMAN INFORMASI LAINNYA
  // ==========================================
  return (
    <div className="public-landing min-h-screen bg-white text-slate-700">
      <Navbar />
      <main className="pt-20">
        {/* HEADER */}
        <section className="relative overflow-hidden bg-gradient-to-br from-[#fff8ed] via-[#fffdf8] to-[#ffedd5]">
          <div
            className="absolute right-0 top-0 h-full w-1/2 opacity-40"
            style={{
              backgroundImage:
                "radial-gradient(#f5b35f 1px, transparent 1px)",
              backgroundSize: "18px 18px",
            }}
          />

          <div className="absolute -bottom-28 -left-20 h-80 w-80 rounded-full bg-orange-200/45" />
          <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-amber-200/35" />

          <div className="relative mx-auto grid min-h-[390px] max-w-7xl items-center gap-8 px-6 py-14 md:grid-cols-2">
            <div className="max-w-xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-orange-200 bg-white/70 px-4 py-1.5 text-xs font-semibold text-orange-600">
                <span className="h-2 w-2 rounded-full bg-orange-500" />
                Komitmen Kami
              </span>

              <h1 className="mt-5 text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
                {janjiLayanan ? "Janji Layanan" : item.judul}
              </h1>

              <p className="mt-5 max-w-lg text-base leading-8 text-slate-600">
                {janjiLayanan
                  ? "BLC Surabaya berkomitmen memberikan pelayanan yang ramah, cepat, mudah diakses, dan bermanfaat bagi seluruh warga."
                  : item.ringkas}
              </p>

              <span className="mt-7 block h-1 w-16 rounded-full bg-orange-500" />
            </div>

            {janjiLayanan ? (
              <IlustrasiJanjiLayanan />
            ) : (
              <div className="hidden justify-self-end md:block">
                <span className="flex h-40 w-40 items-center justify-center rounded-[2.5rem] bg-white/70 text-orange-500 shadow-sm">
                  <IkonUtama size={76} strokeWidth={1.4} />
                </span>
              </div>
            )}
          </div>
        </section>

        {/* KONTEN DAN SIDEBAR */}
        <section className="bg-white px-6 py-14 sm:px-8 sm:py-16">
          <div className="mx-auto grid max-w-7xl items-start gap-8 lg:grid-cols-[1.55fr_0.85fr]">
            <article className="rounded-3xl border border-orange-100 bg-white p-6 shadow-lg sm:p-8">
              {Konten ? (
                <Konten item={item} />
              ) : (
                <KontenLayanan item={item}>
                  <p className="mt-4 whitespace-pre-line text-base leading-8 text-slate-600">
                    {item.konten || item.ringkas}
                  </p>
                </KontenLayanan>
              )}
            </article>

            {sidebar}
          </div>
        </section>

        <div className="bg-white px-6 pb-4 text-center text-xs text-slate-400">
          <Info size={14} className="mr-1 inline" />
          Informasi layanan dapat berubah sewaktu-waktu sesuai ketentuan yang berlaku.
        </div>
      </main>
      <Footer />
    </div>
  );
}
