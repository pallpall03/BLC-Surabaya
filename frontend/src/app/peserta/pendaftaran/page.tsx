"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Clock3,
  Hourglass,
  Loader2,
  LogIn,
  MapPin,
  UserRound,
  XCircle,
} from "lucide-react";
import Navbar from "../../_home/Navbar";
import Footer from "../../_home/Footer";
import {
  ambilPendaftaranSaya,
  batalkanPendaftaran,
  formatTanggal,
  formatWaktu,
  PendaftaranError,
  type PendaftaranSaya,
  type PesertaSaya,
  type StatusPendaftaran,
  type StatusValidasi,
} from "@/lib/pendaftaran";

// Status pendaftaran peserta: data diri sudah divalidasi instruktur atau belum,
// dan kelas mana saja yang sudah diterima.

const labelValidasi: Record<StatusValidasi, { teks: string; kelas: string }> = {
  menunggu: { teks: "Menunggu validasi instruktur", kelas: "bg-amber-100 text-amber-800" },
  valid: { teks: "Data tervalidasi", kelas: "bg-green-100 text-green-800" },
  ditolak: { teks: "Data ditolak", kelas: "bg-red-100 text-red-800" },
};

const labelPendaftaran: Record<StatusPendaftaran, { teks: string; kelas: string }> = {
  menunggu: { teks: "Menunggu validasi", kelas: "bg-amber-100 text-amber-800" },
  diterima: { teks: "Sudah masuk kelas", kelas: "bg-green-100 text-green-800" },
  ditolak: { teks: "Ditolak", kelas: "bg-red-100 text-red-800" },
  batal: { teks: "Dibatalkan", kelas: "bg-gray-100 text-gray-600" },
};

export default function StatusPendaftaranPage() {
  const [peserta, setPeserta] = useState<PesertaSaya | null>(null);
  const [daftar, setDaftar] = useState<PendaftaranSaya[]>([]);
  const [memuat, setMemuat] = useState(true);
  const [belumMasuk, setBelumMasuk] = useState(false);
  const [galat, setGalat] = useState("");
  const [sibuk, setSibuk] = useState<number | null>(null);

  const muat = useCallback(async () => {
    setGalat("");
    try {
      const hasil = await ambilPendaftaranSaya();
      setPeserta(hasil.peserta);
      setDaftar(hasil.pendaftaran);
      setBelumMasuk(false);
    } catch (e) {
      if (e instanceof PendaftaranError && (e.status === 401 || e.status === 403)) {
        setBelumMasuk(true);
      } else {
        setGalat(e instanceof Error ? e.message : "Gagal memuat status pendaftaran.");
      }
    } finally {
      setMemuat(false);
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(muat);
  }, [muat]);

  const batalkan = async (id: number) => {
    setSibuk(id);
    setGalat("");
    try {
      await batalkanPendaftaran(id);
      await muat();
    } catch (e) {
      setGalat(e instanceof Error ? e.message : "Gagal membatalkan pendaftaran.");
    } finally {
      setSibuk(null);
    }
  };

  return (
    <div className="public-landing min-h-screen bg-gray-50 text-slate-700">
      <Navbar />
      <main className="mx-auto max-w-4xl px-4 pb-16 pt-28">
        <h1 className="text-2xl font-bold text-gray-900 md:text-3xl">Status Pendaftaran</h1>
        <p className="mt-2 text-sm text-gray-500">
          Pantau validasi data diri dan kelas yang sudah Anda daftari.
        </p>

        {memuat ? (
          <p role="status" className="flex items-center justify-center gap-3 py-24 text-sm text-gray-500">
            <Loader2 className="animate-spin" size={20} /> Memuat status pendaftaran...
          </p>
        ) : belumMasuk ? (
          <div className="mt-8 rounded-2xl border border-gray-200 bg-white p-8 text-center shadow-sm">
            <LogIn size={36} className="mx-auto text-blue-600" />
            <p className="mt-3 text-sm text-gray-600">Masuk dengan akun peserta untuk melihat status pendaftaran.</p>
            <div className="mt-5 flex flex-col justify-center gap-3 sm:flex-row">
              <Link href="/login" className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700">Masuk</Link>
              <Link href="/informasi/pilih-tempat" className="rounded-xl border border-gray-300 px-5 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50">Daftar peserta</Link>
            </div>
          </div>
        ) : (
          <>
            {galat && (
              <p role="alert" className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{galat}</p>
            )}

            {peserta === null ? (
              <div className="mt-8 rounded-2xl border border-dashed border-gray-300 bg-white p-8 text-center text-sm text-gray-500">
                Anda belum mendaftar ke kelas mana pun.{" "}
                <Link href="/informasi/pilih-tempat" className="font-semibold text-blue-600 underline">Pilih kelas</Link>
              </div>
            ) : (
              <>
                <section className="mt-8 flex flex-col gap-3 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="font-bold text-gray-900">{peserta.nama}</p>
                    <p className="text-xs text-gray-500">NIK {peserta.nik ?? "-"}</p>
                  </div>
                  <span className={`inline-flex items-center gap-2 self-start rounded-full px-4 py-2 text-xs font-semibold ${labelValidasi[peserta.status_validasi].kelas}`}>
                    {peserta.status_validasi === "valid" ? <CheckCircle2 size={15} /> : peserta.status_validasi === "ditolak" ? <XCircle size={15} /> : <Hourglass size={15} />}
                    {labelValidasi[peserta.status_validasi].teks}
                  </span>
                </section>

                <div className="mt-6 flex items-center justify-between">
                  <h2 className="font-bold text-gray-900">Kelas yang didaftari</h2>
                  <Link href="/informasi/pilih-tempat" className="text-sm font-semibold text-blue-600 hover:underline">+ Daftar kelas lain</Link>
                </div>

                {daftar.length === 0 ? (
                  <p className="mt-4 rounded-2xl border border-dashed border-gray-300 bg-white p-8 text-center text-sm text-gray-500">
                    Belum ada kelas yang didaftari.
                  </p>
                ) : (
                  <ul className="mt-4 space-y-4">
                    {daftar.map((p, indeks) => (
                      <li key={p.id ?? `instruktur-${p.kelas?.id ?? indeks}`} className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <h3 className="font-bold text-gray-900">{p.kelas?.nama_kelas ?? "Kelas"}</h3>
                            {p.sumber === "instruktur" && (
                              <p className="text-xs text-gray-400">Didaftarkan langsung oleh instruktur</p>
                            )}
                          </div>
                          <span className={`rounded-full px-3 py-1 text-xs font-semibold ${labelPendaftaran[p.status].kelas}`}>
                            {labelPendaftaran[p.status].teks}
                          </span>
                        </div>

                        {p.kelas && (
                          <>
                            <dl className="mt-3 grid grid-cols-1 gap-2 text-sm text-gray-600 sm:grid-cols-2">
                              <div className="flex items-center gap-2"><BookOpen size={15} className="text-blue-600" /><dd>{p.kelas.materi}</dd></div>
                              <div className="flex items-center gap-2"><UserRound size={15} className="text-blue-600" /><dd>Instruktur: {p.kelas.instruktur}</dd></div>
                              <div className="flex items-center gap-2 sm:col-span-2"><MapPin size={15} className="text-blue-600" /><dd>{p.kelas.lokasi}</dd></div>
                            </dl>
                            <ul className="mt-3 flex flex-wrap gap-2">
                              {p.kelas.jadwal.map((j) => (
                                <li key={`${j.tanggal}-${j.waktu}`} className="flex items-center gap-2 rounded-lg bg-gray-50 px-3 py-2 text-xs text-gray-700">
                                  <CalendarDays size={13} /> {formatTanggal(j.tanggal)}
                                  <Clock3 size={13} /> {formatWaktu(j.waktu)}
                                </li>
                              ))}
                            </ul>
                          </>
                        )}

                        {p.catatan && <p className="mt-3 rounded-lg bg-gray-50 p-3 text-xs text-gray-600">{p.catatan}</p>}

                        {p.status === "menunggu" && p.id !== null && (
                          <button
                            type="button"
                            disabled={sibuk === p.id}
                            onClick={() => void batalkan(p.id as number)}
                            className="mt-4 rounded-lg border border-red-200 px-4 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50"
                          >
                            {sibuk === p.id ? "Membatalkan..." : "Batalkan pendaftaran"}
                          </button>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </>
            )}
          </>
        )}
      </main>
      <Footer />
    </div>
  );
}
