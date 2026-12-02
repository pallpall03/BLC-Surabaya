"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Building2,
  Clock,
  Eye,
  LayoutGrid,
  List,
  Map as MapIcon,
  MapPin,
  Monitor,
  MoreHorizontal,
  Navigation,
  Search,
  X,
} from "lucide-react";

import {
  ambilLokasi,
  type Lokasi as LokasiType,
} from "../../administrator/lokasi/data";
import { AksenKartuBlc, linkMapsLokasi } from "./LokasiShared";

type ModeTampilan = "grid" | "list" | "map";

const DAFTAR_WILAYAH = [
  { label: "Semua", value: "Semua" },
  { label: "Pusat", value: "Surabaya Pusat" },
  { label: "Utara", value: "Surabaya Utara" },
  { label: "Timur", value: "Surabaya Timur" },
  { label: "Selatan", value: "Surabaya Selatan" },
  { label: "Barat", value: "Surabaya Barat" },
] as const;

function IlustrasiJelajahLokasi() {
  return (
    <svg
      viewBox="0 0 180 110"
      className="h-24 w-40 shrink-0"
      aria-hidden="true"
    >
      <path
        d="M28 74 C44 40, 88 26, 134 22"
        fill="none"
        stroke="#cbd5e1"
        strokeDasharray="4 4"
        strokeWidth="2"
      />
      <path d="M126 20 L152 14 L142 28 L138 23 L126 20 Z" fill="#334155" />
      <ellipse cx="90" cy="96" rx="74" ry="8" fill="#fef3c7" />
      <path d="M18 96 Q58 70 96 96 Z" fill="#fde68a" opacity="0.7" />
      <path d="M74 96 Q116 66 158 96 Z" fill="#fed7aa" opacity="0.75" />
      <circle cx="88" cy="56" r="5" fill="#1e293b" />
      <path
        d="M84 62 L92 62 L94 78 L90 95 L87 95 L87 80 L85 95 L82 95 L84 78 Z"
        fill="#1e293b"
      />
      <path
        d="M36 74 C36 69 44 69 44 74 C44 79 40 85 40 85 C40 85 36 79 36 74 Z"
        fill="#f97316"
      />
      <circle cx="40" cy="74" r="1.8" fill="#ffffff" />
    </svg>
  );
}

function cocokWilayahLokasi(lokasi: LokasiType, wilayahAktif: string): boolean {
  if (wilayahAktif === "Semua") return true;
  const wilayah = (lokasi.wilayah_surabaya || "").trim().toLowerCase();
  const target = wilayahAktif.toLowerCase();
  const kataSingkat = target.replace("surabaya ", "");
  return wilayah === target || wilayah === kataSingkat;
}

export default function DaftarLokasi() {
  const [daftar, setDaftar] = useState<LokasiType[]>([]);
  const [loading, setLoading] = useState(true);
  const [pencarian, setPencarian] = useState("");
  const [wilayahAktif, setWilayahAktif] = useState("Semua");
  const [tampilan, setTampilan] = useState<ModeTampilan>("grid");
  const [previewLokasi, setPreviewLokasi] = useState<LokasiType | null>(null);

  useEffect(() => {
    let batal = false;

    ambilLokasi()
      .then((data) => {
        if (batal) return;
        setDaftar(Array.isArray(data) ? data.filter((lokasi) => lokasi.aktif) : []);
      })
      .catch((error) => {
        console.error("Gagal memuat lokasi BLC:", error);
        if (!batal) setDaftar([]);
      })
      .finally(() => {
        if (!batal) setLoading(false);
      });

    return () => {
      batal = true;
    };
  }, []);

  const hasilFilter = useMemo(() => {
    const kata = pencarian.toLowerCase().trim();

    return daftar.filter((lokasi) => {
      const cocokPencarian =
        !kata ||
        [lokasi.nama_blc, lokasi.alamat, lokasi.wilayah_surabaya]
          .filter(Boolean)
          .join(" ")
          .toLowerCase()
          .includes(kata);

      return cocokPencarian && cocokWilayahLokasi(lokasi, wilayahAktif);
    });
  }, [daftar, pencarian, wilayahAktif]);

  const tombolTampilan: {
    mode: ModeTampilan;
    label: string;
    ikon: typeof LayoutGrid;
  }[] = [
    { mode: "grid", label: "Tampilan galeri", ikon: LayoutGrid },
    { mode: "list", label: "Tampilan daftar", ikon: List },
    { mode: "map", label: "Tampilan peta wilayah", ikon: MapIcon },
  ];

  const fotoPreview =
    previewLokasi?.foto_blc || previewLokasi?.foto2_blc || null;

  return (
    <section className="mx-auto max-w-5xl">
      {/* PENGANTAR, PENCARIAN, DAN PILIHAN TAMPILAN */}
      <div className="mb-10 grid items-center gap-8 md:grid-cols-[1.15fr_0.85fr]">
        <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
          <IlustrasiJelajahLokasi />
          <p className="max-w-sm text-sm leading-6 text-slate-600">
            Letak BLC sudah mencakup berbagai wilayah di Kota Surabaya. Telusuri
            BLC mana yang ingin kamu kunjungi.
          </p>
        </div>

        <div className="space-y-3">
          <div>
            <label
              htmlFor="cari-lokasi"
              className="mb-1.5 block text-xs font-semibold text-slate-700"
            >
              Pencarian:
            </label>
            <div className="flex">
              <input
                id="cari-lokasi"
                type="text"
                value={pencarian}
                onChange={(e) => setPencarian(e.target.value)}
                placeholder="Kecamatan/kelurahan anda"
                className="min-w-0 flex-1 border border-slate-300 bg-white px-3 py-2 text-xs text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-amber-500"
              />
              <button
                type="button"
                aria-label="Cari lokasi"
                className="flex w-9 items-center justify-center border border-l-0 border-slate-300 bg-slate-100 text-slate-600 transition hover:bg-amber-50 hover:text-orange-600"
              >
                <Search size={14} />
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-600">
              Tampilan:
            </span>
            <div className="inline-flex items-center gap-1">
              {tombolTampilan.map((item) => {
                const Ikon = item.ikon;
                const aktif = tampilan === item.mode;
                return (
                  <button
                    key={item.mode}
                    type="button"
                    onClick={() => setTampilan(item.mode)}
                    title={item.label}
                    aria-label={item.label}
                    aria-pressed={aktif}
                    className={`flex h-7 w-8 items-center justify-center border text-xs transition ${
                      aktif
                        ? "border-slate-700 bg-slate-800 text-white"
                        : "border-slate-300 bg-white text-slate-500 hover:border-amber-400 hover:text-orange-600"
                    }`}
                  >
                    <Ikon size={14} />
                  </button>
                );
              })}
            </div>
            {!loading && (
              <span className="ml-2 text-xs text-slate-400">
                {hasilFilter.length} lokasi
              </span>
            )}
          </div>
        </div>
      </div>

      {/* FILTER WILAYAH (TAB HORIZONTAL) */}
      <div
        role="tablist"
        aria-label="Filter wilayah Surabaya"
        className="mb-8 flex flex-wrap items-center justify-center gap-x-7 gap-y-3 border-b border-slate-100 pb-3"
      >
        {DAFTAR_WILAYAH.map((wilayah) => {
          const aktif = wilayahAktif === wilayah.value;
          return (
            <button
              key={wilayah.value}
              type="button"
              role="tab"
              aria-selected={aktif}
              onClick={() => setWilayahAktif(wilayah.value)}
              className={`border-b-2 pb-1.5 text-sm transition ${
                aktif
                  ? "border-emerald-500 font-semibold text-emerald-600"
                  : "border-transparent text-slate-500 hover:border-orange-400 hover:text-orange-600"
              }`}
            >
              {wilayah.label}
            </button>
          );
        })}
      </div>

      {/* KONTEN LOKASI */}
      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="aspect-[16/10] animate-pulse border-2 border-amber-200 bg-amber-50/70"
            />
          ))}
        </div>
      ) : hasilFilter.length === 0 ? (
        <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50/70 px-6 py-16 text-center">
          <MapPin size={36} className="mx-auto text-slate-300" />
          <p className="mt-3 text-sm font-semibold text-slate-700">
            Lokasi tidak ditemukan
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Silakan coba kata kunci kecamatan/kelurahan atau wilayah lainnya.
          </p>
          <button
            type="button"
            onClick={() => {
              setPencarian("");
              setWilayahAktif("Semua");
            }}
            className="mt-4 text-xs font-bold text-orange-600 hover:underline"
          >
            Tampilkan semua lokasi
          </button>
        </div>
      ) : tampilan === "grid" ? (
        /* MODE 1: GALERI FOTO 3 KOLOM */
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {hasilFilter.map((lokasi) => {
            const foto = lokasi.foto_blc || lokasi.foto2_blc;

            return (
              <article
                key={lokasi.id}
                className="group relative aspect-[16/10] overflow-hidden border-2 border-amber-500 bg-slate-900 shadow-sm transition hover:border-orange-600 hover:shadow-md"
              >
                {foto ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={foto}
                    alt={lokasi.nama_blc}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-amber-50 via-orange-50 to-amber-100 text-amber-500">
                    <Building2 size={34} />
                  </div>
                )}

                <AksenKartuBlc />

                {/* Overlay informasi & aksi: tombol Mata (pratinjau foto) + More (halaman detail) */}
                <div
                  className={`absolute inset-0 z-20 flex flex-col items-center justify-center bg-slate-900/65 px-4 text-center text-white transition duration-300 ${
                    foto
                      ? "opacity-0 group-focus-within:opacity-100 group-hover:opacity-100"
                      : "bg-slate-900/55 opacity-100"
                  }`}
                >
                  <h3 className="line-clamp-2 text-base font-bold leading-snug">
                    {lokasi.nama_blc}
                  </h3>
                  <p className="mt-1 text-[11px] font-medium uppercase tracking-wider text-slate-200">
                    {lokasi.wilayah_surabaya || "Kota Surabaya"}
                  </p>

                  <div className="mt-3 flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => setPreviewLokasi(lokasi)}
                      title={`Pratinjau foto ${lokasi.nama_blc}`}
                      aria-label={`Pratinjau foto ${lokasi.nama_blc}`}
                      className="flex h-9 w-9 items-center justify-center rounded-full bg-amber-500 text-white shadow transition hover:scale-105 hover:bg-orange-600"
                    >
                      <Eye size={16} />
                    </button>

                    <Link
                      href={`/lokasi/detail/${lokasi.id}`}
                      title={`Selengkapnya tentang ${lokasi.nama_blc}`}
                      aria-label={`Selengkapnya tentang ${lokasi.nama_blc}`}
                      className="flex h-9 w-9 items-center justify-center rounded-full bg-amber-500 text-white shadow transition hover:scale-105 hover:bg-orange-600"
                    >
                      <MoreHorizontal size={16} />
                    </Link>
                  </div>
                </div>

                {/* Label ringkas di layar mobile agar nama lokasi tetap terlihat */}
                {foto && (
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-black/75 via-black/35 to-transparent px-3 pb-2 pt-6 text-right sm:hidden">
                    <p className="truncate text-xs font-bold text-white">
                      {lokasi.nama_blc}
                    </p>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      ) : tampilan === "list" ? (
        /* MODE 2: DAFTAR DETAIL */
        <div className="space-y-4">
          {hasilFilter.map((lokasi) => {
            const foto = lokasi.foto_blc || lokasi.foto2_blc;
            const mapsUrl = linkMapsLokasi(lokasi);

            return (
              <article
                key={lokasi.id}
                className="group flex flex-col overflow-hidden border-2 border-amber-500 bg-white shadow-sm transition hover:border-orange-600 hover:shadow-md sm:flex-row"
              >
                <div className="relative h-44 w-full shrink-0 overflow-hidden bg-amber-50 sm:h-auto sm:w-56">
                  {foto ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={foto}
                      alt={lokasi.nama_blc}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full min-h-36 items-center justify-center text-amber-400">
                      <Building2 size={34} />
                    </div>
                  )}
                  <AksenKartuBlc />
                </div>

                <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-base font-bold text-slate-800">
                        {lokasi.nama_blc}
                      </h3>
                      {lokasi.wilayah_surabaya && (
                        <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-amber-800">
                          {lokasi.wilayah_surabaya}
                        </span>
                      )}
                    </div>

                    <p className="mt-2 flex items-start gap-2 text-xs leading-5 text-slate-600 sm:text-sm">
                      <MapPin
                        size={15}
                        className="mt-0.5 shrink-0 text-orange-500"
                      />
                      <span>{lokasi.alamat || "Alamat belum tersedia"}</span>
                    </p>

                    <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-slate-500">
                      {lokasi.jumlah_slot_computer !== null &&
                        lokasi.jumlah_slot_computer !== undefined && (
                          <span className="inline-flex items-center gap-1.5 font-semibold text-slate-600">
                            <Monitor size={14} className="text-orange-500" />
                            {lokasi.jumlah_slot_computer} Komputer
                          </span>
                        )}
                      {lokasi.jadwal_blc && (
                        <span className="inline-flex items-center gap-1.5">
                          <Clock size={14} className="text-orange-500" />
                          {lokasi.jadwal_blc}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-3">
                    <Link
                      href={`/lokasi/detail/${lokasi.id}`}
                      className="inline-flex items-center gap-1.5 rounded bg-amber-500 px-3.5 py-1.5 text-xs font-bold text-white transition hover:bg-orange-600"
                    >
                      <MoreHorizontal size={14} />
                      Detail Lokasi
                    </Link>
                    <a
                      href={mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded border border-slate-200 px-3.5 py-1.5 text-xs font-semibold text-slate-600 transition hover:border-amber-400 hover:bg-amber-50 hover:text-orange-600"
                    >
                      <Navigation size={14} />
                      Google Maps
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        /* MODE 3: PETA WILAYAH SURABAYA */
        <div className="space-y-6">
          <div className="grid items-center gap-6 rounded-lg border border-amber-200 bg-amber-50/40 p-5 md:grid-cols-[1.1fr_0.9fr]">
            <div className="flex justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="https://blc.surabaya.go.id/asset/new2/images/wilayahsby.png"
                alt="Peta wilayah Surabaya"
                className="w-full max-w-md object-contain drop-shadow"
              />
            </div>

            <div className="space-y-3">
              <h3 className="text-base font-bold text-slate-800">
                Sebaran BLC per Wilayah
              </h3>
              <p className="text-xs leading-5 text-slate-600">
                Klik wilayah di bawah untuk menyaring titik BLC di area
                Surabaya.
              </p>
              <div className="grid grid-cols-2 gap-2">
                {DAFTAR_WILAYAH.slice(1).map((wilayah) => {
                  const jumlah = daftar.filter((item) =>
                    cocokWilayahLokasi(item, wilayah.value)
                  ).length;
                  const aktif = wilayahAktif === wilayah.value;

                  return (
                    <button
                      key={wilayah.value}
                      type="button"
                      onClick={() =>
                        setWilayahAktif(aktif ? "Semua" : wilayah.value)
                      }
                      className={`flex items-center justify-between rounded border px-3 py-2 text-left text-xs transition ${
                        aktif
                          ? "border-emerald-500 bg-emerald-50 font-bold text-emerald-700"
                          : "border-amber-200 bg-white text-slate-700 hover:border-orange-400"
                      }`}
                    >
                      <span>{wilayah.label}</span>
                      <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[11px] font-bold text-amber-800">
                        {jumlah}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {hasilFilter.map((lokasi) => (
              <div
                key={lokasi.id}
                className="flex items-start justify-between gap-3 rounded border border-amber-300 bg-white p-3.5 transition hover:border-orange-500"
              >
                <div className="min-w-0">
                  <Link
                    href={`/lokasi/detail/${lokasi.id}`}
                    className="block truncate text-sm font-bold text-slate-800 hover:text-orange-600"
                  >
                    {lokasi.nama_blc}
                  </Link>
                  <p className="mt-0.5 text-[11px] font-semibold uppercase text-orange-600">
                    {lokasi.wilayah_surabaya || "Surabaya"}
                  </p>
                  <p className="mt-1 line-clamp-2 text-xs text-slate-500">
                    {lokasi.alamat || "Kota Surabaya"}
                  </p>
                </div>

                <a
                  href={linkMapsLokasi(lokasi)}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={`Buka peta ${lokasi.nama_blc}`}
                  aria-label={`Buka peta ${lokasi.nama_blc}`}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-amber-500 text-white transition hover:bg-orange-600"
                >
                  <MapPin size={14} />
                </a>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MODAL PRATINJAU FOTO (KLIK IKON MATA) */}
      {previewLokasi && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Foto ${previewLokasi.nama_blc}`}
          onClick={() => setPreviewLokasi(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-2xl overflow-hidden rounded-lg border-2 border-amber-500 bg-white shadow-2xl"
          >
            <button
              type="button"
              onClick={() => setPreviewLokasi(null)}
              aria-label="Tutup pratinjau"
              className="absolute right-3 top-3 z-20 flex h-8 w-8 items-center justify-center rounded-full bg-slate-900/70 text-white transition hover:bg-orange-600"
            >
              <X size={16} />
            </button>

            <div className="relative aspect-[16/10] w-full bg-amber-50">
              {fotoPreview ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={fotoPreview}
                  alt={previewLokasi.nama_blc}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full flex-col items-center justify-center text-amber-500">
                  <Building2 size={46} />
                  <p className="mt-2 text-xs text-slate-500">
                    Foto belum tersedia
                  </p>
                </div>
              )}
              <AksenKartuBlc pillBadge />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
              <div>
                <h3 className="text-base font-bold text-slate-800">
                  {previewLokasi.nama_blc}
                </h3>
                <p className="text-xs text-slate-500">
                  {previewLokasi.wilayah_surabaya || "Kota Surabaya"}
                  {previewLokasi.alamat ? ` • ${previewLokasi.alamat}` : ""}
                </p>
              </div>
              <Link
                href={`/lokasi/detail/${previewLokasi.id}`}
                className="inline-flex items-center gap-1.5 rounded bg-amber-500 px-4 py-2 text-xs font-bold text-white transition hover:bg-orange-600"
              >
                <MoreHorizontal size={15} />
                Lihat Detail &amp; Jadwal
              </Link>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
