"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, Building2, Eye, Target } from "lucide-react";
import Link from "next/link";
import {
  ambilProfilBlc,
  profilBlcAwal,
  type ProfilBlc,
} from "@/app/administrator/konten/data";

export default function HalamanProfilBLC() {
  const [profil, setProfil] = useState<ProfilBlc>(profilBlcAwal);
  const [memuat, setMemuat] = useState(true);

  useEffect(() => {
    let aktif = true;

    const muat = () => {
      void ambilProfilBlc().then((data) => {
        if (aktif) {
          setProfil(data);
          setMemuat(false);
        }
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

  const misi = profil.misi
    .split(/\n|;/)
    .map((data) => data.trim())
    .filter(Boolean);
  const tujuan = profil.tujuan
    .split(/\n\s*\n/)
    .map((data) => data.trim())
    .filter(Boolean);

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-b from-white via-slate-50 to-orange-50/60 text-slate-700">
      <div className="profile-pulse pointer-events-none absolute -left-24 top-36 h-64 w-64 rounded-full bg-orange-200/30 blur-3xl" />
      <div className="profile-pulse pointer-events-none absolute -right-20 top-10 h-72 w-72 rounded-full bg-slate-300/30 blur-3xl" />

      <main className="relative px-4 pb-20 pt-8 sm:px-6 sm:pt-10">
        <div className="mx-auto max-w-6xl">
          <Link
            href="/"
            className="profile-enter inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white/90 px-4 py-2 text-sm font-semibold text-slate-500 shadow-sm backdrop-blur transition hover:-translate-x-1 hover:border-orange-200 hover:text-orange-600"
          >
            <ArrowLeft size={17} />
            Kembali ke Beranda
          </Link>

          {memuat ? (
            <div className="flex min-h-[420px] items-center justify-center">
              <div className="h-10 w-10 animate-spin rounded-full border-4 border-orange-100 border-t-orange-500" />
            </div>
          ) : (
            <div className="mt-7 space-y-6">
              <section className="profile-enter profile-enter-delay-1 relative overflow-hidden rounded-[2rem] border border-white/80 bg-white/95 shadow-[0_20px_60px_-25px_rgba(100,116,139,0.28)] backdrop-blur">
                <div className="absolute right-0 top-0 h-32 w-32 rounded-bl-full bg-orange-50" />
                <div className="grid items-center lg:grid-cols-[1.05fr_0.95fr]">
                  <div className="relative p-7 sm:p-10 lg:p-12">
                    <div className="mb-5 flex items-center gap-3">
                      <span className="h-px w-10 bg-orange-500" />
                      <span className="text-xs font-bold uppercase tracking-[0.24em] text-orange-600">
                        Profil BLC
                      </span>
                    </div>
                    <h1 className="max-w-xl text-3xl font-extrabold leading-tight tracking-tight text-slate-800 sm:text-5xl">
                      {profil.judul}
                    </h1>
                    {profil.deskripsi && (
                      <p className="mt-5 max-w-xl text-base leading-8 text-slate-600 sm:text-lg">
                        {profil.deskripsi}
                      </p>
                    )}
                  </div>

                  <div className="px-5 pb-5 sm:px-8 sm:pb-8 lg:p-8">
                    <div className="profile-float relative mx-auto max-w-md">
                      <div className="absolute -inset-3 rounded-[2.2rem] border border-orange-100 bg-orange-50/70" />
                      <div className="relative aspect-[4/3] overflow-hidden rounded-[1.8rem] border border-white bg-slate-100 shadow-xl shadow-orange-100/60">
                        {profil.gambar ? (
                          <img
                            src={profil.gambar}
                            alt={profil.judul}
                            className="h-full w-full object-cover transition duration-700 hover:scale-105"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center bg-gradient-to-br from-orange-100 via-white to-slate-100">
                            <div className="flex h-28 w-28 items-center justify-center rounded-[2rem] border border-white bg-orange-500 text-white shadow-2xl shadow-orange-200">
                              <Building2 size={54} strokeWidth={1.6} />
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </section>

              <section className="grid gap-6 lg:grid-cols-2">
                {profil.visi && (
                  <article className="profile-enter profile-enter-delay-2 group rounded-[1.75rem] border border-slate-200/80 bg-slate-50/85 p-6 transition duration-300 hover:-translate-y-1 hover:border-orange-200 hover:bg-white hover:shadow-xl hover:shadow-slate-200/50 sm:p-8">
                    <div className="flex items-center gap-4">
                      <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-orange-500 shadow-sm ring-1 ring-slate-200 transition group-hover:rotate-3 group-hover:bg-orange-50">
                        <Eye size={23} />
                      </span>
                      <div>
                        <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-400">
                          Arah Kami
                        </p>
                        <h2 className="mt-1 text-2xl font-extrabold text-slate-800">Visi</h2>
                      </div>
                    </div>
                    <p className="mt-6 border-l-2 border-orange-400 pl-5 text-base leading-8 text-slate-600">
                      {profil.visi}
                    </p>
                  </article>
                )}

                {misi.length > 0 && (
                  <article className="profile-enter profile-enter-delay-3 group rounded-[1.75rem] border border-orange-100 bg-gradient-to-br from-orange-50/90 via-white to-orange-50/60 p-6 transition duration-300 hover:-translate-y-1 hover:border-orange-200 hover:shadow-xl hover:shadow-orange-100/60 sm:p-8">
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex items-center gap-4">
                        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-500 text-white shadow-lg shadow-orange-200 transition group-hover:rotate-3">
                          <Target size={23} />
                        </span>
                        <div>
                          <p className="text-xs font-bold uppercase tracking-[0.18em] text-orange-400">
                            Langkah Kami
                          </p>
                          <h2 className="mt-1 text-2xl font-extrabold text-slate-800">Misi</h2>
                        </div>
                      </div>
                      {profil.gambarMisi && (
                        <img
                          src={profil.gambarMisi}
                          alt="Misi BLC Surabaya"
                          className="h-14 w-14 object-contain"
                        />
                      )}
                    </div>
                    <ol className="mt-6 space-y-3">
                      {misi.map((data, index) => (
                        <li
                          key={`${data}-${index}`}
                          className="flex items-start gap-3 rounded-xl border border-orange-100/70 bg-white/75 p-3.5 text-sm leading-6 text-slate-600"
                        >
                          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-orange-500 text-xs font-bold text-white">
                            {index + 1}
                          </span>
                          <span className="pt-0.5">{data.replace(/^[-*]\s*/, "")}</span>
                        </li>
                      ))}
                    </ol>
                  </article>
                )}
              </section>

              {tujuan.length > 0 && (
                <section className="profile-enter profile-enter-delay-3 overflow-hidden rounded-[1.75rem] border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
                  <div className="mx-auto max-w-3xl text-center">
                    <span className="mx-auto mb-4 block h-1 w-12 rounded-full bg-orange-500" />
                    <h2 className="text-2xl font-extrabold text-slate-800">
                      Broadband Learning Center bertujuan sebagai
                    </h2>
                  </div>

                  <div className="mt-7 grid gap-4 lg:grid-cols-2">
                    {tujuan.map((data, index) => (
                      <article
                        key={`${data}-${index}`}
                        className="rounded-2xl border border-slate-200 bg-slate-50/60 p-5 transition duration-300 hover:border-orange-200 hover:bg-orange-50/40"
                      >
                        <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-slate-800 text-sm font-bold text-white">
                          {String(index + 1).padStart(2, "0")}
                        </div>
                        <p className="leading-8 text-slate-600">{data}</p>
                      </article>
                    ))}
                  </div>

                  {profil.gambarTujuan.filter(Boolean).length > 0 && (
                    <div className="mt-8 grid gap-4 rounded-2xl border border-orange-100 bg-gradient-to-r from-orange-50/70 to-slate-50 p-5 sm:grid-cols-2">
                      {profil.gambarTujuan.filter(Boolean).map((src, index) => (
                        <div
                          key={src}
                          className="flex min-h-36 items-center justify-center rounded-xl bg-white/80 p-4"
                        >
                          <img
                            src={src}
                            alt={`Tujuan Broadband Learning Center Surabaya ${index + 1}`}
                            className="max-h-28 max-w-full object-contain"
                          />
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
