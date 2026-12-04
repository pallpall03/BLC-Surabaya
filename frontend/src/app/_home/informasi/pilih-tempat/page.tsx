"use client";

import { useCallback, useEffect, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  Clock3,
  GraduationCap,
  Loader2,
  MapPin,
  SearchX,
  UserRound,
  Users,
} from "lucide-react";
import {
  ambilKelasTerbuka,
  formatTanggal,
  formatWaktu,
  type KelasTerbuka,
  type OpsiKelasTerbuka,
} from "@/lib/pendaftaran";

// Halaman pilih kelas untuk pendaftaran peserta.
// Semua kelas, jadwal, instruktur, dan kuota berasal dari kelas yang dibuat instruktur di backend.

const selectClass =
  "w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";

export default function PilihTempatPage() {
  const [lokasi, setLokasi] = useState("");
  const [materi, setMateri] = useState("");
  const [tanggal, setTanggal] = useState("");

  const [kelas, setKelas] = useState<KelasTerbuka[]>([]);
  const [opsi, setOpsi] = useState<OpsiKelasTerbuka>({ lokasi: [], materi: [] });
  const [memuat, setMemuat] = useState(true);
  const [galat, setGalat] = useState("");

  const muat = useCallback(async () => {
    setMemuat(true);
    setGalat("");
    try {
      const hasil = await ambilKelasTerbuka({
        lokasi_blc_id: lokasi,
        materi_id: materi,
        tanggal,
      });
      setKelas(hasil.data);
      setOpsi(hasil.opsi);
    } catch (e) {
      setGalat(e instanceof Error ? e.message : "Gagal memuat daftar kelas.");
    } finally {
      setMemuat(false);
    }
  }, [lokasi, materi, tanggal]);

  useEffect(() => {
    void Promise.resolve().then(muat);
  }, [muat]);

  const hariIni = new Date().toLocaleDateString("en-CA");

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-10">
      <div className="mx-auto max-w-5xl">
        <div className="mb-8">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
            <GraduationCap size={25} />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 md:text-3xl">Pilih Kelas Pelatihan</h1>
          <p className="mt-2 text-sm leading-relaxed text-gray-500">
            Kelas di bawah dibuka oleh instruktur BLC Surabaya. Pilih lokasi, materi, atau tanggal,
            lalu daftar pada kelas yang masih memiliki kuota.
          </p>
        </div>

        {/* FILTER */}
        <section className="mb-8 grid grid-cols-1 gap-4 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm md:grid-cols-3">
          <label className="block text-sm font-medium text-gray-700">
            <span className="mb-2 flex items-center gap-2">
              <MapPin size={16} /> Lokasi BLC
            </span>
            <select value={lokasi} onChange={(e) => setLokasi(e.target.value)} className={selectClass}>
              <option value="">Semua lokasi</option>
              {opsi.lokasi.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.nama}
                </option>
              ))}
            </select>
          </label>

          <label className="block text-sm font-medium text-gray-700">
            <span className="mb-2 flex items-center gap-2">
              <BookOpen size={16} /> Materi
            </span>
            <select value={materi} onChange={(e) => setMateri(e.target.value)} className={selectClass}>
              <option value="">Semua materi</option>
              {opsi.materi.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.nama}
                </option>
              ))}
            </select>
          </label>

          <label className="block text-sm font-medium text-gray-700">
            <span className="mb-2 flex items-center gap-2">
              <CalendarDays size={16} /> Tanggal
            </span>
            <input
              type="date"
              value={tanggal}
              min={hariIni}
              onChange={(e) => setTanggal(e.target.value)}
              className={selectClass}
            />
          </label>
        </section>

        {/* DAFTAR KELAS */}
        {memuat ? (
          <div role="status" className="flex items-center justify-center gap-3 py-20 text-sm text-gray-500">
            <Loader2 className="animate-spin" size={20} /> Memuat daftar kelas...
          </div>
        ) : galat ? (
          <div role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center text-sm text-red-700">
            {galat}
            <button type="button" onClick={() => void muat()} className="ml-3 font-semibold underline">
              Coba lagi
            </button>
          </div>
        ) : kelas.length === 0 ? (
          <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-gray-300 bg-white py-16 text-center">
            <SearchX size={36} className="text-gray-400" />
            <p className="text-sm text-gray-500">
              Belum ada kelas yang dibuka untuk pilihan ini. Coba ubah filter atau kembali lagi nanti.
            </p>
          </div>
        ) : (
          <ul className="space-y-5">
            {kelas.map((k) => {
              const penuh = k.status === "penuh";
              const persen = k.kapasitas > 0 ? Math.min(100, Math.round((k.terisi / k.kapasitas) * 100)) : 100;

              return (
                <li
                  key={k.id}
                  className={`rounded-2xl border bg-white p-5 shadow-sm md:p-6 ${
                    penuh ? "border-red-200" : "border-gray-200"
                  }`}
                >
                  <div className="flex flex-col gap-5 md:flex-row md:justify-between">
                    <div className="flex-1 space-y-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-lg font-bold text-gray-900">{k.nama_kelas}</h2>
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${
                            penuh ? "bg-red-100 text-red-700" : "bg-green-100 text-green-700"
                          }`}
                        >
                          {penuh ? "Penuh" : `Sisa ${k.sisa} kursi`}
                        </span>
                      </div>

                      <dl className="grid grid-cols-1 gap-2 text-sm text-gray-600 sm:grid-cols-2">
                        <div className="flex items-center gap-2">
                          <BookOpen size={16} className="text-blue-600" />
                          <dd>{k.materi}</dd>
                        </div>
                        <div className="flex items-center gap-2">
                          <UserRound size={16} className="text-blue-600" />
                          <dd>Instruktur: {k.instruktur}</dd>
                        </div>
                        <div className="flex items-start gap-2 sm:col-span-2">
                          <MapPin size={16} className="mt-0.5 shrink-0 text-blue-600" />
                          <dd>
                            {k.lokasi}
                            {k.alamat ? ` — ${k.alamat}` : ""}
                          </dd>
                        </div>
                      </dl>

                      <div>
                        <p className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-gray-400">
                          <CalendarDays size={14} /> Jadwal pertemuan
                        </p>
                        <ul className="flex flex-wrap gap-2">
                          {k.jadwal.map((j) => (
                            <li
                              key={`${j.tanggal}-${j.waktu}`}
                              className="flex items-center gap-2 rounded-lg bg-gray-50 px-3 py-2 text-xs text-gray-700"
                            >
                              <span className="font-semibold">{formatTanggal(j.tanggal)}</span>
                              <Clock3 size={13} className="text-gray-400" />
                              <span>{formatWaktu(j.waktu)}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div className="flex flex-col justify-between gap-4 md:w-60">
                      <div>
                        <p className="mb-1 flex items-center gap-2 text-xs font-medium text-gray-500">
                          <Users size={14} /> {k.terisi} / {k.kapasitas} peserta
                        </p>
                        <div className="h-2 overflow-hidden rounded-full bg-gray-100">
                          <div
                            className={`h-full rounded-full ${penuh ? "bg-red-500" : "bg-green-500"}`}
                            style={{ width: `${persen}%` }}
                          />
                        </div>
                        {k.menunggu > 0 && (
                          <p className="mt-1 text-xs text-gray-400">{k.menunggu} pendaftar menunggu validasi</p>
                        )}
                      </div>

                      {penuh ? (
                        <span className="inline-flex cursor-not-allowed items-center justify-center rounded-xl bg-gray-100 px-5 py-3 text-sm font-semibold text-gray-400">
                          Kelas penuh
                        </span>
                      ) : (
                        // Sengaja <a> biasa (muat ulang penuh), bukan router.push: halaman publik memakai
                        // rewrite ke "/" + searchParams, dan navigasi client-side bisa tetap menampilkan halaman lama.
                        <a
                          href={`/informasi/daftar?kelas_id=${k.id}`}
                          className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
                        >
                          Daftar kelas ini
                          <ArrowRight size={16} />
                        </a>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </main>
  );
}