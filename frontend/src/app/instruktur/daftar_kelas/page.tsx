"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Activity, CalendarDays, CheckCircle2, Clock, Pencil, Plus, Printer,
  Search, SearchX, Trash2, Users, UserPlus, type LucideIcon,
} from "lucide-react";
import HeaderHalaman from "@/components/instruktur/HeaderHalaman";
import JadwalKelas from "./components/jadwalkelas";
import { getKelas, deleteKelas, type Kelas, type KelasInstruktur } from "./api";
import { useCrudNotification } from "@/components/CrudNotification";
import { useKonfirmasi } from "@/components/instruktur/konfirmasi";

type Filter = "Semua" | "Akan datang" | "Aktif" | "Selesai";

const formatTanggal = (tanggal: string) => tanggal
  ? new Date(`${tanggal}T00:00:00`).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })
  : "Jadwal lama";

export default function DaftarKelasPage() {
  const { showNotification } = useCrudNotification();
  const konfirmasi = useKonfirmasi();
  const [kelas, setKelas] = useState<KelasInstruktur[]>([]);
  const [filter, setFilter] = useState<Filter>("Semua");
  const [cari, setCari] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const fetchKelas = useCallback(async (senyap = false) => {
    if (!senyap) setLoading(true);
    setLoadError("");
    try {
      const res = await getKelas();
      setKelas(res.data ?? []);
    } catch (e) {
      const pesan = e instanceof Error ? e.message : "Gagal memuat data kelas";
      setLoadError(pesan);
      showNotification({ type: "error", title: "Kelas gagal dimuat", message: pesan });
    } finally {
      if (!senyap) setLoading(false);
    }
  }, [showNotification]);

  useEffect(() => {
    void Promise.resolve().then(() => fetchKelas());
  }, [fetchKelas, reloadKey]);

  useEffect(() => {
    const timer = window.setInterval(() => void fetchKelas(true), 60_000);
    return () => window.clearInterval(timer);
  }, [fetchKelas]);

  const tampil = useMemo(() => {
    const q = cari.trim().toLowerCase();
    return kelas.filter((k) =>
      (filter === "Semua" || k.status === filter) &&
      (!q || k.nama.toLowerCase().includes(q) || k.materi.toLowerCase().includes(q) || k.tanggalList.some((t) => t.includes(q)))
    );
  }, [kelas, filter, cari]);

  const handleDelete = async (id: number) => {
    if (!await konfirmasi({ judul: "Hapus kelas ini?", pesan: "Kelas ini akan dihapus dari daftar kelas.", jenis: "hapus" })) return;
    try {
      await deleteKelas(id);
      setKelas((prev) => prev.filter((k) => k.id !== id));
      showNotification({ type: "success", title: "Kelas dihapus", message: "Kelas berhasil dihapus." });
    } catch (e) {
      console.error(e);
      showNotification({ type: "error", title: "Kelas gagal dihapus", message: e instanceof Error ? e.message : "Gagal menghapus kelas." });
    }
  };

  const hapus = (k: Kelas) => handleDelete(k.id);

  const jumlah = (f: Filter) => (f === "Semua" ? kelas.length : kelas.filter((k) => k.status === f).length);

  const statistik: { kunci: Filter; label: string; icon: LucideIcon; warna: string; aktif: string }[] = [
    { kunci: "Semua", label: "Semua kelas", icon: CalendarDays, warna: "bg-light-primary text-primary", aktif: "border-primary" },
    { kunci: "Akan datang", label: "Akan datang", icon: Clock, warna: "bg-light-warning text-warning", aktif: "border-warning" },
    { kunci: "Aktif", label: "Kelas aktif", icon: Activity, warna: "bg-light-success text-success", aktif: "border-success" },
    { kunci: "Selesai", label: "Kelas selesai", icon: CheckCircle2, warna: "bg-light text-gray-600", aktif: "border-gray-500" },
  ];

  return (
    <>
      <HeaderHalaman icon={CalendarDays} judul="Daftar kelas" deskripsi="Lihat jadwal kelas aktif dan kelola semua kelas." />

      {/* Jadwal kelas aktif */}
      <div className="card mb-6">
        <div className="card-header">
          <div className="card-title d-flex align-items-center gap-2 fs-4 fw-bold">
            <Clock size={20} className="text-primary" /> Jadwal kelas aktif dan akan datang
          </div>
          <div className="card-toolbar">
            <button type="button" onClick={() => window.print()} className="btn btn-sm btn-light-primary d-inline-flex align-items-center gap-2">
              <Printer size={16} /> Cetak jadwal
            </button>
          </div>
        </div>
        <div className="card-body" aria-busy={loading}>
          {loading ? (
            <div className="instruktur-loading" role="status">
              <span className="instruktur-spinner" aria-hidden="true" />
              <span className="fw-semibold text-gray-800">Memuat jadwal kelas…</span>
              <span className="fs-8">Data sedang diambil dari server.</span>
            </div>
          ) : loadError ? (
            <div className="d-flex flex-column align-items-center gap-3 text-center py-10" role="alert">
              <p className="fs-6 fw-semibold text-gray-900 mb-0">Jadwal kelas tidak dapat dimuat</p>
              <p className="fs-7 text-gray-500 mb-0">{loadError}</p>
              <button type="button" className="btn btn-sm btn-primary" onClick={() => setReloadKey((value) => value + 1)}>
                Coba lagi
              </button>
            </div>
          ) : (
            <JadwalKelas kelas={kelas} />
          )}
        </div>
      </div>

      {/* Kartu statistik (bisa diklik untuk memfilter) */}
      <div className="row g-5 g-xl-6 mb-6">
        {statistik.map(({ kunci, label, icon: Icon, warna, aktif }) => (
          <div className="col-sm-6 col-xl-3" key={kunci}>
            <button type="button" onClick={() => setFilter(kunci)} aria-pressed={filter === kunci}
              className={`card card-body flex-row align-items-center gap-4 w-100 text-start border border-2 ${filter === kunci ? aktif : "border-gray-200"}`}>
              <span className="symbol symbol-50px">
                <span className={`symbol-label ${warna}`}><Icon size={24} /></span>
              </span>
              <span className="d-flex flex-column">
                <span className="fs-2x fw-bold text-gray-900 lh-1">{jumlah(kunci)}</span>
                <span className="fs-7 text-gray-500 mt-1">{label}</span>
              </span>
            </button>
          </div>
        ))}
      </div>

      {/* Semua kelas */}
      <div className="card">
        <div className="card-header border-0 pt-6">
          <div className="card-title">
            <div className="d-flex align-items-center position-relative my-1">
              <Search size={18} className="position-absolute ms-5 text-gray-500" style={{ pointerEvents: "none" }} />
              <input type="search" value={cari} onChange={(e) => setCari(e.target.value)}
                placeholder="Cari nama kelas atau materi" aria-label="Cari kelas"
                className="form-control form-control-solid w-250px ps-14" />
            </div>
          </div>
          <div className="card-toolbar">
            <Link href="/instruktur/daftar_kelas/kelasbaru" className="btn btn-sm btn-primary d-inline-flex align-items-center gap-2">
              <Plus size={18} /> Buat kelas baru
            </Link>
          </div>
        </div>

        <div className="card-body py-4" aria-busy={loading}>
          {loading ? (
            <div className="instruktur-loading" role="status">
              <span className="instruktur-spinner" aria-hidden="true" />
              <span className="fw-semibold text-gray-800">Memuat data kelas…</span>
            </div>
          ) : loadError ? (
            <div className="d-flex flex-column align-items-center gap-3 text-center py-10" role="alert">
              <p className="fs-6 fw-semibold text-gray-900 mb-0">Daftar kelas tidak dapat dimuat</p>
              <p className="fs-7 text-gray-500 mb-0">{loadError}</p>
              <button type="button" className="btn btn-sm btn-primary" onClick={() => setReloadKey((value) => value + 1)}>
                Coba lagi
              </button>
            </div>
          ) : tampil.length === 0 ? (
            <div className="d-flex flex-column align-items-center gap-3 text-center py-15">
              <span className="symbol symbol-80px symbol-circle">
                <span className="symbol-label bg-light-primary text-primary"><SearchX size={32} /></span>
              </span>
              <p className="fs-5 fw-bold text-gray-900 mb-0">Tidak ada kelas yang cocok</p>
              <p className="fs-7 text-gray-500 mb-0">Ubah kata kunci atau pilih filter lain.</p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table align-middle table-row-dashed fs-6 gy-5">
                <thead>
                  <tr className="text-start text-muted fw-bold fs-7 text-uppercase gs-0">
                    <th>Kelas</th><th>Tanggal & jam</th><th>Hari</th><th>Materi</th><th>Status</th><th>Peserta</th>
                    <th className="text-end">Aksi</th>
                  </tr>
                </thead>
                <tbody className="text-gray-600 fw-semibold">
                  {tampil.map((k) => (
                    <tr key={k.id} className="transition hover:bg-orange-50/60">
                      <td className="px-4 py-3">
                        <span className="block font-medium text-slate-900">{k.nama}</span>
                      </td>
                      <td className="px-4 py-3 text-slate-700">
                        {k.jadwal.length ? (
                          <div className="d-flex flex-column gap-1">
                            {k.jadwal.map((j) => (
                              <span key={j.tanggal}>
                                {formatTanggal(j.tanggal)} · {j.modeSesi === "manual" ? `${j.jamMulai}–${j.jamSelesai}` : j.waktuSesi}
                              </span>
                            ))}
                          </div>
                        ) : formatTanggal("")}
                      </td>
                      <td>
                        <div className="d-flex flex-wrap gap-1">
                          {k.hari.map((h) => <span key={h} className="badge badge-light-info fs-8 py-2 px-3">{h}</span>)}
                        </div>
                      </td>
                      <td>{k.materi}</td>
                      <td>
                        {k.status === "Aktif"
                          ? <span className="badge badge-light-success fs-8 py-2 px-3">Aktif</span>
                          : k.status === "Akan datang"
                            ? <span className="badge badge-light-warning fs-8 py-2 px-3">Akan datang</span>
                            : <span className="badge badge-light fs-8 py-2 px-3">Selesai</span>}
                      </td>
                      <td>
                        <div className="d-flex flex-column gap-1">
                          <span className="d-inline-flex align-items-center gap-2"><Users size={15} className="text-primary" />{k.totalPeserta} / {k.kapasitas} peserta</span>
                          {k.sisaKapasitas === 0 ? (
                            <span className="badge badge-light-danger fs-8 py-2 px-3 align-self-start">Penuh</span>
                          ) : (
                            <span className="text-xs text-gray-500">Sisa {k.sisaKapasitas} kursi</span>
                          )}
                        </div>
                      </td>
                      <td>
                        <div className="d-flex align-items-center justify-content-end gap-2">
                          {k.status !== "Selesai" && (
                            <Link href={`/instruktur/daftar_kelas/${k.id}/peserta`} className="btn btn-sm btn-primary d-inline-flex align-items-center gap-2">
                              <UserPlus size={15} /> Isi peserta
                            </Link>
                          )}
                          <Link href={`/instruktur/daftar_kelas/${k.id}/ubah`} title="Ubah" aria-label={`Ubah ${k.nama}`}
                            className="btn btn-icon btn-sm btn-light btn-active-light-primary"><Pencil size={16} /></Link>
                          <button type="button" onClick={() => hapus(k)} title="Hapus" aria-label={`Hapus ${k.nama}`}
                            className="btn btn-icon btn-sm btn-light btn-active-light-danger"><Trash2 size={16} /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
