"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  MapPin,
  Monitor,
  Search,
} from "lucide-react";
import Navbar from "@/app/_home/Navbar";
import Footer from "@/app/_home/Footer";
import {
  ambilLokasi,
  type Lokasi as LokasiType,
} from "@/app/administrator/lokasi/data";

const filterWilayah = ["Semua", "Pusat", "Utara", "Timur", "Selatan", "Barat"];

export default function HalamanLokasi() {
  const [daftar, setDaftar] = useState<LokasiType[]>([]);
  const [loading, setLoading] = useState(true);
  const [wilayah, setWilayah] = useState("Semua");
  const [cari, setCari] = useState("");

  useEffect(() => {
    ambilLokasi()
      .then((data) => {
        setDaftar(Array.isArray(data) ? data.filter((item) => item.aktif) : []);
      })
      .catch(() => setDaftar([]))
      .finally(() => setLoading(false));
  }, []);

  const tersaring = daftar.filter((item) => {
    const cocokWilayah =
      wilayah === "Semua" ||
      (item.wilayah_surabaya || "").toLowerCase().includes(wilayah.toLowerCase());
    const q = cari.trim().toLowerCase();
    const cocokCari =
      !q ||
      item.nama_blc.toLowerCase().includes(q) ||
      (item.alamat || "").toLowerCase().includes(q) ||
      (item.wilayah_surabaya || "").toLowerCase().includes(q);
    return cocokWilayah && cocokCari;
  });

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
          className="orb-drift pointer-events-none absolute -right-24 top-10 z-0 h-96 w-96 rounded-full bg-amber-200/40 blur-3xl"
          style={{ animationDelay: "3s" }}
        />

        {/* Hero */}
        <section className="relative z-10 mx-auto max-w-6xl px-4 pb-8 pt-6 sm:px-6">
          <Link
            href="/"
            className="info-fade inline-flex items-center gap-2 rounded-full border border-orange-100 bg-white/85 px-4 py-2 text-xs font-semibold text-slate-600 shadow-sm backdrop-blur transition hover:border-orange-300 hover:text-orange-600"
          >
            <ArrowLeft size={15} />
            Kembali ke Beranda
          </Link>

          <div className="mt-6 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div>
              <span className="info-rise info-d1 inline-flex items-center gap-2 rounded-full bg-orange-100 px-3.5 py-1.5 text-xs font-bold uppercase tracking-widest text-orange-600">
                <MapPin size={15} />
                Jaringan BLC Surabaya
              </span>
              <h1 className="info-rise info-d2 mt-4 text-4xl font-black tracking-tight text-slate-900 sm:text-5xl">
                Lokasi <span className="text-orange-500">BLC</span>
              </h1>
              <p className="info-rise info-d3 mt-3 max-w-2xl text-base leading-7 text-slate-600">
                Lokasi BLC kami mencakup berbagai wilayah di Kota Surabaya. Pilih
                lokasi terdekat untuk melihat foto ruangan, instruktur, dan jadwal
                sesi belajar.
              </p>
            </div>

            <div className="info-scale info-d2 relative w-full md:w-80">
              <Search
                size={16}
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-orange-500"
              />
              <input
                type="text"
                value={cari}
                onChange={(e) => setCari(e.target.value)}
                placeholder="Cari nama BLC atau alamat..."
                className="w-full rounded-full border border-orange-200 bg-white/95 py-3 pl-11 pr-4 text-sm text-slate-700 shadow-md shadow-orange-100/60 outline-none transition focus:border-orange-400 focus:ring-4 focus:ring-orange-100"
              />
            </div>
          </div>

          {/* Filter Wilayah */}
          <div className="info-rise info-d3 mt-8 flex flex-wrap items-center gap-2">
            {filterWilayah.map((w) => {
              const aktif = wilayah === w;
              return (
                <button
                  key={w}
                  type="button"
                  onClick={() => setWilayah(w)}
                  className={`rounded-full px-4 py-2 text-xs font-bold transition-all ${
                    aktif
                      ? "bg-gradient-to-r from-[#f7931e] to-[#ffa83d] text-white shadow-md shadow-orange-200"
                      : "border border-orange-100 bg-white text-slate-600 hover:border-orange-300 hover:text-orange-600"
                  }`}
                >
                  {w}
                </button>
              );
            })}
          </div>
        </section>

        {/* Grid Lokasi */}
        <section className="relative z-10 mx-auto max-w-6xl px-4 pb-20 sm:px-6">
          {loading ? (
            <p className="py-16 text-center text-sm text-slate-400">
              Memuat daftar lokasi...
            </p>
          ) : tersaring.length === 0 ? (
            <div className="rounded-3xl border border-orange-100 bg-white p-12 text-center shadow-sm">
              <p className="text-sm text-slate-500">
                Belum ada lokasi yang sesuai dengan pencarian.
              </p>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {tersaring.map((item, idx) => (
                <Link
                  key={item.id}
                  href={`/lokasi/detail/${item.id}`}
                  className="info-rise lift group relative flex flex-col overflow-hidden rounded-3xl border border-orange-100 bg-white shadow-md shadow-orange-100/40"
                  style={{ animationDelay: `${0.05 * idx}s` }}
                >
                  <div className="relative h-48 w-full overflow-hidden bg-gradient-to-br from-orange-50 via-amber-50 to-orange-100">
                    {item.foto_blc ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={item.foto_blc}
                        alt={item.nama_blc}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full flex-col items-center justify-center gap-2 text-orange-400">
                        <Building2 size={36} />
                        <span className="text-xs font-bold uppercase tracking-widest text-orange-500">
                          {item.wilayah_surabaya || "Surabaya"}
                        </span>
                      </div>
                    )}

                    {/* Hover Overlay ala Gambar 2 */}
                    <div className="absolute inset-0 flex items-center justify-center bg-slate-900/45 opacity-0 backdrop-blur-[2px] transition-opacity duration-300 group-hover:opacity-100">
                      <span className="inline-flex translate-y-2 items-center gap-2 rounded-full bg-gradient-to-r from-[#f7931e] to-[#ffa83d] px-5 py-2 text-xs font-bold text-white shadow-lg transition-transform duration-300 group-hover:translate-y-0">
                        More Details <ArrowRight size={14} />
                      </span>
                    </div>

                    {item.wilayah_surabaya && (
                      <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-[11px] font-bold text-orange-600 shadow-sm backdrop-blur">
                        {item.wilayah_surabaya}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-1 flex-col p-5">
                    <h2 className="text-lg font-extrabold text-slate-900 transition-colors group-hover:text-orange-600">
                      {item.nama_blc}
                    </h2>
                    <p className="mt-1.5 line-clamp-2 flex-1 text-xs leading-5 text-slate-500">
                      {item.alamat || "Kota Surabaya"}
                    </p>

                    <div className="mt-4 flex items-center justify-between border-t border-orange-50 pt-3 text-xs">
                      <span className="inline-flex items-center gap-1.5 font-semibold text-slate-600">
                        <Monitor size={14} className="text-orange-500" />
                        {item.jumlah_slot_computer ?? 20} Komputer
                      </span>
                      <span className="inline-flex items-center gap-1 font-bold text-orange-500">
                        Detail <ArrowRight size={13} />
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}
