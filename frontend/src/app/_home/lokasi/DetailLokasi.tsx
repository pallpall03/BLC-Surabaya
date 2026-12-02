"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Building2,
  MapPin,
  Navigation,
  UserRound,
  X,
} from "lucide-react";

import Navbar from "../Navbar";
import Footer from "../Footer";
import {
  ambilLokasi,
  type Lokasi as LokasiType,
} from "../../administrator/lokasi/data";
import {
  ambilTimBlc,
  type TimBlc,
} from "../../administrator/tim_blc/data";
import {
  AksenKartuBlc,
  LokasiBanner,
  linkMapsLokasi,
} from "./LokasiShared";

const DAFTAR_SESI_HEADER = [
  "Sesi 1 (07.30-09.00)",
  "Sesi 2 (09.00-10.30)",
  "Sesi 3 (10.30-12.00)",
  "Sesi 4 (13.00-14.30)",
  "Sesi 5 (14.30-16.00)",
] as const;

const JADWAL_SESI_BAWAAN: { hari: string; sesi: string[] }[] = [
  {
    hari: "Senin",
    sesi: ["", "APLIKASI PERKANTORAN", "", "APLIKASI PERKANTORAN", ""],
  },
  {
    hari: "Selasa",
    sesi: ["", "", "APLIKASI PERKANTORAN", "", "APLIKASI PERKANTORAN"],
  },
  {
    hari: "Rabu",
    sesi: ["", "", "", "DESAIN GRAFIS", ""],
  },
  {
    hari: "Kamis",
    sesi: ["", "DESAIN GRAFIS", "", "", ""],
  },
  {
    hari: "Jumat",
    sesi: ["APLIKASI PERKANTORAN", "", "", "", "APLIKASI PERKANTORAN"],
  },
];

function IkonKomputerKecil() {
  return (
    <svg viewBox="0 0 64 56" className="h-12 w-14 shrink-0" aria-hidden="true">
      <rect x="6" y="40" width="52" height="5" rx="2" fill="#cbd5e1" />
      <rect x="14" y="16" width="28" height="20" rx="2" fill="#334155" />
      <rect x="17" y="19" width="22" height="14" rx="1" fill="#fde68a" />
      <rect x="25" y="36" width="6" height="4" fill="#475569" />
      <circle cx="50" cy="20" r="5" fill="#1e293b" />
      <path d="M44 27 C44 25 56 25 56 27 L55 40 L45 40 Z" fill="#f97316" />
    </svg>
  );
}

function IkonAlamatKecil() {
  return (
    <svg viewBox="0 0 64 56" className="h-12 w-14 shrink-0" aria-hidden="true">
      <ellipse cx="32" cy="48" rx="24" ry="5" fill="#fef3c7" />
      <path
        d="M27 20 C27 12 39 12 39 20 C39 27 33 36 33 36 C33 36 27 27 27 20 Z"
        fill="#f59e0b"
      />
      <circle cx="33" cy="20" r="2.5" fill="#ffffff" />
      <circle cx="20" cy="26" r="4" fill="#1e293b" />
      <path d="M16 31 L24 31 L25 46 L15 46 Z" fill="#334155" />
    </svg>
  );
}

function gambarValid(src?: string | null): src is string {
  if (!src) return false;
  return (
    src.startsWith("http://") ||
    src.startsWith("https://") ||
    src.startsWith("data:") ||
    src.startsWith("/")
  );
}

export default function DetailLokasi({ id }: { id: string }) {
  const [lokasi, setLokasi] = useState<LokasiType | null>(null);
  const [instruktur, setInstruktur] = useState<TimBlc[]>([]);
  const [loading, setLoading] = useState(true);
  const [bukaPeta, setBukaPeta] = useState(false);

  useEffect(() => {
    let batal = false;

    Promise.all([ambilLokasi(), ambilTimBlc()])
      .then(([daftarLokasi, daftarTim]) => {
        if (batal) return;
        const targetId = Number(id);
        const ditemukan = Array.isArray(daftarLokasi)
          ? daftarLokasi.find((item) => item.id === targetId && item.aktif) ??
            null
          : null;
        setLokasi(ditemukan);

        if (ditemukan && Array.isArray(daftarTim)) {
          const timLokasi = daftarTim.filter(
            (person) =>
              !person.is_delete &&
              (person.lokasi_blc_id === ditemukan.id ||
                (person.nama_lokasi &&
                  person.nama_lokasi.toLowerCase() ===
                    ditemukan.nama_blc.toLowerCase()))
          );
          const hanyaInstruktur = timLokasi.filter(
            (person) => person.role.toLowerCase() === "instruktur"
          );
          setInstruktur(hanyaInstruktur.length > 0 ? hanyaInstruktur : timLokasi);
        } else {
          setInstruktur([]);
        }
      })
      .catch((error) => {
        console.error("Gagal memuat detail lokasi:", error);
        if (!batal) {
          setLokasi(null);
          setInstruktur([]);
        }
      })
      .finally(() => {
        if (!batal) setLoading(false);
      });

    return () => {
      batal = true;
    };
  }, [id]);

  const fotoUtama = lokasi?.foto_blc || lokasi?.foto2_blc || null;
  const fotoRuangan = lokasi?.foto2_blc || lokasi?.foto_blc || null;
  const mapsUrl = lokasi ? linkMapsLokasi(lokasi) : null;
  const embedMapsUrl =
    lokasi?.latitude && lokasi?.longitude
      ? `https://maps.google.com/maps?q=${encodeURIComponent(
          `${lokasi.latitude},${lokasi.longitude}`
        )}&z=16&output=embed`
      : lokasi
        ? `https://maps.google.com/maps?q=${encodeURIComponent(
            `${lokasi.nama_blc} ${lokasi.alamat || "Surabaya"}`
          )}&z=15&output=embed`
        : null;

  return (
    <div className="public-landing relative min-h-screen bg-white text-slate-700">
      <Navbar />

      <main className="pt-20">
        <LokasiBanner
          title={lokasi?.nama_blc ?? "Detail Lokasi BLC"}
          breadcrumbs={[
            { label: "Beranda", href: "/" },
            { label: "Lokasi", href: "/lokasi" },
            { label: lokasi?.nama_blc ?? "Detail" },
          ]}
        />

        <div className="mx-auto max-w-5xl px-6 py-10 sm:px-8 sm:py-12">
          {loading ? (
            <div className="rounded border border-amber-200 bg-amber-50/40 py-20 text-center text-sm text-slate-500">
              Memuat detail lokasi BLC...
            </div>
          ) : !lokasi ? (
            <div className="rounded border border-dashed border-slate-300 bg-slate-50 px-6 py-20 text-center">
              <MapPin size={40} className="mx-auto text-slate-300" />
              <h2 className="mt-3 text-lg font-bold text-slate-800">
                Lokasi tidak ditemukan
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Data lokasi yang Anda cari tidak tersedia atau sudah tidak
                aktif.
              </p>
              <Link
                href="/lokasi"
                className="mt-5 inline-flex items-center gap-2 rounded bg-amber-500 px-5 py-2.5 text-xs font-bold text-white transition hover:bg-orange-600"
              >
                Kembali ke Daftar Lokasi
              </Link>
            </div>
          ) : (
            <div className="space-y-8">
              {/* BAGIAN ATAS: FOTO BLC + FOTO DALAM RUANGAN & INSTRUKTUR */}
              <div className="grid items-start gap-6 md:grid-cols-[1.65fr_1fr]">
                {/* Foto Utama (Lokasi BLC) */}
                <div>
                  <div className="relative aspect-[16/10] overflow-hidden border-2 border-amber-500 bg-amber-50 shadow-sm">
                    {fotoUtama ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={fotoUtama}
                        alt={`Lokasi ${lokasi.nama_blc}`}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full flex-col items-center justify-center text-amber-500">
                        <Building2 size={44} />
                        <span className="mt-2 text-xs text-slate-500">
                          Foto lokasi belum tersedia
                        </span>
                      </div>
                    )}
                    <AksenKartuBlc pillBadge />
                  </div>
                  <p className="mt-1.5 text-[11px] text-slate-500">
                    Lokasi BLC
                  </p>
                </div>

                {/* Kolom Kanan: Dalam Ruangan BLC + Instruktur */}
                <div className="space-y-5">
                  <div>
                    <div className="relative aspect-[16/9] overflow-hidden border-2 border-amber-500 bg-amber-50 shadow-sm">
                      {fotoRuangan ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={fotoRuangan}
                          alt={`Dalam Ruangan ${lokasi.nama_blc}`}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full flex-col items-center justify-center text-amber-500">
                          <Building2 size={32} />
                        </div>
                      )}
                      <AksenKartuBlc pillBadge />
                    </div>
                    <p className="mt-1.5 text-[11px] text-slate-500">
                      Dalam Ruangan BLC
                    </p>
                  </div>

                  <div>
                    <h2 className="text-sm font-semibold text-slate-700">
                      Instruktur :
                    </h2>
                    {instruktur.length > 0 ? (
                      <div className="mt-3 flex flex-wrap gap-5">
                        {instruktur.map((orang) => (
                          <div
                            key={orang.id}
                            className="flex flex-col items-center text-center"
                          >
                            <div className="relative">
                              <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-full border-2 border-slate-200 bg-amber-50 text-orange-600 shadow-sm">
                                {gambarValid(orang.avatar) ? (
                                  // eslint-disable-next-line @next/next/no-img-element
                                  <img
                                    src={orang.avatar}
                                    alt={orang.nama_lengkap}
                                    className="h-full w-full object-cover"
                                  />
                                ) : (
                                  <UserRound size={34} />
                                )}
                              </div>
                              <span
                                aria-hidden="true"
                                className="absolute bottom-0 right-0 flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-orange-500 text-[9px] font-black text-white shadow"
                              >
                                blc
                              </span>
                            </div>
                            <p className="mt-2 max-w-[150px] text-xs font-medium text-slate-700">
                              {orang.nama_lengkap}
                            </p>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="mt-2 text-xs text-slate-400">
                        Belum ada instruktur yang ditugaskan.
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* BAGIAN TENGAH: JUMLAH KOMPUTER, ALAMAT, TOMBOL LIHAT PETA */}
              <div className="grid items-center gap-5 border-y border-slate-100 py-5 md:grid-cols-[0.85fr_1.55fr_auto]">
                <div className="flex items-center gap-3">
                  <IkonKomputerKecil />
                  <div>
                    <p className="text-xs text-slate-400">Jumlah Komputer</p>
                    <p className="mt-0.5 text-sm font-bold text-slate-800">
                      {lokasi.jumlah_slot_computer ?? "-"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <IkonAlamatKecil />
                  <div>
                    <p className="text-xs text-slate-400">Alamat</p>
                    <p className="mt-0.5 text-xs font-medium leading-5 text-slate-700 sm:text-sm">
                      {lokasi.alamat || "Kota Surabaya"}
                    </p>
                  </div>
                </div>

                <div className="flex md:justify-end">
                  <button
                    type="button"
                    onClick={() => setBukaPeta(true)}
                    className="inline-flex items-center justify-center gap-2 rounded-sm bg-amber-500 px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-white shadow-sm transition hover:bg-orange-600"
                  >
                    LIHAT PETA
                  </button>
                </div>
              </div>

              {/* BAGIAN BAWAH: JADWAL SESI & TOMBOL LOGIN */}
              <section>
                <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="text-sm font-semibold text-slate-700">
                      Jadwal Sesi :
                    </h2>
                    {lokasi.jadwal_blc && (
                      <p className="mt-0.5 text-xs text-slate-400">
                        Jam operasional: {lokasi.jadwal_blc}
                      </p>
                    )}
                  </div>

                  <Link
                    href="/login"
                    className="inline-flex items-center justify-center rounded-sm bg-amber-500 px-6 py-2 text-xs font-bold uppercase tracking-wider text-white shadow-sm transition hover:bg-orange-600"
                  >
                    LOGIN
                  </Link>
                </div>

                <div className="overflow-x-auto border border-slate-200">
                  <table className="w-full min-w-[720px] border-collapse text-left text-xs">
                    <thead>
                      <tr className="bg-amber-400 text-slate-900">
                        <th className="px-3 py-2.5 font-bold">Hari</th>
                        {DAFTAR_SESI_HEADER.map((sesi) => (
                          <th key={sesi} className="px-3 py-2.5 text-center font-bold">
                            {sesi}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 bg-white">
                      {JADWAL_SESI_BAWAAN.map((baris) => (
                        <tr key={baris.hari} className="hover:bg-amber-50/40">
                          <td className="px-3 py-3 font-medium text-slate-700">
                            {baris.hari}
                          </td>
                          {baris.sesi.map((materi, idx) => (
                            <td
                              key={`${baris.hari}-${idx}`}
                              className="px-3 py-3 text-center text-[11px] font-medium uppercase tracking-wide text-slate-700"
                            >
                              {materi || ""}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </div>
          )}
        </div>
      </main>

      {/* MODAL PETA LOKASI (KLIK LIHAT PETA) */}
      {bukaPeta && lokasi && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Peta ${lokasi.nama_blc}`}
          onClick={() => setBukaPeta(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl overflow-hidden rounded-lg border-2 border-amber-500 bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
              <div>
                <h3 className="text-sm font-bold text-slate-800">
                  Peta {lokasi.nama_blc}
                </h3>
                <p className="text-xs text-slate-500">
                  {lokasi.alamat || "Kota Surabaya"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setBukaPeta(false)}
                aria-label="Tutup peta"
                className="flex h-8 w-8 items-center justify-center rounded-full text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
              >
                <X size={17} />
              </button>
            </div>

            {embedMapsUrl && (
              <iframe
                title={`Peta ${lokasi.nama_blc}`}
                src={embedMapsUrl}
                className="h-80 w-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            )}

            <div className="flex flex-wrap items-center justify-end gap-2 bg-slate-50 px-5 py-3">
              <button
                type="button"
                onClick={() => setBukaPeta(false)}
                className="rounded border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100"
              >
                Tutup
              </button>
              {mapsUrl && (
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded bg-amber-500 px-4 py-2 text-xs font-bold text-white hover:bg-orange-600"
                >
                  <Navigation size={14} />
                  Buka di Google Maps
                </a>
              )}
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
