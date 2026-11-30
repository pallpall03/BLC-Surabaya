
"use client";

import Image from "next/image";
import Link from "next/link";
import { use, useEffect, useState } from "react";
import {
  ChevronRight,
  Circle,
  Info,
  MapPin,
  Users,
  Target,
  Eye,
  BookOpen,
} from "lucide-react";

import {
  ambilInformasi,
  ambilProfilBlc,
  type Informasi,
  type ProfilBlc,
} from "@/app/administrator/konten/data";

import { daftarIkon } from "@/app/administrator/konten/ikon";
import KontenLayanan from "../KontenLayanan";
import JanjiLayanan, { IlustrasiJanjiLayanan } from "../janji-layanan/page";
import StandarLayanan from "../standar-layanan/page";
import Belajar from "../belajar/page";

export default function InformasiPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);

  // ==========================================
  // STATE
  // ==========================================
  const [daftar, setDaftar] = useState<Informasi[]>([]);
  const [item, setItem] = useState<Informasi | null>(null);
  const [profil, setProfil] = useState<ProfilBlc | null>(null);
  const [memuat, setMemuat] = useState(true);

  const halamanProfil = slug === "profil-blc";
  const janjiLayanan = slug === "janji-layanan";

  // ==========================================
  // MEMUAT DATA INFORMASI DAN PROFIL
  // ==========================================
  useEffect(() => {
    let aktif = true;

    async function muatData() {
      try {
        const dataInformasi = await ambilInformasi();
        const dataProfil = halamanProfil
          ? await ambilProfilBlc()
          : null;

        if (!aktif) return;

        const terbit = dataInformasi
          .filter((entry) => entry.aktif)
          .sort((a, b) => a.urutan - b.urutan);

        setDaftar(terbit);
        setItem(terbit.find((entry) => entry.slug === slug) ?? null);

        if (dataProfil) {
          setProfil(dataProfil);
        }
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
      if (
        event.key === null ||
        event.key === "blc-konten-informasi" ||
        event.key === "blc-konten-profil"
      ) {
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
  }, [slug, halamanProfil]);

  // ==========================================
  // TAMPILAN LOADING
  // ==========================================
  if (memuat) {
    return (
      <section className="flex min-h-[420px] items-center justify-center bg-[#fff8ed]">
        <p className="text-sm text-slate-500">Memuat informasi...</p>
      </section>
    );
  }

  // ==========================================
  // JIKA INFORMASI TIDAK DITEMUKAN
  // ==========================================
  if (!item) {
    return (
      <section className="bg-[#fff8ed] px-6 py-24 text-center">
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
    );
  }

  const IkonUtama = daftarIkon[item.ikon] ?? Circle;
  const Konten = {
    "janji-layanan": JanjiLayanan,
    "standar-layanan": StandarLayanan,
    belajar: Belajar,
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
  // HALAMAN KHUSUS PROFIL BLC
  // ==========================================
  if (halamanProfil && profil) {
    const daftarMisi = profil.misi
      .split("\n")
      .map((teks) => teks.trim())
      .filter(Boolean);

    return (
      <>
        {/* HERO PROFIL BLC */}
        <section className="relative overflow-hidden bg-gradient-to-br from-[#fff8ed] via-white to-orange-100">
          <div
            className="absolute inset-y-0 right-0 w-1/2 opacity-40"
            style={{
              backgroundImage:
                "radial-gradient(#f5b35f 1px, transparent 1px)",
              backgroundSize: "18px 18px",
            }}
          />

          <div className="absolute -bottom-24 -left-20 h-72 w-72 rounded-full bg-orange-200/50" />
          <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-amber-200/50" />

          <div className="relative mx-auto grid min-h-[420px] max-w-7xl items-center gap-8 px-6 py-14 md:grid-cols-2">
            {/* JUDUL DAN DESKRIPSI */}
            <div className="max-w-xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-orange-200 bg-white px-4 py-2 text-xs font-semibold text-orange-600">
                <span className="h-2 w-2 rounded-full bg-orange-500" />
                Mengenal BLC Surabaya
              </span>

              <h1 className="mt-5 text-4xl font-black leading-tight text-slate-900 sm:text-5xl">
                {profil.judul}
              </h1>

              <p className="mt-5 text-base leading-8 text-slate-600">
                Pusat pembelajaran digital untuk mengembangkan kemampuan
                teknologi masyarakat Surabaya.
              </p>

              <div className="mt-7 h-1 w-16 rounded-full bg-orange-500" />
            </div>

            {/* ILUSTRASI HERO */}
            <div className="relative mx-auto w-full max-w-[480px]">
              <div className="absolute -inset-5 rounded-[2.8rem] bg-gradient-to-br from-orange-200/60 via-amber-100/50 to-teal-100/40 blur-2xl" />
              <div className="relative overflow-hidden rounded-[2rem] border border-white bg-white/85 p-3 shadow-2xl shadow-orange-900/10 backdrop-blur">
                <Image
                  src={profil.gambar.trim() || "/images/profil-blc-ilustrasi.svg"}
                  alt="Ilustrasi Profil BLC Surabaya"
                  width={800}
                  height={600}
                  unoptimized
                  sizes="(max-width: 768px) 90vw, 480px"
                  className="h-auto w-full rounded-[1.45rem] object-cover"
                />
              </div>

              <div className="absolute -left-4 top-8 hidden items-center gap-3 rounded-2xl border border-white bg-white/95 px-4 py-3 shadow-xl backdrop-blur sm:flex">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-500 text-sm font-black text-white">blc</span>
                <span>
                  <span className="block text-xs font-extrabold text-slate-800">BLC Surabaya</span>
                  <span className="block text-[10px] text-slate-400">Digital Learning Center</span>
                </span>
              </div>

              <div className="absolute -bottom-5 right-4 flex items-center gap-2 rounded-2xl border border-white bg-white/95 px-4 py-3 text-xs font-bold text-teal-700 shadow-xl backdrop-blur">
                <BookOpen size={16} className="text-orange-500" />
                Belajar tanpa batas
              </div>
            </div>
          </div>
        </section>

        {/* KONTEN PROFIL DAN SIDEBAR */}
        <section className="bg-white px-6 py-14 sm:px-8 sm:py-16">
          <div className="mx-auto grid max-w-7xl items-start gap-8 lg:grid-cols-[1.55fr_0.85fr]">
            <div className="space-y-8">
              {/* PENGERTIAN BLC */}
              <article className="rounded-3xl border border-orange-100 bg-white p-7 shadow-lg sm:p-9">
                <div className="flex items-center gap-4">
                  <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-100 text-orange-600">
                    <Users size={29} />
                  </span>

                  <div>
                    <p className="text-xs font-bold uppercase tracking-widest text-orange-500">
                      Tentang Kami
                    </p>
                    <h2 className="mt-1 text-2xl font-bold text-slate-900">
                      Apa itu BLC?
                    </h2>
                  </div>
                </div>

                <p className="mt-6 whitespace-pre-line text-base leading-8 text-slate-600">
                  {profil.deskripsi || "Deskripsi BLC belum diisi."}
                </p>
              </article>

              {/* VISI BLC */}
              <article className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-orange-500 to-amber-400 p-7 text-white shadow-lg sm:p-9">
                <div className="absolute -right-8 -top-8 h-40 w-40 rounded-full bg-white/10" />

                <div className="relative z-10 flex items-center gap-4">
                  <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/20">
                    <Eye size={30} />
                  </span>

                  <div>
                    <p className="text-xs font-bold uppercase tracking-widest text-orange-100">
                      Arah dan Harapan
                    </p>
                    <h2 className="mt-1 text-2xl font-bold">Visi BLC</h2>
                  </div>
                </div>

                <p className="relative z-10 mt-6 whitespace-pre-line text-lg font-semibold leading-8">
                  {profil.visi || "Visi BLC belum diisi."}
                </p>
              </article>

              {/* MISI BLC */}
              <article className="rounded-3xl border border-orange-100 bg-[#fffaf3] p-7 sm:p-9">
                <div className="flex items-center gap-4">
                  <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-100 text-orange-600">
                    <Target size={29} />
                  </span>

                  <div>
                    <p className="text-xs font-bold uppercase tracking-widest text-orange-500">
                      Langkah Kami
                    </p>
                    <h2 className="mt-1 text-2xl font-bold text-slate-900">
                      Misi BLC
                    </h2>
                  </div>
                </div>

                <div className="mt-7 grid gap-6 md:grid-cols-[1fr_180px]">
                  <div className="space-y-4">
                    {daftarMisi.length > 0 ? (
                      daftarMisi.map((misi, index) => (
                        <div key={index} className="flex gap-3">
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-orange-500 text-sm font-bold text-white">
                            {index + 1}
                          </span>

                          <p className="pt-1 text-sm leading-7 text-slate-600">
                            {misi}
                          </p>
                        </div>
                      ))
                    ) : (
                      <p className="text-sm text-slate-500">
                        Misi BLC belum diisi.
                      </p>
                    )}
                  </div>

                  {profil.gambarMisi && (
                    <div className="flex items-center justify-center">
                      <Image
                        src={profil.gambarMisi}
                        alt="Ilustrasi misi BLC"
                        width={180}
                        height={160}
                        unoptimized
                        className="max-h-40 w-full object-contain"
                      />
                    </div>
                  )}
                </div>
              </article>

              {/* TUJUAN BLC */}
              <article className="rounded-3xl border border-orange-100 bg-white p-7 shadow-lg sm:p-9">
                <div className="flex items-center gap-4">
                  <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-100 text-orange-600">
                    <BookOpen size={29} />
                  </span>

                  <div>
                    <p className="text-xs font-bold uppercase tracking-widest text-orange-500">
                      Hasil yang Diharapkan
                    </p>
                    <h2 className="mt-1 text-2xl font-bold text-slate-900">
                      Tujuan BLC
                    </h2>
                  </div>
                </div>

                <div className="mt-6 grid gap-6 md:grid-cols-[1fr_150px]">
                  <p className="whitespace-pre-line text-base leading-8 text-slate-600">
                    {profil.tujuan || "Tujuan BLC belum diisi."}
                  </p>

                  <div className="flex flex-col items-center justify-center gap-3">
                    {profil.gambarTujuan?.map((gambar, index) =>
                      gambar ? (
                        <Image
                          key={index}
                          src={gambar}
                          alt={`Ilustrasi tujuan BLC ${index + 1}`}
                          width={150}
                          height={112}
                          unoptimized
                          className="max-h-28 w-full object-contain"
                        />
                      ) : null
                    )}
                  </div>
                </div>
              </article>
            </div>

            {/* SIDEBAR INFORMASI */}
            {sidebar}
          </div>
        </section>

        {/* CATATAN */}
        <div className="bg-white px-6 pb-4 text-center text-xs text-slate-400">
          <Info size={14} className="mr-1 inline" />
          Informasi layanan dapat berubah sewaktu-waktu sesuai ketentuan yang berlaku.
        </div>
      </>
    );
  }

  // ==========================================
  // HALAMAN INFORMASI LAINNYA
  // ==========================================
  return (
    <>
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
    </>
  );
}
