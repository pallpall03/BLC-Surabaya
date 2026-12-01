"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { CheckCircle2, ExternalLink, Mail, MapPin, Phone } from "lucide-react";
import {
  ambilKontak,
  kontakAwal,
  type Kontak as DataKontak,
} from "@/app/administrator/konten/data";
import Navbar from "../Navbar";
import Footer from "../Footer";

type FormKritikSaran = {
  nama: string;
  kategori: string;
  pekerjaan: string;
  pesan: string;
};

const FORM_KOSONG: FormKritikSaran = {
  nama: "",
  kategori: "",
  pekerjaan: "",
  pesan: "",
};

function BannerKontak() {
  return (
    <section className="relative overflow-hidden border-b border-slate-200 bg-gradient-to-r from-[#e5e7eb] via-[#f3f4f6] to-[#e5e7eb]">
      {/* Ilustrasi gagang telepon & kabel dekoratif di kanan seperti referensi */}
      <svg
        viewBox="0 0 900 220"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      >
        {/* Kabel telepon melengkung */}
        <path
          d="M615 160 C600 215, 680 225, 745 168 C805 115, 865 130, 910 175"
          fill="none"
          stroke="#44403c"
          strokeWidth="12"
          strokeLinecap="round"
        />
        {/* Gagang telepon */}
        <g transform="translate(515, -5) rotate(10)">
          <rect x="26" y="34" width="38" height="145" rx="18" fill="#1c1917" />
          <ellipse cx="32" cy="48" rx="28" ry="30" fill="#292524" />
          <ellipse cx="28" cy="48" rx="18" ry="20" fill="#0c0a09" />
          <ellipse cx="38" cy="172" rx="24" ry="24" fill="#292524" />
          <ellipse cx="35" cy="172" rx="14" ry="14" fill="#1c1917" />
          <rect
            x="40"
            y="60"
            width="6"
            height="90"
            rx="3"
            fill="#57534e"
            opacity="0.45"
          />
        </g>
      </svg>

      <div className="relative mx-auto flex min-h-[168px] max-w-5xl items-center px-6 py-10 sm:min-h-[190px]">
        <div className="border-l-4 border-orange-500 bg-slate-600/75 px-6 py-4 text-white shadow-lg backdrop-blur-sm">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Kontak
          </h1>
          <nav
            aria-label="Breadcrumb"
            className="mt-1 flex items-center gap-2 text-xs text-slate-200"
          >
            <Link
              href="/"
              className="font-medium text-amber-400 transition hover:text-amber-300"
            >
              Beranda
            </Link>
            <span aria-hidden="true">&gt;</span>
            <span className="font-semibold text-white">Kontak</span>
          </nav>
        </div>
      </div>
    </section>
  );
}

function IlustrasiKontak() {
  return (
    <svg viewBox="0 0 150 110" className="h-24 w-32 shrink-0" aria-hidden="true">
      <ellipse cx="75" cy="98" rx="58" ry="6" fill="#f1f5f9" />
      {/* Papan pesan */}
      <rect x="34" y="22" width="58" height="42" rx="5" fill="#1e293b" />
      <rect x="42" y="32" width="24" height="16" rx="2" fill="#f59e0b" />
      <rect x="70" y="34" width="14" height="12" rx="2" fill="#94a3b8" />
      {/* Ikon obrolan / amplop */}
      <circle cx="48" cy="84" r="10" fill="#fbbf24" />
      <path d="M43 84 L53 84 M48 79 L48 89" stroke="#ffffff" strokeWidth="2" />
      {/* Figur pengelola */}
      <circle cx="102" cy="40" r="6" fill="#1e293b" />
      <path
        d="M96 48 L108 48 L110 70 L106 96 L102 96 L102 74 L99 96 L95 96 L95 70 Z"
        fill="#1e293b"
      />
      <path d="M97 48 L107 48 L108 66 L96 66 Z" fill="#334155" />
    </svg>
  );
}

export default function HalamanKontak() {
  const [kontak, setKontak] = useState<DataKontak>(kontakAwal);
  const [form, setForm] = useState<FormKritikSaran>(FORM_KOSONG);
  const [terkirim, setTerkirim] = useState(false);
  const [galat, setGalat] = useState("");

  useEffect(() => {
    let aktif = true;

    const muat = () => {
      void ambilKontak().then((data) => {
        if (aktif) setKontak(data);
      });
    };

    const perbaruiStorage = (event: StorageEvent) => {
      if (event.key === null || event.key === "blc-konten-kontak") {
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

  function handleKirim(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setGalat("");
    setTerkirim(false);

    if (!form.nama.trim()) {
      setGalat("Nama lengkap wajib diisi.");
      return;
    }
    if (!form.kategori) {
      setGalat("Silakan pilih jenis masukan terlebih dahulu.");
      return;
    }
    if (!form.pesan.trim()) {
      setGalat("Pesan kritik dan saran wajib diisi.");
      return;
    }

    try {
      const kunci = "blc-kritik-saran";
      const lamaRaw = window.localStorage.getItem(kunci);
      const lama = lamaRaw ? (JSON.parse(lamaRaw) as unknown[]) : [];
      lama.push({
        id: Date.now(),
        nama: form.nama.trim(),
        kategori: form.kategori,
        pekerjaan: form.pekerjaan.trim(),
        pesan: form.pesan.trim(),
        dibuat: new Date().toISOString(),
      });
      window.localStorage.setItem(kunci, JSON.stringify(lama));
    } catch {
      // Abaikan jika penyimpanan lokal diblokir
    }

    setTerkirim(true);
    setForm(FORM_KOSONG);
  }

  const embedMapUrl =
    "https://maps.google.com/maps?q=Dinas%20Komunikasi%20dan%20Informatika%20Kota%20Surabaya%20Jl.%20Jimerto%2025-27&z=16&output=embed";
  const linkGoogleMaps =
    "https://www.google.com/maps/search/?api=1&query=Dinas+Komunikasi+dan+Informatika+Kota+Surabaya+Jl.+Jimerto+25-27";

  const barisAlamat = kontak.alamat
    .split("\n")
    .map((b) => b.trim())
    .filter(Boolean);

  return (
    <div className="public-landing relative min-h-screen overflow-hidden bg-white text-slate-700">
      <Navbar />

      <main className="pt-20">
        <BannerKontak />

        <div className="bg-white px-6 py-10 sm:px-8 sm:py-12">
          <div className="mx-auto max-w-5xl">
            {/* PENGANTAR */}
            <div className="mb-8 flex flex-col items-start gap-4 sm:flex-row sm:items-center">
              <IlustrasiKontak />
              <p className="max-w-lg text-xs leading-6 text-slate-600 sm:text-sm">
                Lebih dekat dengan kami, kamu bisa berikan kritik ataupun saran
                kepada kami. Jika ada hal yang ingin didiskusikan oleh
                pengelola, silahkan hubungi kami.
              </p>
            </div>

            {/* DUA KOLOM: FORM KRITIK & SARAN + PETA & INFO KONTAK */}
            <div className="grid items-start gap-8 md:grid-cols-[0.95fr_1.05fr]">
              {/* KOLOM KIRI: FORM KRITIK DAN SARAN */}
              <section className="rounded-sm bg-slate-100 p-6 sm:p-7">
                <h2 className="mb-5 text-base font-medium text-slate-700">
                  Kritik dan saran
                </h2>

                {terkirim && (
                  <div className="mb-4 flex items-start gap-2 rounded border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800">
                    <CheckCircle2 size={16} className="mt-0.5 shrink-0" />
                    <span>
                      Terima kasih! Kritik dan saran Anda telah kami terima.
                    </span>
                  </div>
                )}

                {galat && (
                  <div className="mb-4 rounded border border-red-200 bg-red-50 p-3 text-xs text-red-700">
                    {galat}
                  </div>
                )}

                <form onSubmit={handleKirim} className="space-y-3.5">
                  <input
                    type="text"
                    value={form.nama}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, nama: e.target.value }))
                    }
                    placeholder="Nama Lengkap Anda"
                    aria-label="Nama Lengkap Anda"
                    className="w-full rounded-sm border border-amber-300 bg-white px-3 py-2.5 text-xs text-slate-700 outline-none placeholder:text-slate-400 focus:border-orange-500"
                  />

                  <select
                    value={form.kategori}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, kategori: e.target.value }))
                    }
                    aria-label="Pilih kategori masukan"
                    className="w-full rounded-sm border border-amber-300 bg-white px-3 py-2.5 text-xs text-slate-700 outline-none focus:border-orange-500"
                  >
                    <option value="">-- Pilih --</option>
                    <option value="Kritik">Kritik</option>
                    <option value="Saran">Saran</option>
                    <option value="Pertanyaan">Pertanyaan / Diskusi</option>
                  </select>

                  <input
                    type="text"
                    value={form.pekerjaan}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        pekerjaan: e.target.value,
                      }))
                    }
                    placeholder="Pekerjaan/Jenjang Pendidikan Terakhir Anda"
                    aria-label="Pekerjaan atau Jenjang Pendidikan Terakhir Anda"
                    className="w-full rounded-sm border border-amber-300 bg-white px-3 py-2.5 text-xs text-slate-700 outline-none placeholder:text-slate-400 focus:border-orange-500"
                  />

                  <textarea
                    rows={4}
                    value={form.pesan}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, pesan: e.target.value }))
                    }
                    placeholder="Pesan Kritik dan Saran Anda"
                    aria-label="Pesan Kritik dan Saran Anda"
                    className="w-full rounded-sm border border-amber-300 bg-white px-3 py-2.5 text-xs text-slate-700 outline-none placeholder:text-slate-400 focus:border-orange-500"
                  />

                  <div className="pt-2 text-center">
                    <button
                      type="submit"
                      className="rounded-sm bg-amber-500 px-8 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-orange-600"
                    >
                      Kirim
                    </button>
                  </div>
                </form>
              </section>

              {/* KOLOM KANAN: PETA & INFORMASI KONTAK */}
              <section className="space-y-5">
                {/* Peta Lokasi */}
                <div className="relative overflow-hidden border border-slate-200 bg-slate-100 shadow-sm">
                  <a
                    href={linkGoogleMaps}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="absolute left-2.5 top-2.5 z-10 inline-flex items-center gap-1 rounded-sm bg-white/95 px-2.5 py-1 text-[11px] font-medium text-sky-600 shadow hover:text-orange-600"
                  >
                    Buka di Maps <ExternalLink size={11} />
                  </a>
                  <iframe
                    title="Peta Dinas Komunikasi dan Informatika Kota Surabaya"
                    src={embedMapUrl}
                    className="h-60 w-full border-0"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                </div>

                {/* Alamat */}
                <div>
                  <h2 className="flex items-center gap-1.5 text-sm font-medium text-amber-500">
                    <MapPin size={15} />
                    Alamat
                  </h2>
                  <div className="mt-1.5 space-y-0.5 text-xs leading-5 text-slate-600">
                    {barisAlamat.map((baris, idx) => (
                      <p key={idx}>{baris}</p>
                    ))}
                  </div>
                </div>

                {/* Email & Telepon */}
                <div className="grid gap-4 border-t border-slate-200 pt-4 sm:grid-cols-2">
                  <div>
                    <h2 className="flex items-center gap-1.5 text-sm font-medium text-amber-500">
                      <Mail size={15} />
                      Email
                    </h2>
                    <a
                      href={`mailto:${kontak.email}`}
                      className="mt-1.5 inline-block text-xs text-slate-600 transition hover:text-orange-600"
                    >
                      {kontak.email}
                    </a>
                  </div>

                  <div className="sm:border-l sm:border-slate-200 sm:pl-4">
                    <h2 className="flex items-center gap-1.5 text-sm font-medium text-amber-500">
                      <Phone size={15} />
                      Telepon
                    </h2>
                    <p className="mt-1.5 text-xs text-slate-600">
                      {kontak.telepon}
                    </p>
                  </div>
                </div>
              </section>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
