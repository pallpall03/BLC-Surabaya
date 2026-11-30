
"use client";

import {
  BookOpen,
  Monitor,
  Lightbulb,
  Target,
  Eye,
  Users,
  GraduationCap,
  Laptop,
  Globe,
  Sparkles,
  ArrowRight,
} from "lucide-react";

// ======================================================
// DATA PROFIL BLC
// NANTI BAGIAN INI BISA DIHUBUNGKAN KE ADMIN
// ======================================================

const profilBLC = {
  label: "Mengenal Kami",
  judul: "Profil Broadband Learning Center",
  pengantar:
    "Mengenal lebih dekat Broadband Learning Center Surabaya, tempat masyarakat belajar dan mengembangkan kemampuan digital.",

  // DESKRIPSI PENGERTIAN BLC
  pengertian: {
    judul: "Apa Itu Broadband Learning Center?",
    deskripsi:
      "Broadband Learning Center (BLC) merupakan fasilitas pembelajaran teknologi informasi dan komunikasi yang ditujukan untuk membantu masyarakat meningkatkan pengetahuan serta keterampilan digital. Melalui BLC, masyarakat dapat mengenal, mempelajari, dan memanfaatkan teknologi dalam kehidupan sehari-hari.",
  },

  // VISI BLC
  visi: {
    judul: "Visi Kami",
    deskripsi:
      "Menjadi ruang pembelajaran digital yang inklusif dan bermanfaat bagi masyarakat dalam menghadapi perkembangan teknologi.",
  },

  // MISI BLC
  misi: [
    "Menyediakan kesempatan belajar teknologi digital bagi masyarakat.",
    "Meningkatkan pengetahuan dan keterampilan masyarakat dalam menggunakan teknologi.",
    "Mendorong pemanfaatan teknologi informasi secara positif dan produktif.",
    "Mendukung terwujudnya masyarakat yang lebih cakap digital.",
  ],
};

// ======================================================
// KOMPONEN ILUSTRASI
// ======================================================

function IlustrasiDigital() {
  return (
    <div className="relative mx-auto flex min-h-[340px] w-full max-w-lg items-center justify-center">

      {/* BACKGROUND ILUSTRASI */}

      <div className="absolute h-64 w-64 rounded-full bg-amber-200/60 blur-2xl" />

      <div className="absolute h-64 w-64 rounded-full border border-orange-200 bg-orange-100/60" />

      {/* KARTU KOMPUTER */}

      <div className="relative z-10 w-64 rounded-3xl border border-white bg-white p-5 shadow-2xl shadow-orange-200/70">

        <div className="mb-4 flex items-center justify-between">
          <div className="flex gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-red-300" />
            <span className="h-2.5 w-2.5 rounded-full bg-yellow-300" />
            <span className="h-2.5 w-2.5 rounded-full bg-green-300" />
          </div>
          <span className="text-xs font-bold text-slate-400">
            BLC DIGITAL
          </span>
        </div>

        <div className="rounded-2xl bg-gradient-to-br from-orange-500 to-amber-400 p-5 text-white">
          <Monitor size={42} strokeWidth={1.5} />
          <p className="mt-4 text-lg font-black">
            Digital Learning
          </p>
          <p className="mt-1 text-xs text-white/80">
            Belajar dan berkembang bersama teknologi
          </p>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-2">
          <div className="rounded-xl bg-orange-50 p-3 text-center">
            <BookOpen className="mx-auto text-orange-500" size={21} />
          </div>
          <div className="rounded-xl bg-amber-50 p-3 text-center">
            <Laptop className="mx-auto text-amber-600" size={21} />
          </div>
          <div className="rounded-xl bg-orange-50 p-3 text-center">
            <Globe className="mx-auto text-orange-500" size={21} />
          </div>
        </div>
      </div>

      {/* KARTU DEKORASI */}

      <div className="absolute left-0 top-12 z-20 rounded-2xl border border-orange-100 bg-white p-4 shadow-xl">
        <GraduationCap size={30} className="text-orange-500" />
      </div>

      <div className="absolute bottom-10 right-0 z-20 rounded-2xl border border-amber-100 bg-white p-4 shadow-xl">
        <Users size={30} className="text-amber-500" />
      </div>

      <div className="absolute right-5 top-5 z-20 rounded-xl bg-orange-500 p-3 text-white shadow-lg">
        <Sparkles size={20} />
      </div>
    </div>
  );
}

// ======================================================
// HALAMAN PROFIL BLC
// ======================================================

export default function ProfilBLCPage() {
  return (
    <main className="overflow-hidden bg-white">

      {/* ==============================================
          HERO / HEADER PROFIL
      ============================================== */}

      <section className="relative overflow-hidden bg-gradient-to-br from-[#fffaf1] via-[#fff5e8] to-[#ffedd5]">

        <div className="absolute -left-24 top-24 h-72 w-72 rounded-full bg-orange-200/30 blur-3xl" />

        <div className="absolute -right-20 -top-20 h-80 w-80 rounded-full bg-amber-200/40 blur-3xl" />

        <div className="relative mx-auto grid max-w-6xl items-center gap-8 px-5 py-16 md:grid-cols-2 md:py-20">

          {/* JUDUL DAN PENGANTAR */}

          <div className="relative z-10">

            <span className="inline-flex items-center gap-2 rounded-full border border-orange-200 bg-white/80 px-4 py-2 text-xs font-bold uppercase tracking-widest text-orange-600 shadow-sm">
              <Sparkles size={13} />
              {profilBLC.label}
            </span>

            <h1 className="mt-6 text-4xl font-black leading-tight text-slate-900 sm:text-5xl">
              {profilBLC.judul.split(" ").slice(0, 2).join(" ")}
              <span className="mt-2 block bg-gradient-to-r from-orange-500 to-amber-500 bg-clip-text text-transparent">
                {profilBLC.judul.split(" ").slice(2).join(" ")}
              </span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-slate-600">
              {profilBLC.pengantar}
            </p>

            <a
              href="#pengertian"
              className="mt-8 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-orange-500 to-amber-400 px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-orange-200 transition hover:-translate-y-1 hover:shadow-xl"
            >
              Kenali BLC Lebih Dekat
              <ArrowRight size={17} />
            </a>
          </div>

          {/* ILUSTRASI */}

          <IlustrasiDigital />

        </div>
      </section>

      {/* ==============================================
          PENGERTIAN BLC
      ============================================== */}

      <section
        id="pengertian"
        className="px-5 py-20"
      >
        <div className="mx-auto grid max-w-6xl items-center gap-10 md:grid-cols-[0.8fr_1.2fr]">

          {/* ILUSTRASI SAMPING */}

          <div className="relative flex min-h-[280px] items-center justify-center rounded-[2rem] bg-gradient-to-br from-orange-100 to-amber-50 p-8">

            <div className="absolute left-8 top-8 h-20 w-20 rounded-full bg-amber-200/50" />

            <div className="relative z-10 rounded-3xl border border-white bg-white p-8 shadow-xl">
              <BookOpen
                size={70}
                strokeWidth={1.3}
                className="text-orange-500"
              />

              <div className="mt-5 flex gap-2">
                <span className="h-2 w-12 rounded-full bg-orange-400" />
                <span className="h-2 w-8 rounded-full bg-amber-300" />
              </div>

              <p className="mt-3 font-bold text-slate-800">
                Ruang Belajar Digital
              </p>
            </div>
          </div>

          {/* DESKRIPSI PENGERTIAN */}

          <div>
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-orange-500">
              Tentang BLC
            </span>

            <h2 className="mt-3 text-3xl font-black leading-tight text-slate-900 sm:text-4xl">
              {profilBLC.pengertian.judul}
            </h2>

            <div className="mt-5 h-1 w-16 rounded-full bg-orange-500" />

            <p className="mt-6 whitespace-pre-line text-base leading-8 text-slate-600">
              {profilBLC.pengertian.deskripsi}
            </p>
          </div>

        </div>
      </section>

      {/* ==============================================
          VISI BLC
      ============================================== */}

      <section className="relative overflow-hidden bg-gradient-to-br from-orange-500 via-orange-600 to-amber-500 px-5 py-20">

        <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full border-[40px] border-white/10" />

        <div className="absolute -bottom-28 -left-20 h-80 w-80 rounded-full border-[40px] border-white/10" />

        <div className="relative mx-auto max-w-4xl text-center">

          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-white/20 text-white backdrop-blur">
            <Eye size={34} />
          </div>

          <span className="mt-6 block text-sm font-bold uppercase tracking-[0.25em] text-orange-100">
            Arah dan Tujuan
          </span>

          <h2 className="mt-3 text-4xl font-black text-white">
            {profilBLC.visi.judul}
          </h2>

          <p className="mx-auto mt-6 max-w-3xl text-lg leading-9 text-white/95">
            {profilBLC.visi.deskripsi}
          </p>

        </div>
      </section>

      {/* ==============================================
          MISI BLC
      ============================================== */}

      <section className="bg-[#fffaf3] px-5 py-20">

        <div className="mx-auto max-w-6xl">

          {/* JUDUL MISI */}

          <div className="mx-auto max-w-2xl text-center">

            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-100 text-orange-600">
              <Target size={29} />
            </div>

            <span className="mt-5 block text-xs font-bold uppercase tracking-[0.2em] text-orange-500">
              Langkah Kami
            </span>

            <h2 className="mt-3 text-3xl font-black text-slate-900 sm:text-4xl">
              Misi BLC
            </h2>

            <p className="mt-4 leading-relaxed text-slate-500">
              Upaya dan langkah yang dilakukan untuk mewujudkan visi BLC.
            </p>

          </div>

          {/* DAFTAR MISI */}

          <div className="mt-12 grid gap-5 sm:grid-cols-2">

            {profilBLC.misi.map((item, index) => (
              <article
                key={index}
                className="group flex gap-5 rounded-3xl border border-orange-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:border-orange-300 hover:shadow-xl"
              >

                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-500 to-amber-400 text-lg font-black text-white shadow-md shadow-orange-200">
                  {String(index + 1).padStart(2, "0")}
                </div>

                <div>
                  <h3 className="font-bold text-slate-800">
                    Misi {index + 1}
                  </h3>

                  <p className="mt-2 leading-relaxed text-slate-600">
                    {item}
                  </p>
                </div>

              </article>
            ))}

          </div>

        </div>
      </section>

      {/* ==============================================
          PENUTUP
      ============================================== */}

      <section className="px-5 py-16">

        <div className="mx-auto flex max-w-5xl flex-col items-center rounded-[2rem] bg-gradient-to-r from-amber-100 to-orange-100 px-6 py-12 text-center">

          <Lightbulb size={38} className="text-orange-500" />

          <h2 className="mt-5 text-2xl font-black text-slate-900">
            Bersama Membangun Masyarakat Digital
          </h2>

          <p className="mt-3 max-w-2xl leading-relaxed text-slate-600">
            BLC menjadi bagian dari upaya memperluas kesempatan
            masyarakat untuk mengenal dan memanfaatkan teknologi digital.
          </p>

        </div>

      </section>

    </main>
  );
}
