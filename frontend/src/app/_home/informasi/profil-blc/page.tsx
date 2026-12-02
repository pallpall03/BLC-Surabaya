"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ambilProfilBlc,
  profilBlcAwal,
  type ProfilBlc,
} from "@/app/administrator/konten/data";
import Navbar from "../../Navbar";
import Footer from "../../Footer";
import SidebarInformasi from "../SidebarInformasi";

function IlustrasiVisi() {
  return (
    <svg viewBox="0 0 160 120" className="h-28 w-36 shrink-0" aria-hidden="true">
      {/* Lingkaran latar lembut */}
      <circle cx="80" cy="60" r="48" fill="none" stroke="#e2e8f0" strokeWidth="1.5" strokeDasharray="4 4" />
      <ellipse cx="80" cy="108" rx="58" ry="6" fill="#f1f5f9" />
      {/* Papan checklist */}
      <rect x="66" y="34" width="66" height="22" rx="4" fill="#f59e0b" />
      <circle cx="77" cy="45" r="4" fill="#ffffff" />
      <rect x="86" y="42" width="36" height="6" rx="3" fill="#fef3c7" />
      <rect x="66" y="62" width="66" height="22" rx="4" fill="#fbbf24" />
      <circle cx="77" cy="73" r="4" fill="#ffffff" />
      <rect x="86" y="70" width="30" height="6" rx="3" fill="#fffbeb" />
      {/* Figur pengamat */}
      <circle cx="44" cy="40" r="7" fill="#1e293b" />
      <path d="M37 49 L51 49 L53 74 L48 106 L44 106 L44 78 L42 106 L38 106 L37 74 Z" fill="#1e293b" />
      <path d="M40 49 L49 49 L51 70 L39 70 Z" fill="#f97316" />
    </svg>
  );
}

function IlustrasiMisi() {
  return (
    <svg viewBox="0 0 160 130" className="h-28 w-36 shrink-0" aria-hidden="true">
      <ellipse cx="80" cy="116" rx="58" ry="6" fill="#f1f5f9" />
      {/* Papan ikon */}
      <rect x="74" y="24" width="60" height="72" rx="6" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.5" />
      <rect x="82" y="32" width="18" height="16" rx="3" fill="#fbbf24" />
      <rect x="106" y="32" width="20" height="16" rx="3" fill="#e2e8f0" />
      <rect x="82" y="54" width="44" height="16" rx="3" fill="#fed7aa" />
      <rect x="82" y="76" width="44" height="12" rx="3" fill="#e2e8f0" />
      {/* Bohlam ide */}
      <circle cx="52" cy="30" r="14" fill="#f59e0b" />
      <path d="M48 44 L56 44 L55 49 L49 49 Z" fill="#475569" />
      {/* Figur */}
      <circle cx="46" cy="60" r="7" fill="#1e293b" />
      <path d="M39 69 L54 69 L56 90 L51 114 L47 114 L46 92 L43 114 L39 114 L38 90 Z" fill="#1e293b" />
      <path d="M41 69 L53 69 L54 88 L40 88 Z" fill="#334155" />
    </svg>
  );
}

function IlustrasiTujuan({ indeks }: { indeks: number }) {
  if (indeks % 2 === 0) {
    return (
      <svg viewBox="0 0 150 110" className="h-24 w-32 shrink-0" aria-hidden="true">
        <ellipse cx="78" cy="100" rx="52" ry="5" fill="#f1f5f9" />
        <circle cx="94" cy="48" r="28" fill="#334155" />
        <circle cx="88" cy="44" r="6" fill="#fbbf24" />
        <path d="M98 56 L112 42" stroke="#f59e0b" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="42" cy="44" r="6.5" fill="#1e293b" />
        <path d="M35 52 L49 52 L50 74 L46 98 L42 98 L42 76 L39 98 L35 98 L35 74 Z" fill="#1e293b" />
        <path d="M36 52 L48 52 L49 70 L36 70 Z" fill="#475569" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 150 110" className="h-24 w-32 shrink-0" aria-hidden="true">
      <ellipse cx="75" cy="100" rx="58" ry="5" fill="#f1f5f9" />
      {/* Meja dan komputer */}
      <rect x="44" y="68" width="64" height="5" rx="2" fill="#94a3b8" />
      <rect x="64" y="48" width="24" height="17" rx="2" fill="#334155" />
      <rect x="67" y="51" width="18" height="11" rx="1" fill="#fde68a" />
      {/* Figur kiri */}
      <circle cx="34" cy="46" r="6" fill="#1e293b" />
      <path d="M28 54 L41 54 L46 78 L34 98 L28 98 L30 74 Z" fill="#f97316" />
      {/* Figur kanan */}
      <circle cx="114" cy="46" r="6" fill="#1e293b" />
      <path d="M107 54 L120 54 L120 98 L113 98 L113 78 L103 78 Z" fill="#1e293b" />
    </svg>
  );
}

function GambarDenganCadangan({
  src,
  alt,
  fallback,
}: {
  src?: string;
  alt: string;
  fallback: React.ReactNode;
}) {
  const [gagal, setGagal] = useState(false);

  if (!src || gagal) {
    return <>{fallback}</>;
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      onError={() => setGagal(true)}
      className="h-28 w-36 shrink-0 object-contain"
    />
  );
}

export function BannerTentangBlc({
  judul = "Tentang BLC Surabaya",
  breadcrumbAkhir = "Tentang BLC",
}: {
  judul?: string;
  breadcrumbAkhir?: string;
}) {
  return (
    <section className="relative overflow-hidden border-b border-slate-200 bg-gradient-to-r from-[#4b473e] via-[#6b6251] to-[#464139]">
      {/* Efek bokeh lampu hangat */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-8 top-4 h-36 w-36 rounded-full bg-amber-100/20 blur-xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/4 -top-6 h-24 w-24 rounded-full bg-amber-200/35 blur-md"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-1/4 bottom-2 h-28 w-28 rounded-full bg-amber-100/25 blur-lg"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-10 -top-6 h-44 w-44 rounded-full bg-amber-200/35 blur-xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-12 top-6 h-16 w-16 rounded-full border border-amber-100/40 bg-amber-100/25 shadow-[0_0_32px_rgba(253,230,138,0.5)]"
      />

      <div className="relative mx-auto flex min-h-[168px] max-w-5xl items-center px-6 py-10 sm:min-h-[190px]">
        <div className="rounded bg-slate-900/55 px-6 py-4 text-white shadow-lg backdrop-blur-sm">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            {judul}
          </h1>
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
            <span className="font-semibold text-amber-400">
              {breadcrumbAkhir}
            </span>
          </nav>
        </div>
      </div>
    </section>
  );
}

export function KontenTentangBlc({
  slugAktif = "profil-blc",
}: {
  slugAktif?: string;
}) {
  const [profil, setProfil] = useState<ProfilBlc>(profilBlcAwal);

  useEffect(() => {
    let aktif = true;

    const muat = () => {
      void ambilProfilBlc().then((dataProfil) => {
        if (!aktif) return;
        setProfil(dataProfil);
      });
    };

    const perbaruiStorage = (event: StorageEvent) => {
      if (event.key === null || event.key === "blc-konten-profil") {
        muat();
      }
    };

    muat();
    window.addEventListener("konten-berubah", muat);
    window.addEventListener("storage", perbaruiStorage);

    return () => {
      aktif = false;
      window.removeEventListener("konten-berubah", muat);
      window.removeEventListener("storage", perbaruiStorage);
    };
  }, []);

  const daftarMisi = profil.misi
    .split("\n")
    .map((baris) => baris.trim())
    .filter(Boolean);

  const daftarTujuan = profil.tujuan
    .split(/\n\s*\n/)
    .map((paragraf) => paragraf.trim())
    .filter(Boolean);

  return (
    <div className="bg-white px-6 py-12 sm:px-8 sm:py-14">
      <div className="mx-auto grid max-w-5xl items-start gap-10 lg:grid-cols-[1fr_230px]">
        {/* KONTEN KIRI: VISI, MISI, TUJUAN */}
        <div className="space-y-9">
          {/* VISI */}
          <section className="grid items-center gap-5 sm:grid-cols-[145px_1fr]">
            <div className="flex justify-center sm:justify-start">
              <IlustrasiVisi />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-slate-800">Visi</h2>
              <p className="mt-1.5 whitespace-pre-line text-xs leading-6 text-slate-600 sm:text-sm">
                {profil.visi ||
                  "Meningkatkan kemampuan masyarakat dalam pemanfaatan Teknologi Informasi"}
              </p>
            </div>
          </section>

          {/* MISI */}
          <section className="grid items-start gap-5 sm:grid-cols-[145px_1fr]">
            <div className="flex justify-center sm:justify-start">
              <GambarDenganCadangan
                src={profil.gambarMisi}
                alt="Ilustrasi Misi BLC"
                fallback={<IlustrasiMisi />}
              />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-slate-800">Misi</h2>
              <ul className="mt-2 list-disc space-y-1.5 pl-4 text-xs leading-6 text-slate-600 sm:text-sm">
                {daftarMisi.length > 0 ? (
                  daftarMisi.map((misi, idx) => <li key={idx}>{misi}</li>)
                ) : (
                  <li>Misi BLC belum diisi.</li>
                )}
              </ul>
            </div>
          </section>

          {/* TUJUAN */}
          <section className="space-y-5 pt-2">
            <h2 className="text-xs font-medium text-slate-700 sm:text-sm">
              Broadband Learning Center bertujuan sebagai :
            </h2>

            <div className="space-y-6">
              {(daftarTujuan.length > 0
                ? daftarTujuan
                : ["Tujuan BLC belum diisi."]
              ).map((paragraf, idx) => (
                <div
                  key={idx}
                  className="grid items-center gap-6 sm:grid-cols-[1fr_140px]"
                >
                  <ul className="list-disc pl-4 text-xs leading-6 text-slate-600 sm:text-sm">
                    <li className="whitespace-pre-line">{paragraf}</li>
                  </ul>
                  <div className="flex justify-center sm:justify-end">
                    <GambarDenganCadangan
                      src={profil.gambarTujuan?.[idx]}
                      alt={`Ilustrasi Tujuan BLC ${idx + 1}`}
                      fallback={<IlustrasiTujuan indeks={idx} />}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* SIDEBAR KANAN: MENU INFORMASI */}
        <SidebarInformasi slugAktif={slugAktif} />
      </div>
    </div>
  );
}

export default function ProfilBLCPage({
  slug = "profil-blc",
}: {
  slug?: string;
}) {
  return (
    <div className="public-landing relative min-h-screen overflow-hidden bg-white text-slate-700">
      <Navbar />
      <main className="pt-20">
        <BannerTentangBlc />
        <KontenTentangBlc slugAktif={slug} />
      </main>
      <Footer />
    </div>
  );
}
