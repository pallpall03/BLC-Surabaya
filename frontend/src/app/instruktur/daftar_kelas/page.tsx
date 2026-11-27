"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { UseDataTable } from "@/components/data-table";
import { useState } from "react";
import { LuLu, Lupa, LogOut } from "lucide-react";
import HeaderHalaman from "./components/headerhalaman";
import JadwalKelas from "./components/jadwalkelas";
import { jamSesi } from "./data";
<<<<<<< HEAD
import { getKelas, updateKelas, deleteKelas, type Kelas } from "@/lib/api";
=======
<<<<<<< HEAD
import { getKelas, getKelasOpsi, updateKelas, deleteKelas, type Kelas, type Sesi } from "@/lib/api";
=======
import { getKelas, createKelas, updateKelas, deleteKelas, type Kelas } from "@/lib/api";
import { useCrudNotification } from "@/components/CrudNotification";
>>>>>>> 8243e2e945cd328a787142c23a6d7858d8b15720
>>>>>>> 7d8f78ec6c7639b6d7ec30d9477c0c69b54b5b29

type Filter = "Semua" | "Aktif" | "Selesai";

export default function DaftarKelasPage() {
  const { showNotification } = useCrudNotification();
  const [kelas, setKelas] = useState<Kelas[]>([]);
  const [filter, setFilter] = useState<Filter>("Semua");
  const [cari, setCari] = useState("");
<<<<<<< HEAD
  const [pesan, setPesan] = useState("");
<<<<<<< HEAD
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Fetch kelas dari API
  useEffect(() => {
    let batal = false;
    getKelas()
      .then((res) => {
        if (!batal) setKelas(res.data ?? []);
      })
      .catch((e) => {
        console.error(e);
        if (!batal) {
          setPesan("Gagal memuat data kelas");
          setTimeout(() => setPesan(""), 3000);
        }
      })
      .finally(() => {
        if (!batal) setLoading(false);
      });
    return () => {
      batal = true;
    };
  }, []);

  const tampil = useMemo(() => {
    const q = cari.trim().toLowerCase();
    return kelas.filter((k) =>
      (filter === "Semua" || k.status === filter) &&
      (!q || k.nama.toLowerCase().includes(q) || k.materi.toLowerCase().includes(q))
    );
  }, [kelas, filter, cari]);

  const toast = (t: string) => { setPesan(t); setTimeout(() => setPesan(""), 3000); };
=======
  const [sesi, setSesi] = useState<Sesi[]>([]);
    const [loading, setLoading] = useState(true);

    const toast = useCallback((t: string) => { setPesan(t); setTimeout(() => setPesan(""), 3000); }, []);

    const fetchKelas = useCallback(async () => {
      try {
        const [res, opsiRes] = await Promise.all([getKelas(), getKelasOpsi()]);
        setKelas(res.data ?? []);
        setSesi(opsiRes.data.sesi);
      } catch (e) {
        toast(e instanceof Error ? e.message : "Gagal memuat data kelas");
      } finally {
        setLoading(false);
      }
    }, [toast]);

    useEffect(() => {
      void Promise.resolve().then(() => { setLoading(true); return fetchKelas(); });
    }, [fetchKelas]);
=======
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  const fetchKelas = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      const res = await getKelas();
      setKelas(res.data ?? []);
    } catch {
      setLoadError("Data kelas belum berhasil dimuat. Coba lagi beberapa saat.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchKelas();
  }, [fetchKelas, reloadKey]);
>>>>>>> 8243e2e945cd328a787142c23a6d7858d8b15720

    const tampil = useMemo(() => {
      const q = cari.trim().toLowerCase();
      return kelas.filter((k) =>
        (filter === "Semua" || k.status === filter) &&
        (!q || k.nama.toLowerCase().includes(q) || k.materi.toLowerCase().includes(q))
      );
    }, [kelas, filter, cari]);

<<<<<<< HEAD
=======
    const handleCreate = async (data: Omit<Kelas, "id" | "totalPeserta">) => {
      try {
        setSubmitting(true);
        const res = await createKelas({
          nama_kelas: data.nama,
          materi_id: data.materi,
          sesi_id: data.sesi,
          hari: data.hari,
          lokasi_blc_id: 1, // TODO: get from user context
        });
        setKelas((prev) => [...prev, res.data]);
        showNotification({ type: "success", title: "Kelas dibuat", message: "Kelas berhasil dibuat." });
        return true;
      } catch (e) {
        console.error(e);
        showNotification({ type: "error", title: "Kelas gagal dibuat", message: e instanceof Error ? e.message : "Gagal membuat kelas." });
        return false;
      } finally {
        setSubmitting(false);
      }
    };
>>>>>>> 7d8f78ec6c7639b6d7ec30d9477c0c69b54b5b29

>>>>>>> 8243e2e945cd328a787142c23a6d7858d8b15720
    const handleUpdate = async (id: number, data: Partial<Kelas>) => {
      try {
        const payload: Record<string, unknown> = {};
        if (data.nama !== undefined) payload.nama_kelas = data.nama;
        if (data.materi_id !== undefined) payload.materi_id = data.materi_id;
        if (data.sesi_id !== undefined) payload.sesi_id = data.sesi_id;
        if (data.lokasi_blc_id !== undefined) payload.lokasi_blc_id = data.lokasi_blc_id;
        if (data.hari !== undefined) payload.hari = data.hari;
        if (data.status !== undefined) payload.status = data.status === "Aktif" ? 1 : 0;
        const res = await updateKelas(id, payload);
        setKelas((prev) => prev.map((k) => (k.id === id ? res.data : k)));
        showNotification({ type: "success", title: "Kelas diperbarui", message: "Kelas berhasil diperbarui." });
        return true;
      } catch (e) {
<<<<<<< HEAD
        toast(e instanceof Error ? e.message : "Gagal memperbarui kelas");
=======
        console.error(e);
        showNotification({ type: "error", title: "Kelas gagal diperbarui", message: e instanceof Error ? e.message : "Gagal memperbarui kelas." });
>>>>>>> 8243e2e945cd328a787142c23a6d7858d8b15720
        return false;
      }
    };

    const handleDelete = async (id: number) => {
      if (!window.confirm("Hapus kelas ini?")) return;
      try {
        await deleteKelas(id);
        setKelas((prev) => prev.filter((k) => k.id !== id));
        showNotification({ type: "success", title: "Kelas dihapus", message: "Kelas berhasil dihapus." });
      } catch (e) {
        console.error(e);
        showNotification({ type: "error", title: "Kelas gagal dihapus", message: e instanceof Error ? e.message : "Gagal menghapus kelas." });
      }
    };

  const ubahStatus = (id: number, status: Kelas["status"]) => {
    handleUpdate(id, { status });
  };

  const hapus = (k: Kelas) => handleDelete(k.id);

  const jumlah = (f: Filter) => (f === "Semua" ? kelas.length : kelas.filter((k) => k.status === f).length);

<<<<<<< HEAD
  if (loading) {
    return (
      <main className="min-h-screen bg-orange-50/60 px-4 py-8 sm:px-8">
        <div className="mx-auto max-w-6xl">
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-orange-500 border-t-transparent" />
          </div>
        </div>
      </main>
    );
  }

=======
>>>>>>> 7d8f78ec6c7639b6d7ec30d9477c0c69b54b5b29
  const statistik: { kunci: Filter; label: string; icon: LucideIcon; warna: string; aktif: string }[] = [
    { kunci: "Semua", label: "Semua kelas", icon: CalendarDays, warna: "bg-light-primary text-primary", aktif: "border-primary" },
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
            <Clock size={20} className="text-primary" /> Jadwal kelas aktif
          </div>
          <div className="card-toolbar">
            {/* TODO: ganti dengan ekspor PDF dari backend jika perlu */}
            <button type="button" onClick={() => window.print()} className="btn btn-sm btn-light-primary d-inline-flex align-items-center gap-2">
              <Printer size={16} /> Cetak jadwal
            </button>
          </div>
<<<<<<< HEAD
          <JadwalKelas kelas={kelas} sesi={sesi} />
        </section>
=======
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
>>>>>>> 8243e2e945cd328a787142c23a6d7858d8b15720

      {/* Kartu statistik (bisa diklik untuk memfilter) */}
      <div className="row g-5 g-xl-6 mb-6">
        {statistik.map(({ kunci, label, icon: Icon, warna, aktif }) => (
          <div className="col-sm-4" key={kunci}>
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
                    <th>Kelas</th><th>Sesi</th><th>Hari</th><th>Materi</th><th>Status</th><th>Peserta</th>
                    <th className="text-end">Aksi</th>
                  </tr>
                </thead>
                <tbody className="text-gray-600 fw-semibold">
                  {tampil.map((k) => (
<<<<<<< HEAD
                    <tr key={k.id} className="transition hover:bg-orange-50/60">
                      <td className="px-4 py-3">
                        <span className="block font-medium text-slate-900">{k.nama}</span>
                        <span className="text-xs text-slate-500">{k.tanggal || "Jadwal mingguan"}</span>
                      </td>
                      <td className="px-4 py-3 text-slate-700">
                        <span className="block">Sesi {k.sesi}</span>
                        <span className="text-xs text-slate-500">{k.waktuSesi ?? jamSesi(k.sesi)}</span>
=======
                    <tr key={k.id}>
                      <td>
                        <span className="d-block fw-bold text-gray-900">{k.nama}</span>
                        <span className="fs-8 text-gray-500">{k.tanggal}</span>
                      </td>
                      <td>
                        <span className="d-block">Sesi {k.sesi}</span>
                        <span className="fs-8 text-gray-500">{jamSesi(k.sesi)}</span>
>>>>>>> 8243e2e945cd328a787142c23a6d7858d8b15720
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
                          : <span className="badge badge-light fs-8 py-2 px-3">Selesai</span>}
                      </td>
                      <td><span className="d-inline-flex align-items-center gap-2"><Users size={15} className="text-primary" />{k.totalPeserta}</span></td>
                      <td>
                        <div className="d-flex align-items-center justify-content-end gap-2">
                          {k.status === "Aktif" ? (
                            <>
                              <Link href={`/instruktur/daftar_kelas/${k.id}/peserta`} className="btn btn-sm btn-primary d-inline-flex align-items-center gap-2">
                                <UserPlus size={15} /> Isi peserta
                              </Link>
                              <button type="button" disabled={submitting} onClick={() => ubahStatus(k.id, "Selesai")} title="Tandai selesai" aria-label={`Tandai ${k.nama} selesai`}
                                className="btn btn-icon btn-sm btn-light btn-active-light-success"><CheckCircle2 size={16} /></button>
                            </>
                          ) : (
                            <button type="button" disabled={submitting} onClick={() => ubahStatus(k.id, "Aktif")} className="btn btn-sm btn-light d-inline-flex align-items-center gap-2">
                              <RotateCcw size={15} /> Aktifkan
                            </button>
                          )}
                          <Link href={`/instruktur/daftar_kelas/${k.id}/ubah`} title="Ubah" aria-label={`Ubah ${k.nama}`}
                            className="btn btn-icon btn-sm btn-light btn-active-light-primary"><Pencil size={16} /></Link>
                          <button type="button" disabled={submitting} onClick={() => hapus(k)} title="Hapus" aria-label={`Hapus ${k.nama}`}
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
