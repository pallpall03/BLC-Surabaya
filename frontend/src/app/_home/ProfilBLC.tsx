"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import {
  ambilProfilBlc,
  profilBlcAwal,
  type ProfilBlc,
} from "../administrator/konten/data";

const ilustrasiDefault = "/images/profil-blc-ilustrasi.svg";

type TabProfil = {
  id: string;
  label: string;
  eyebrow: string;
  judul: string;
  deskripsi: string;
  gambar: string;
  alt: string;
  tautan: string;
  teksTombol: string;
};

export default function ProfilBLC() {
  const [profil, setProfil] = useState<ProfilBlc>(profilBlcAwal);
  const [tabAktif, setTabAktif] = useState("profil");

  useEffect(() => {
    let aktif = true;
    const muat = () => {
      void ambilProfilBlc().then((data) => {
        if (aktif) setProfil(data);
      });
    };
    const perbarui = (event: StorageEvent) => {
      if (event.key === "blc-konten-profil" || event.key === null) muat();
    };

    muat();
    window.addEventListener("konten-berubah", muat);
    window.addEventListener("storage", perbarui);
    return () => {
      aktif = false;
      window.removeEventListener("konten-berubah", muat);
      window.removeEventListener("storage", perbarui);
    };
  }, []);

  const gambarUtama = profil.gambar.trim() || ilustrasiDefault;

  const daftarTab: TabProfil[] = [
    {
      id: "profil",
      label: "Profil BLC",
      eyebrow: "Mengenal Kami",
      judul: profil.judul || "Profil BLC Surabaya",
      deskripsi:
        profil.deskripsi ||
        "Broadband Learning Center Surabaya adalah pusat pembelajaran digital yang membuka akses pengetahuan, keterampilan, dan teknologi bagi seluruh masyarakat Surabaya.",
      gambar: gambarUtama,
      alt: "Ilustrasi kegiatan belajar di BLC Surabaya",
      tautan: "/informasi/profil-blc",
      teksTombol: "Lihat Profil Lengkap",
    },
    {
      id: "pembelajaran",
      label: "Pembelajaran Digital",
      eyebrow: "Program Pelatihan",
      judul: "Kelas Komputer Mudah Diikuti",
      deskripsi:
        "Materi belajar disusun untuk tingkat dasar, menengah, hingga lanjut: mulai dari Aplikasi Perkantoran, Internet For Education, Internet For Business, Desain Grafis & Video Edit, hingga Fun Programming.",
      gambar: "/images/slide-2.png",
      alt: "Pembelajaran digital di BLC Surabaya",
      tautan: "/informasi/belajar",
      teksTombol: "Lihat Materi Belajar",
    },
    {
      id: "terbuka",
      label: "Terbuka untuk Semua",
      eyebrow: "Gratis Untuk Warga",
      judul: "Kesempatan Belajar Bagi Masyarakat",
      deskripsi:
        profil.visi ||
        "Meningkatkan kemampuan masyarakat dalam pemanfaatan Teknologi Informasi tanpa dipungut biaya bagi pelajar, pekerja, maupun masyarakat umum.",
      gambar: gambarUtama,
      alt: "Pelatihan terbuka untuk warga Surabaya",
      tautan: "/informasi/pilih-tempat",
      teksTombol: "Pilih Jadwal Belajar",
    },
    {
      id: "lokasi",
      label: "Dekat dengan Warga",
      eyebrow: "Jangkauan Kota",
      judul: "Tersebar di Berbagai Wilayah",
      deskripsi:
        "Layanan Broadband Learning Center hadir di Surabaya Pusat, Utara, Timur, Selatan, dan Barat agar warga mudah menjangkau ruang belajar digital terdekat.",
      gambar: "https://blc.surabaya.go.id/asset/new2/images/wilayahsby.png",
      alt: "Peta jangkauan lokasi BLC Surabaya",
      tautan: "/lokasi",
      teksTombol: "Lihat Lokasi BLC",
    },
  ];

  const konten =
    daftarTab.find((tab) => tab.id === tabAktif) ?? daftarTab[0];

  return (
    <section
      id="profil-blc"
      className="relative scroll-mt-24 overflow-hidden bg-gradient-to-br from-orange-200 via-orange-1000 to-amber-500 text-white"
    >
      {/* LENGKUNGAN LEMBUT ATAS */}
      <svg
        viewBox="0 0 1440 72"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none block h-10 w-full sm:h-16"
      >
        <path d="M0,0 Q720,72 1440,0 L1440,0 L0,0 Z" fill="#fffaf0" />
      </svg>

      <div className="mx-auto max-w-5xl px-6 py-10 sm:py-14">
        {/* TAB PILIHAN DI TENGAH ATAS */}
        <div
          data-landing-reveal
          role="tablist"
          aria-label="Penjelasan Profil BLC"
          onKeyDown={(event) => {
            const current = daftarTab.findIndex((tab) => tab.id === konten.id);
            const total = daftarTab.length;
            let next: number;
            switch (event.key) {
              case "ArrowLeft": next = (current - 1 + total) % total; break;
              case "ArrowRight": next = (current + 1) % total; break;
              case "Home": next = 0; break;
              case "End": next = total - 1; break;
              default: return;
            }

            event.preventDefault();
            event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]')[next].focus();
            setTabAktif(daftarTab[next].id);
          }}
          className="mb-12 flex flex-wrap items-center justify-center gap-2 sm:gap-5"
        >
          {daftarTab.map((tab) => {
            const aktif = tab.id === konten.id;
            return (
              <button
                key={tab.id}
                id={`profil-tab-${tab.id}`}
                type="button"
                role="tab"
                aria-selected={aktif}
                aria-controls="profil-tabpanel"
                tabIndex={aktif ? 0 : -1}
                onClick={() => setTabAktif(tab.id)}
                data-landing-action
                className={`rounded-full px-4 py-1.5 text-xs transition sm:text-sm ${
                  aktif
                    ? "bg-white font-bold text-orange-600 shadow-md"
                    : "font-medium text-orange-100 hover:text-white"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* KONTEN TENGAH: GAMBAR KOTAK KIRI + TEKS & TOMBOL KANAN */}
        <div
          id="profil-tabpanel"
          role="tabpanel"
          aria-labelledby={`profil-tab-${konten.id}`}
          className="mx-auto grid max-w-4xl items-center gap-8 md:grid-cols-[290px_1fr] md:gap-12"
        >
          {/* Gambar kotak */}
          <div className="mx-auto w-full max-w-[290px]">
            <div className="relative aspect-square overflow-hidden rounded-2xl bg-white p-2 shadow-2xl shadow-orange-950/25">
              <div className="relative h-full w-full overflow-hidden rounded-xl bg-amber-50/50">
                <Image
                  src={konten.gambar}
                  alt={konten.alt}
                  fill
                  unoptimized
                  sizes="(max-width: 768px) 290px, 290px"
                  className={
                    konten.gambar.endsWith(".svg") ||
                    konten.gambar.includes("wilayahsby")
                      ? "object-contain p-4"
                      : "object-cover"
                  }
                />
              </div>
            </div>
          </div>

          {/* Teks & Tombol */}
          <div data-landing-reveal="late" className="text-center md:text-left">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-amber-100">
              {konten.eyebrow}
            </p>

            <h2 className="mt-1.5 text-2xl font-black uppercase tracking-tight text-white sm:text-3xl">
              {konten.judul}
            </h2>

            <p className="mx-auto mt-4 max-w-lg text-xs leading-6 text-orange-50/95 sm:text-sm sm:leading-7 md:mx-0">
              {konten.deskripsi}
            </p>

            <div className="mt-7">
              <Link
                href={konten.tautan}
                data-landing-action
                className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-2.5 text-xs font-extrabold text-orange-600 shadow-lg shadow-orange-950/20 transition hover:bg-amber-50"
              >
                {konten.teksTombol}
                <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* LENGKUNGAN LEMBUT BAWAH */}
      <svg
        viewBox="0 0 1440 72"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none block h-10 w-full sm:h-16"
      >
        <path d="M0,0 Q720,72 1440,0 L1440,72 L0,72 Z" fill="#ffffff" />
      </svg>
    </section>
  );
}
