"use client";

import Link from "next/link";
import {
  ArrowRight,
  BookOpenCheck,
  Briefcase,
  CalendarDays,
  Clock3,
  Code2,
  FileText,
  Globe,
  Palette,
  Sparkles,
} from "lucide-react";
import Navbar from "../Navbar";
import Footer from "../Footer";
import SidebarInformasi from "../informasi/SidebarInformasi";

type MateriItem = {
  id: string;
  judul: string;
  deskripsi: string;
  level: string;
  ikon: typeof FileText;
  aksen: string;
};

const DAFTAR_MATERI: MateriItem[] = [
  {
    id: "perkantoran",
    judul: "Aplikasi Perkantoran",
    deskripsi:
      "Penulisan karya ilmiah atau skripsi, surat atau undangan resmi, pembukuan keuangan, membuat presentasi.",
    level: "Dasar – Menengah",
    ikon: FileText,
    aksen: "from-orange-500 to-amber-500",
  },
  {
    id: "education",
    judul: "Internet For Education",
    deskripsi: "Pengenalan Search Engine, Google Drive, Jurnal Online.",
    level: "Dasar – Menengah",
    ikon: Globe,
    aksen: "from-sky-500 to-cyan-500",
  },
  {
    id: "business",
    judul: "Internet For Business",
    deskripsi: "Pemasaran Sosial Media dan Marketplace Lokal Surabaya.",
    level: "Menengah",
    ikon: Briefcase,
    aksen: "from-emerald-500 to-teal-500",
  },
  {
    id: "desain",
    judul: "Desain Grafis & Video Edit",
    deskripsi:
      "Desain Kemasan, Poster, Kartu Nama, Stiker, Brosur, Editing Foto dan Video.",
    level: "Menengah – Lanjut",
    ikon: Palette,
    aksen: "from-rose-500 to-pink-500",
  },
  {
    id: "programming",
    judul: "Fun Programming",
    deskripsi:
      "Pengenalan Bahasa pemrograman, Algoritma Dasar Pemrograman.",
    level: "Dasar – Lanjut",
    ikon: Code2,
    aksen: "from-violet-500 to-indigo-500",
  },
];

const JADWAL_SESI = [
  { sesi: "Sesi 1", jam: "07.30 - 09.00 WIB", hari: "Senin - Jumat" },
  { sesi: "Sesi 2", jam: "09.00 - 10.30 WIB", hari: "Senin - Jumat" },
  { sesi: "Sesi 3", jam: "10.30 - 12.00 WIB", hari: "Senin - Jumat" },
  { sesi: "Sesi 4", jam: "13.00 - 14.30 WIB", hari: "Senin - Jumat" },
  { sesi: "Sesi 5", jam: "14.30 - 16.00 WIB", hari: "Senin - Jumat" },
];

export function KontenPembelajaran({
  slugAktif = "belajar",
}: {
  slugAktif?: string;
}) {
  return (
    <>
      {/* HERO MODERN PEMBELAJARAN */}
      <section className="relative overflow-hidden border-b border-amber-100 bg-gradient-to-br from-[#fff8ed] via-[#fffdf8] to-[#ffedd5] px-6 py-14 sm:px-8 sm:py-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-orange-200/40 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-16 h-64 w-64 rounded-full bg-amber-200/35 blur-3xl"
        />

        <div className="relative mx-auto max-w-6xl">
          <nav
            aria-label="Breadcrumb"
            className="mb-4 flex flex-wrap items-center gap-2 text-xs text-slate-500"
          >
            <Link href="/" className="transition hover:text-orange-600">
              Beranda
            </Link>
            <span aria-hidden="true">&gt;</span>
            <Link
              href="/informasi"
              className="transition hover:text-orange-600"
            >
              Informasi
            </Link>
            <span aria-hidden="true">&gt;</span>
            <span className="font-semibold text-orange-600">Pembelajaran</span>
          </nav>

          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-orange-200 bg-white/90 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.16em] text-orange-600 shadow-sm">
                <Sparkles size={13} />
                Info Pembelajaran
              </span>

              <h1 className="mt-4 text-3xl font-black tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
                Pembelajaran{" "}
                <span className="bg-gradient-to-r from-orange-500 to-amber-500 bg-clip-text text-transparent">
                  BLC Surabaya
                </span>
              </h1>

              <p className="mt-4 text-sm leading-7 text-slate-600 sm:text-base">
                Semua bisa belajar komputer dari berbagai latar belakang
                Pendidikan, pekerjaan, maupun usia. Materi berbasis kebutuhan
                peserta tingkat dasar, menengah, dan lanjut.
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-2xl border border-amber-200 bg-white/90 px-4 py-2 text-xs font-bold text-slate-700 shadow-sm">
                <BookOpenCheck size={15} className="text-orange-500" />
                5 Materi Pilihan
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-2xl border border-amber-200 bg-white/90 px-4 py-2 text-xs font-bold text-slate-700 shadow-sm">
                <Clock3 size={15} className="text-orange-500" />
                5 Sesi / Hari
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* KONTEN UTAMA & SIDEBAR */}
      <section className="bg-white px-6 py-12 sm:px-8 sm:py-16">
        <div className="mx-auto grid max-w-6xl items-start gap-10 lg:grid-cols-[1fr_230px]">
          <div className="space-y-12">
            {/* DAFTAR MATERI PEMBELAJARAN */}
            <div>
              <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-xl font-black text-slate-900 sm:text-2xl">
                    Materi Pembelajaran
                  </h2>
                  <p className="mt-1 text-xs text-slate-500 sm:text-sm">
                    Pilih materi sesuai kebutuhan belajar Anda di BLC Surabaya.
                  </p>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                {DAFTAR_MATERI.map((materi, idx) => {
                  const Ikon = materi.ikon;
                  const lebarPenuh = idx === DAFTAR_MATERI.length - 1;

                  return (
                    <article
                      key={materi.id}
                      className={`group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-amber-300 hover:shadow-lg ${
                        lebarPenuh ? "sm:col-span-2" : ""
                      }`}
                    >
                      <div className="flex items-start gap-4">
                        <span
                          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${materi.aksen} text-white shadow-md`}
                        >
                          <Ikon size={22} />
                        </span>

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <h3 className="text-base font-extrabold text-slate-800 transition group-hover:text-orange-600">
                              {materi.judul}
                            </h3>
                            <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
                              {materi.level}
                            </span>
                          </div>

                          <p className="mt-2 text-xs leading-6 text-slate-600 sm:text-sm">
                            {materi.deskripsi}
                          </p>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>

            {/* JADWAL PELATIHAN */}
            <div className="overflow-hidden rounded-3xl border border-amber-200 bg-gradient-to-br from-[#fffaf1] via-white to-orange-50/70 p-6 shadow-sm sm:p-8">
              <div className="flex flex-col justify-between gap-4 border-b border-amber-200/70 pb-5 sm:flex-row sm:items-center">
                <div className="flex items-center gap-3.5">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-500 to-amber-400 text-white shadow-md shadow-orange-200">
                    <CalendarDays size={22} />
                  </span>
                  <div>
                    <h2 className="text-xl font-black text-slate-900">
                      Jadwal Pelatihan
                    </h2>
                    <p className="mt-0.5 text-xs text-slate-500 sm:text-sm">
                      Tersedia lima sesi belajar setiap hari kerja (Senin –
                      Jumat).
                    </p>
                  </div>
                </div>

                <Link
                  href="/informasi/pilih-tempat"
                  className="inline-flex w-fit items-center gap-2 rounded-full bg-gradient-to-r from-orange-500 to-amber-500 px-5 py-2.5 text-xs font-bold text-white shadow-md shadow-orange-200 transition hover:shadow-lg"
                >
                  Pilih Jadwal &amp; Lokasi
                  <ArrowRight size={15} />
                </Link>
              </div>

              <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {JADWAL_SESI.map((item) => (
                  <div
                    key={item.sesi}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-amber-100 bg-white px-4 py-3.5 shadow-sm"
                  >
                    <div>
                      <span className="inline-block rounded-full bg-orange-100 px-2.5 py-0.5 text-[11px] font-bold text-orange-700">
                        {item.sesi}
                      </span>
                      <p className="mt-1.5 text-sm font-bold text-slate-800">
                        {item.jam}
                      </p>
                      <p className="text-[11px] text-slate-500">{item.hari}</p>
                    </div>
                    <Clock3 size={18} className="shrink-0 text-amber-400" />
                  </div>
                ))}

                <div className="flex flex-col justify-center rounded-2xl border border-dashed border-amber-300 bg-amber-50/70 px-4 py-3.5 text-xs">
                  <p className="font-bold text-amber-900">
                    Gratis untuk Masyarakat
                  </p>
                  <p className="mt-1 leading-5 text-amber-800/80">
                    Cek ketersediaan BLC terdekat sebelum memilih sesi.
                  </p>
                  <Link
                    href="/lokasi"
                    className="mt-2 inline-flex items-center gap-1 font-bold text-orange-600 hover:underline"
                  >
                    Lihat Lokasi BLC <ArrowRight size={13} />
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* SIDEBAR INFORMASI */}
          <SidebarInformasi slugAktif={slugAktif} />
        </div>
      </section>
    </>
  );
}

export default function BelajarPage({
  slug = "belajar",
}: {
  slug?: string;
}) {
  return (
    <div className="public-landing relative min-h-screen overflow-hidden bg-white text-slate-700">
      <Navbar />
      <main className="pt-20">
        <KontenPembelajaran slugAktif={slug} />
      </main>
      <Footer />
    </div>
  );
}
