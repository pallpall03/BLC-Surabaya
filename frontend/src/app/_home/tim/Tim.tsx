"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ambilTimBlc, type TimBlc } from "../../administrator/tim_blc/data";

const timCadangan: TimBlc[] = [
  {
    id: 1,
    username: "instruktur1",
    nama_lengkap: "Bakuh Cahyo Sampurno",
    email: "bakuh@surabaya.go.id",
    role: "instruktur",
    avatar: "",
    is_delete: false,
  },
  {
    id: 2,
    username: "instruktur2",
    nama_lengkap: "Rina Kusuma",
    email: "rina@surabaya.go.id",
    role: "instruktur",
    avatar: "",
    is_delete: false,
  },
  {
    id: 3,
    username: "operator1",
    nama_lengkap: "Dimas Pratama",
    email: "dimas@surabaya.go.id",
    role: "operator",
    avatar: "",
    is_delete: false,
  },
  {
    id: 4,
    username: "admin1",
    nama_lengkap: "Sari Wulandari",
    email: "sari@surabaya.go.id",
    role: "administrator",
    avatar: "",
    is_delete: false,
  },
];

const labelRole: Record<string, string> = {
  koordinator: "Koordinator",
  instruktur: "Instruktur",
  "team-leader": "Team Leader",
  operator: "Operator",
  superadmin: "Administrator",
  administrator: "Administrator",
};

function gambarValid(src?: string | null): src is string {
  if (!src) return false;
  return (
    src.startsWith("data:") ||
    src.startsWith("http://") ||
    src.startsWith("https://") ||
    src.startsWith("/")
  );
}

function KartuTim({ anggota }: { anggota: TimBlc }) {
  return (
    <article data-landing-card className="group rounded-sm border border-slate-100 bg-white p-2.5 pb-4 text-center shadow-[0_14px_35px_-12px_rgba(15,23,42,0.12)] transition hover:-translate-y-1 hover:shadow-xl">
      <div className="relative aspect-square w-full overflow-hidden bg-slate-100">
        {gambarValid(anggota.avatar) ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={anggota.avatar}
            alt={anggota.nama_lengkap}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-amber-100 via-orange-50 to-amber-200 text-4xl font-black text-orange-500">
            {anggota.nama_lengkap.charAt(0).toUpperCase()}
          </div>
        )}
      </div>

      <h3 className="mt-3 truncate px-1 text-xs font-bold text-slate-800 sm:text-sm">
        {anggota.nama_lengkap}
      </h3>
      <p className="mt-0.5 text-[11px] font-medium capitalize text-emerald-600">
        {labelRole[anggota.role.toLowerCase()] ?? anggota.role}
      </p>
    </article>
  );
}

export default function Tim() {
  const [daftar, setDaftar] = useState<TimBlc[]>(timCadangan);

  useEffect(() => {
    let aktif = true;
    const muat = async () => {
      try {
        const data = await ambilTimBlc();
        if (aktif && Array.isArray(data)) {
          const hasil = data.filter((anggota) => !anggota.is_delete);
          if (hasil.length > 0) setDaftar(hasil);
        }
      } catch (error) {
        console.error("Gagal memuat tim BLC:", error);
      }
    };
    const perbarui = (event: StorageEvent) => {
      if (event.key === "blc-tim-admin" || event.key === null) muat();
    };

    muat();
    window.addEventListener("storage", perbarui);
    window.addEventListener("tim-blc-berubah", muat);
    return () => {
      aktif = false;
      window.removeEventListener("storage", perbarui);
      window.removeEventListener("tim-blc-berubah", muat);
    };
  }, []);

  const empatTim = daftar.slice(0, 4);
  const kolomKiri = empatTim.filter((_, idx) => idx % 2 === 0);
  const kolomKanan = empatTim.filter((_, idx) => idx % 2 === 1);

  return (
    <section
      id="tim"
      className="relative scroll-mt-20 overflow-hidden bg-white px-4 py-20 sm:px-6"
    >
      {/* Gelombang abu-abu sangat lembut di latar belakang seperti referensi */}
      <svg
        viewBox="0 0 1440 500"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-75"
      >
        <path
          d="M0,70 Q420,10 860,160 T1440,340 L1440,500 L0,500 Z"
          fill="#f8fafc"
        />
      </svg>

      <div className="relative mx-auto grid max-w-5xl items-center gap-12 md:grid-cols-[0.85fr_1.15fr]">
        {/* KOLOM KIRI: JUDUL, DESKRIPSI, & TOMBOL */}
        <div data-landing-reveal className="mx-auto max-w-xs text-center md:mx-0 md:text-left">
          <p className="text-lg font-normal tracking-tight text-slate-500 sm:text-xl">
            Tim Kami
          </p>
          <h2 className="mt-0.5 text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
            Tim BLC Surabaya
          </h2>

          <p className="mt-4 text-xs leading-6 text-slate-500 sm:text-sm">
            Kerja sama tim dan pendampingan instruktur berpengalaman untuk
            membantu warga Surabaya belajar teknologi digital secara efektif dan
            gratis.
          </p>

          <div className="mt-6">
            <Link
              href="/tim"
              data-landing-action
              className="inline-flex items-center justify-center rounded-full bg-amber-500 px-6 py-2.5 text-xs font-bold text-white shadow-md shadow-orange-200 transition hover:bg-orange-600"
            >
              Lihat Semua Tim
            </Link>
          </div>
        </div>

        {/* KOLOM KANAN: 4 KARTU BERSELANG-SELING (STAGGERED 2x2) */}
        <div data-landing-reveal="late" className="mx-auto grid w-full max-w-md grid-cols-2 items-start gap-5">
          <div className="space-y-5">
            {kolomKiri.map((anggota) => (
              <KartuTim key={anggota.id} anggota={anggota} />
            ))}
          </div>
          <div className="space-y-5 sm:mt-8">
            {kolomKanan.map((anggota) => (
              <KartuTim key={anggota.id} anggota={anggota} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
