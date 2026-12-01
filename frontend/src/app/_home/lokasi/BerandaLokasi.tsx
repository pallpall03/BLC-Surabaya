"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, MapPin, Monitor, Navigation } from "lucide-react";
import {
  ambilLokasi,
  type Lokasi as LokasiType,
} from "../../administrator/lokasi/data";

export default function BerandaLokasi() {
  const [daftar, setDaftar] = useState<LokasiType[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let batal = false;

    ambilLokasi()
      .then((data) => {
        if (batal) return;
        const list = Array.isArray(data) ? data.filter((item) => item.aktif) : [];
        setDaftar(list);
      })
      .catch((err) => {
        console.error("Gagal memuat lokasi di halaman utama:", err);
        if (!batal) setDaftar([]);
      })
      .finally(() => {
        if (!batal) setLoading(false);
      });

    return () => {
      batal = true;
    };
  }, []);

  const daftarLokasi = Array.isArray(daftar) ? daftar : [];

  return (
    <section id="lokasi" className="relative scroll-mt-20 overflow-hidden px-4 py-20 sm:px-6">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-20 top-16 h-64 w-64 rounded-full bg-yellow-300/20 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-10 left-8 h-36 w-36 bg-[radial-gradient(#f59e0b_1.5px,transparent_1.5px)] bg-[size:16px_16px] opacity-25"
      />

      <div className="relative mx-auto max-w-6xl">
        <div className="mb-12 text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/70 bg-amber-100/80 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.2em] text-amber-800 backdrop-blur">
            <Navigation size={13} className="text-orange-500" />
            Lokasi BLC
          </span>
          <h2 className="mt-3 text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">
            Temukan BLC <span className="text-orange-500">Terdekatmu</span>
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-slate-600 sm:text-base">
            Pilih lokasi Broadband Learning Center di Surabaya untuk melihat foto ruangan, instruktur, dan jadwal sesi.
          </p>
          <span className="mx-auto mt-5 block h-1.5 w-16 rounded-full bg-gradient-to-r from-amber-400 to-orange-500" />
        </div>

        {loading ? (
          <p className="text-center text-sm text-slate-400">Memuat data lokasi...</p>
        ) : (
          <>
            {daftarLokasi.length === 0 ? (
              <div className="glass-amber rounded-3xl p-10 text-center text-sm text-amber-900/70">
                Belum ada lokasi yang tersedia.
              </div>
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {daftarLokasi.map((l) => (
                  <Link
                    key={l.id}
                    href={`/lokasi/detail/${l.id}`}
                    className="glass-amber group relative flex flex-col justify-between overflow-hidden rounded-3xl p-5"
                  >
                    <div className="flex items-start gap-4">
                      <span className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 text-white shadow-md shadow-amber-300/50">
                        <MapPin size={22} />
                      </span>
                      <div className="min-w-0 flex-1">
                        {l.wilayah_surabaya && (
                          <span className="inline-block rounded-full bg-amber-200/75 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-900">
                            {l.wilayah_surabaya}
                          </span>
                        )}
                        <h3 className="mt-1 truncate text-base font-extrabold text-slate-900 group-hover:text-orange-600">
                          {l.nama_blc}
                        </h3>
                        <p className="mt-1 line-clamp-2 text-xs leading-5 text-slate-600">
                          {l.alamat || "Kota Surabaya"}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 flex items-center justify-between border-t border-amber-200/60 pt-3 text-xs">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-amber-900/80">
                        <Monitor size={14} className="text-orange-500" />
                        {l.jumlah_slot_computer ?? 20} Komputer
                      </span>
                      <span className="inline-flex items-center gap-1 font-extrabold text-orange-600">
                        Detail &amp; Jadwal
                        <ArrowRight
                          size={14}
                          className="group-hover:text-orange-600"
                        />
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}

            <div className="glass-amber-strong mt-10 overflow-hidden rounded-[2rem] p-6 sm:p-8">
              <div className="grid items-center gap-8 lg:grid-cols-[1.2fr_0.8fr]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="https://blc.surabaya.go.id/asset/new2/images/wilayahsby.png"
                  alt="Peta lokasi BLC Surabaya"
                  className="mx-auto w-full max-w-xl drop-shadow-md"
                />
                <div className="text-center lg:text-left">
                  <span className="inline-block rounded-full bg-amber-200/80 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-amber-900">
                    Jangkauan Surabaya
                  </span>
                  <h3 className="mt-3 text-2xl font-black text-slate-900">
                    Tersebar di Seluruh Wilayah Surabaya
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    Mulai dari Surabaya Pusat, Utara, Timur, Selatan, hingga Barat — temukan titik BLC yang paling dekat dengan aktivitasmu.
                  </p>
                  <Link
                    href="/lokasi"
                    className="mt-6 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#f7931e] to-[#fbbf24] px-7 py-3 text-sm font-extrabold text-white shadow-lg shadow-amber-300/50"
                  >
                    LIHAT SEMUA LOKASI <ArrowRight size={16} />
                  </Link>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
