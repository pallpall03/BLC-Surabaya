"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  Building2,
  CalendarClock,
  ExternalLink,
  LogIn,
  MapPin,
  Monitor,
  UserCheck,
} from "lucide-react";
import Navbar from "@/app/_home/Navbar";
import Footer from "@/app/_home/Footer";
import {
  ambilLokasi,
  buatLinkGoogleMaps,
  type Lokasi,
} from "@/app/administrator/lokasi/data";
import { ambilTimBlc, type TimBlc } from "@/app/administrator/tim_blc/data";

const jadwalDefault = [
  {
    hari: "Senin",
    sesi: [
      "APLIKASI PERKANTORAN",
      "APLIKASI PERKANTORAN",
      "INTERNET SEHAT",
      "APLIKASI PERKANTORAN",
      "DESAIN GRAFIS",
    ],
  },
  {
    hari: "Selasa",
    sesi: [
      "PENGENALAN KOMPUTER",
      "APLIKASI PERKANTORAN",
      "APLIKASI PERKANTORAN",
      "DESAIN GRAFIS",
      "APLIKASI PERKANTORAN",
    ],
  },
  {
    hari: "Rabu",
    sesi: [
      "APLIKASI PERKANTORAN",
      "DESAIN GRAFIS",
      "APLIKASI PERKANTORAN",
      "DESAIN GRAFIS",
      "INTERNET SEHAT",
    ],
  },
  {
    hari: "Kamis",
    sesi: [
      "DESAIN GRAFIS",
      "DESAIN GRAFIS",
      "APLIKASI PERKANTORAN",
      "PENGENALAN KOMPUTER",
      "APLIKASI PERKANTORAN",
    ],
  },
  {
    hari: "Jumat",
    sesi: [
      "APLIKASI PERKANTORAN",
      "INTERNET SEHAT",
      "APLIKASI PERKANTORAN",
      "DESAIN GRAFIS",
      "APLIKASI PERKANTORAN",
    ],
  },
];

const headerSesi = [
  { nama: "Sesi 1", jam: "07.30-09.00" },
  { nama: "Sesi 2", jam: "09.00-10.30" },
  { nama: "Sesi 3", jam: "10.30-12.00" },
  { nama: "Sesi 4", jam: "13.00-14.30" },
  { nama: "Sesi 5", jam: "14.30-16.00" },
];

export default function DetailLokasiPage() {
  const params = useParams();
  const idParam = Number(params?.id);

  const [lokasi, setLokasi] = useState<Lokasi | null>(null);
  const [instruktur, setInstruktur] = useState<TimBlc | null>(null);
  const [memuat, setMemuat] = useState(true);

  useEffect(() => {
    let aktif = true;
    void Promise.all([ambilLokasi(), ambilTimBlc()])
      .then(([daftarLokasi, daftarTim]) => {
        if (!aktif) return;
        const ketemu = daftarLokasi.find((l) => l.id === idParam) || null;
        setLokasi(ketemu);
        const timAktif = Array.isArray(daftarTim)
          ? daftarTim.filter((t) => !t.is_delete)
          : [];
        const inst =
          timAktif.find((t) =>
            (t.role || "").toLowerCase().includes("instruktur")
          ) ||
          timAktif[0] ||
          null;
        setInstruktur(inst);
        setMemuat(false);
      })
      .catch(() => {
        if (aktif) setMemuat(false);
      });
    return () => {
      aktif = false;
    };
  }, [idParam]);

  const linkMaps = lokasi
    ? buatLinkGoogleMaps(lokasi.latitude, lokasi.longitude) ||
      `https://www.google.com/maps/search/${encodeURIComponent(
        (lokasi.nama_blc || "") + " Surabaya"
      )}`
    : "#";

  return (
    <div className="flex min-h-screen flex-col overflow-hidden bg-[#fffaf4] text-slate-800">
      <Navbar />

      <main className="relative isolate flex-1 pt-24">
        <div
          aria-hidden="true"
          className="orb-drift pointer-events-none absolute -left-32 top-20 z-0 h-80 w-80 rounded-full bg-orange-200/45 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="orb-drift pointer-events-none absolute -right-24 top-12 z-0 h-96 w-96 rounded-full bg-amber-200/40 blur-3xl"
          style={{ animationDelay: "3s" }}
        />

        <div className="relative z-10 mx-auto max-w-6xl px-4 pb-20 pt-6 sm:px-6">
          {/* Breadcrumb */}
          <div className="info-fade flex flex-wrap items-center gap-2 text-xs font-semibold text-slate-500">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-orange-100 bg-white px-3.5 py-1.5 shadow-sm transition hover:border-orange-300 hover:text-orange-600"
            >
              <ArrowLeft size={14} /> Beranda
            </Link>
            <span>/</span>
            <Link href="/lokasi" className="hover:text-orange-600">
              Lokasi
            </Link>
            {lokasi && (
              <>
                <span>/</span>
                <span className="font-bold text-orange-600">
                  {lokasi.nama_blc}
                </span>
              </>
            )}
          </div>

          {memuat ? (
            <div className="mt-8 rounded-[2rem] border border-orange-100 bg-white p-12 text-center shadow-lg">
              <p className="text-sm text-slate-400">Memuat detail lokasi...</p>
            </div>
          ) : !lokasi ? (
            <div className="mt-8 rounded-[2rem] border border-orange-100 bg-white p-12 text-center shadow-lg">
              <h1 className="text-2xl font-extrabold text-slate-900">
                Lokasi BLC tidak ditemukan
              </h1>
              <p className="mt-2 text-sm text-slate-500">
                Data lokasi yang Anda cari tidak tersedia.
              </p>
              <Link
                href="/lokasi"
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-orange-500 px-6 py-2.5 text-sm font-bold text-white shadow-md hover:bg-orange-600"
              >
                <ArrowLeft size={15} /> Kembali ke Daftar Lokasi
              </Link>
            </div>
          ) : (
            <div className="mt-6 space-y-8">
              {/* Header Banner */}
              <div className="info-rise info-d1 relative overflow-hidden rounded-[2rem] bg-gradient-to-r from-[#f7931e] via-[#ff9d2e] to-[#ffb357] p-6 text-white shadow-xl shadow-orange-200/50 sm:p-10">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-12 -top-12 h-52 w-52 rounded-full bg-white/15 blur-2xl"
                />
                <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3.5 py-1 text-xs font-bold uppercase tracking-wider backdrop-blur-sm">
                      <MapPin size={13} />
                      {lokasi.wilayah_surabaya || "Surabaya"}
                    </span>
                    <h1 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">
                      {lokasi.nama_blc}
                    </h1>
                    <p className="mt-1.5 text-sm text-orange-50">
                      {lokasi.alamat || "Kota Surabaya"}
                    </p>
                  </div>

                  <a
                    href={linkMaps}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex w-fit items-center gap-2 rounded-full bg-white px-5 py-3 text-xs font-extrabold text-orange-600 shadow-lg transition hover:-translate-y-0.5 hover:bg-orange-50"
                  >
                    LIHAT PETA <ExternalLink size={14} />
                  </a>
                </div>
              </div>

              {/* Grid Foto Ruangan & Instruktur */}
              <div className="grid gap-6 lg:grid-cols-[1.4fr_0.9fr]">
                {/* Foto Depan BLC */}
                <div className="info-rise info-d2 lift overflow-hidden rounded-[2rem] border border-orange-100 bg-white p-3 shadow-lg shadow-orange-100/50">
                  <div className="relative h-72 overflow-hidden rounded-[1.5rem] bg-gradient-to-br from-orange-50 to-amber-100 sm:h-80">
                    {lokasi.foto_blc ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={lokasi.foto_blc}
                        alt={`Tampak depan ${lokasi.nama_blc}`}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full flex-col items-center justify-center gap-2 text-orange-400">
                        <Building2 size={44} />
                        <span className="text-sm font-bold text-orange-600">
                          Tampak Depan {lokasi.nama_blc}
                        </span>
                      </div>
                    )}
                    <span className="absolute bottom-3 left-3 rounded-full bg-slate-900/75 px-3.5 py-1 text-xs font-semibold text-white backdrop-blur">
                      Depan BLC
                    </span>
                  </div>
                </div>

                {/* Kanan: Foto Dalam Ruangan + Instruktur */}
                <div className="info-rise info-d3 flex flex-col gap-6">
                  <div className="lift overflow-hidden rounded-[2rem] border border-orange-100 bg-white p-3 shadow-lg shadow-orange-100/50">
                    <div className="relative h-44 overflow-hidden rounded-[1.4rem] bg-gradient-to-br from-amber-50 to-orange-100">
                      {lokasi.foto2_blc ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={lokasi.foto2_blc}
                          alt={`Dalam ruangan ${lokasi.nama_blc}`}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full flex-col items-center justify-center gap-2 text-orange-400">
                          <Monitor size={36} />
                          <span className="text-xs font-bold text-orange-600">
                            Dalam Ruangan BLC
                          </span>
                        </div>
                      )}
                      <span className="absolute bottom-2.5 left-2.5 rounded-full bg-slate-900/75 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur">
                        Dalam Ruangan BLC
                      </span>
                    </div>
                  </div>

                  {/* Instruktur Card */}
                  <div className="lift flex items-center gap-4 rounded-[1.75rem] border border-orange-100 bg-white p-5 shadow-lg shadow-orange-100/40">
                    {instruktur?.avatar?.startsWith("data:") ||
                    instruktur?.avatar?.startsWith("http") ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={instruktur.avatar}
                        alt={instruktur.nama_lengkap}
                        className="h-16 w-16 shrink-0 rounded-full border-2 border-orange-300 object-cover"
                      />
                    ) : (
                      <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-orange-500 to-amber-500 text-xl font-black text-white shadow-md">
                        {(instruktur?.nama_lengkap || "I").charAt(0).toUpperCase()}
                      </span>
                    )}
                    <div>
                      <p className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-orange-500">
                        <UserCheck size={13} /> Instruktur
                      </p>
                      <h2 className="mt-0.5 text-base font-extrabold text-slate-900">
                        {instruktur?.nama_lengkap || "Instruktur BLC Surabaya"}
                      </h2>
                      <p className="text-xs capitalize text-slate-500">
                        {instruktur?.role || "Pendamping Pelatihan"}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Info Ringkas: Jumlah Komputer & Alamat */}
              <div className="info-rise info-d4 grid gap-5 sm:grid-cols-2">
                <div className="lift flex items-center gap-4 rounded-[1.75rem] border border-orange-100 bg-white p-6 shadow-md shadow-orange-100/40">
                  <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-orange-100 text-orange-600">
                    <Monitor size={28} />
                  </span>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      Jumlah Komputer
                    </p>
                    <p className="mt-1 text-3xl font-black text-slate-900">
                      {lokasi.jumlah_slot_computer ?? 20}{" "}
                      <span className="text-sm font-semibold text-slate-500">
                        Unit
                      </span>
                    </p>
                  </div>
                </div>

                <div className="lift flex items-center justify-between gap-4 rounded-[1.75rem] border border-orange-100 bg-white p-6 shadow-md shadow-orange-100/40">
                  <div className="flex items-start gap-4">
                    <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-orange-100 text-orange-600">
                      <MapPin size={28} />
                    </span>
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                        Alamat Lokasi
                      </p>
                      <p className="mt-1 text-sm font-semibold leading-6 text-slate-700">
                        {lokasi.alamat || "Kota Surabaya"}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Tabel Jadwal Sesi */}
              <div className="info-rise info-d5 overflow-hidden rounded-[2rem] border border-orange-100 bg-white p-6 shadow-xl shadow-orange-200/35 sm:p-8">
                <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3">
                    <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-orange-100 text-orange-600">
                      <CalendarClock size={22} />
                    </span>
                    <div>
                      <h2 className="text-xl font-extrabold text-slate-900">
                        Jadwal Sesi Pelatihan
                      </h2>
                      <p className="text-xs text-slate-500">
                        {lokasi.jadwal_blc || "Senin – Jumat, 07.30 – 16.00 WIB"}
                      </p>
                    </div>
                  </div>

                  <Link
                    href="/login"
                    className="inline-flex w-fit items-center gap-2 rounded-full bg-gradient-to-r from-[#f7931e] to-[#ffa83d] px-6 py-2.5 text-xs font-bold text-white shadow-md shadow-orange-200 transition hover:-translate-y-0.5"
                  >
                    <LogIn size={15} /> LOGIN / DAFTAR SESI
                  </Link>
                </div>

                <div className="overflow-x-auto rounded-2xl border border-orange-100">
                  <table className="w-full min-w-[700px] border-collapse text-left text-xs">
                    <thead>
                      <tr className="bg-gradient-to-r from-[#f7931e] to-[#ffa83d] text-white">
                        <th className="px-4 py-3.5 font-bold">Hari</th>
                        {headerSesi.map((s) => (
                          <th key={s.nama} className="px-4 py-3.5 font-bold">
                            <span className="block">{s.nama}</span>
                            <span className="text-[10px] font-medium text-orange-100">
                              ({s.jam})
                            </span>
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-orange-50">
                      {jadwalDefault.map((baris) => (
                        <tr
                          key={baris.hari}
                          className="transition-colors hover:bg-orange-50/50"
                        >
                          <td className="px-4 py-3.5 font-bold text-slate-800">
                            {baris.hari}
                          </td>
                          {baris.sesi.map((materi, i) => (
                            <td key={i} className="px-4 py-3.5">
                              <span className="inline-block rounded-lg bg-orange-50 px-2.5 py-1 text-[11px] font-semibold text-orange-700">
                                {materi}
                              </span>
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
