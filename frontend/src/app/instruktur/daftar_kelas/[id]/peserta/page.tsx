"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";
import { CheckCircle2, ClipboardList, Globe, Mars, Search, SearchX, UserCheck, UserMinus, UserPlus, Users, Venus, XCircle } from "lucide-react";
import HeaderHalaman from "../../components/headerhalaman";
import { jamSesi } from "../../data";
import { getKelasDetail, type KelasInstruktur } from "../../api";
import { useCrudNotification } from "@/components/CrudNotification";
import { getPendaftarKelas, prosesPendaftar, type PendaftarKelas } from "@/lib/pendaftaran";
import {
  addPesertaToKelas,
  getCalonPeserta,
  getKelasPeserta,
  removePesertaFromKelas,
  type Peserta,
} from "@/lib/api";

const JK = ({ jk }: { jk: "L" | "P" }) =>
  jk === "L" ? (
    <span className="badge badge-light-info d-inline-flex align-items-center gap-1 fs-8 py-2 px-3"><Mars size={14} /> L</span>
  ) : (
    <span className="badge badge-light-danger d-inline-flex align-items-center gap-1 fs-8 py-2 px-3"><Venus size={14} /> P</span>
  );

const THEAD = "text-start text-muted fw-bold fs-7 text-uppercase gs-0";

export default function PesertaKelasPage() {
  const { id } = useParams<{ id: string }>();
  const kelasId = Number(id);
  const { showNotification } = useCrudNotification();

  const [kelas, setKelas] = useState<KelasInstruktur | null>(null);
  const [tersedia, setTersedia] = useState<Peserta[]>([]);
  const [terdaftar, setTerdaftar] = useState<Peserta[]>([]);
  const [pendaftar, setPendaftar] = useState<PendaftarKelas[]>([]);
  const [memproses, setMemproses] = useState<number | null>(null);
  const [dipilih, setDipilih] = useState<number[]>([]);
  const [cari, setCari] = useState("");
  const [area, setArea] = useState("");
  const [loading, setLoading] = useState(true);

  const toast = useCallback((t: string, type: "success" | "error" = "success") => {
    showNotification({ type, title: type === "success" ? "Berhasil" : "Operasi gagal", message: t });
  }, [showNotification]);

  const fetchData = useCallback(async (diam = false) => {
    if (!diam) setLoading(true);
    try {
      const [kelasRes, calonRes, terdaftarRes, pendaftarRes] = await Promise.all([
        getKelasDetail(kelasId),
        getCalonPeserta(kelasId),
        getKelasPeserta(kelasId),
        // Pendaftar online bersifat tambahan: kegagalannya tidak boleh menggagalkan halaman.
        getPendaftarKelas(kelasId).catch(() => ({ data: [] as PendaftarKelas[] })),
      ]);
      setKelas(kelasRes.data);
      setTersedia(calonRes.data ?? []);
      setTerdaftar(terdaftarRes.data ?? []);
      setPendaftar(pendaftarRes.data ?? []);
    } catch (e) {
      console.error(e);
      toast(e instanceof Error ? e.message : "Gagal memuat data", "error");
    } finally {
      setLoading(false);
    }
  }, [kelasId, toast]);

  useEffect(() => {
    void Promise.resolve().then(() => fetchData());
  }, [fetchData]);

  const prosesPendaftaran = async (p: PendaftarKelas, aksi: "terima" | "tolak") => {
    setMemproses(p.id);
    try {
      const res = await prosesPendaftar(kelasId, p.id, aksi);
      toast(res.message);
      await fetchData(true);
    } catch (e) {
      console.error(e);
      toast(e instanceof Error ? e.message : "Gagal memproses pendaftaran", "error");
    } finally {
      setMemproses(null);
    }
  };

  const daftarArea = useMemo(() => Array.from(new Set(tersedia.map((p) => p.blc))).sort(), [tersedia]);
  const tampil = useMemo(() => {
    const q = cari.trim().toLowerCase();
    return tersedia.filter((p) => (!q || p.nama.toLowerCase().includes(q) || p.nik.includes(q)) && (!area || p.blc === area));
  }, [tersedia, cari, area]);

  if (loading) {
    return (
      <div className="instruktur-loading" role="status">
        <span className="instruktur-spinner" aria-hidden="true" />
        <span className="fw-semibold text-gray-800">Memuat peserta kelas…</span>
      </div>
    );
  }

  if (!kelas) return <main className="p-10 text-center text-slate-600">Kelas tidak ditemukan.</main>;

  const sisaKapasitas = Math.max(0, kelas.kapasitas - kelas.totalPeserta);
  const penuh = sisaKapasitas === 0;
  const semua = !penuh && tampil.length > 0 && tampil.every((p) => dipilih.includes(p.id));
  const toggle = (pid: number) => setDipilih((d) => (
    d.includes(pid) ? d.filter((x) => x !== pid) : d.length < sisaKapasitas ? [...d, pid] : d
  ));
  const toggleSemua = () =>
    setDipilih((d) => (semua ? d.filter((i) => !tampil.some((p) => p.id === i)) : Array.from(new Set([...d, ...tampil.slice(0, sisaKapasitas).map((p) => p.id)]))));

  const daftarkan = async () => {
    const pindah = tersedia.filter((p) => dipilih.includes(p.id));
    if (pindah.length === 0) {
      toast("Pilih minimal satu peserta untuk didaftarkan.", "error");
      return;
    }
    if (penuh || pindah.length > sisaKapasitas) {
      toast(`Kapasitas kelas hanya tersisa ${sisaKapasitas} peserta.`, "error");
      return;
    }
    try {
      await addPesertaToKelas(kelasId, pindah.map((p) => p.id));
      setTerdaftar((t) => [...t, ...pindah]);
      setTersedia((t) => t.filter((p) => !dipilih.includes(p.id)));
      setKelas((k) => k ? {
        ...k,
        totalPeserta: k.totalPeserta + pindah.length,
        sisaKapasitas: Math.max(0, k.sisaKapasitas - pindah.length),
      } : k);
      setDipilih([]);
      toast(`${pindah.length} peserta didaftarkan.`);
    } catch (e) {
      console.error(e);
      toast(e instanceof Error ? e.message : "Gagal mendaftarkan peserta", "error");
    }
  };

  const keluarkan = async (p: Peserta) => {
    try {
      await removePesertaFromKelas(kelasId, p.id);
      setTerdaftar((t) => t.filter((x) => x.id !== p.id));
      setTersedia((t) => [...t, p]);
      setKelas((k) => k ? {
        ...k,
        totalPeserta: Math.max(0, k.totalPeserta - 1),
        sisaKapasitas: Math.min(k.kapasitas, k.sisaKapasitas + 1),
      } : k);
      toast("Peserta dikeluarkan dari kelas.");
    } catch (e) {
      console.error(e);
      toast(e instanceof Error ? e.message : "Gagal mengeluarkan peserta", "error");
    }
  };

  return (
    <>
      <HeaderHalaman icon={ClipboardList} judul="Pendaftaran peserta" kembali="/instruktur/daftar_kelas"
        deskripsi={
          <span className="d-flex flex-wrap align-items-center gap-2">
            Kelas <b className="text-gray-900">{kelas.nama}</b>
            {kelas.hari.map((h) => <span key={h} className="badge badge-light-info fs-8">{h}</span>)}
            <span>{kelas.waktuSesi ?? jamSesi(kelas.sesi)}</span>
            <span className={`badge fs-8 ${penuh ? "badge-light-danger" : "badge-light-primary"}`}>
              <Users size={13} className="me-1" /> {kelas.totalPeserta} / {kelas.kapasitas} peserta · {penuh ? "Penuh" : `Sisa ${sisaKapasitas}`}
            </span>
          </span>
        } />

      {/* Pendaftar online dari landing page */}
      <div className="card mb-6">
        <div className="card-header">
          <div className="card-title d-flex align-items-center gap-2 fs-4 fw-bold">
            <Globe size={20} className="text-warning" /> Pendaftar online
            <span className="badge badge-light-warning fs-8">
              {pendaftar.filter((p) => p.status === "menunggu").length} menunggu
            </span>
          </div>
        </div>
        <div className="card-body py-4">
          {pendaftar.length === 0 ? (
            <p className="text-center fs-7 text-gray-500 py-8 mb-0">Belum ada peserta yang mendaftar ke kelas ini dari website.</p>
          ) : (
            <div className="table-responsive">
              <table className="table align-middle table-row-dashed fs-6 gy-5">
                <thead>
                  <tr className={THEAD}>
                    <th>NIK</th><th>Nama lengkap</th><th>L/P</th><th>No. HP</th><th>Domisili</th>
                    <th>Validasi data</th><th>Pendaftaran</th><th className="text-end">Aksi</th>
                  </tr>
                </thead>
                <tbody className="text-gray-600 fw-semibold">
                  {pendaftar.map((p) => {
                    const status = p.peserta.status_validasi;
                    const sibuk = memproses === p.id;
                    return (
                      <tr key={p.id}>
                        <td>{p.peserta.nik ?? "-"}</td>
                        <td className="fw-bold text-gray-900">{p.peserta.nama}</td>
                        <td>{p.peserta.gender === "P" ? <JK jk="P" /> : <JK jk="L" />}</td>
                        <td>{p.peserta.phone ?? "-"}</td>
                        <td>{[p.peserta.kelurahan, p.peserta.kecamatan].filter(Boolean).join(", ") || "-"}</td>
                        <td>
                          <span className={`badge fs-8 py-2 px-3 ${status === "valid" ? "badge-light-success" : status === "ditolak" ? "badge-light-danger" : "badge-light-warning"}`}>
                            {status === "valid" ? "Tervalidasi" : status === "ditolak" ? "Ditolak" : "Belum divalidasi"}
                          </span>
                        </td>
                        <td>
                          <span className={`badge fs-8 py-2 px-3 ${p.status === "diterima" ? "badge-light-success" : p.status === "ditolak" ? "badge-light-danger" : "badge-light-warning"}`}>
                            {p.status === "diterima" ? "Masuk kelas" : p.status === "ditolak" ? "Ditolak" : "Menunggu"}
                          </span>
                          {p.catatan && <div className="fs-8 text-gray-500 mt-1">{p.catatan}</div>}
                        </td>
                        <td className="text-end">
                          {p.status !== "diterima" && (
                            <div className="d-inline-flex gap-2">
                              <button type="button" disabled={sibuk} onClick={() => prosesPendaftaran(p, "terima")} className="btn btn-sm btn-light-success d-inline-flex align-items-center gap-2">
                                <CheckCircle2 size={15} /> Validasi &amp; terima
                              </button>
                              {p.status === "menunggu" && (
                                <button type="button" disabled={sibuk} onClick={() => prosesPendaftaran(p, "tolak")} className="btn btn-sm btn-light-danger d-inline-flex align-items-center gap-2">
                                  <XCircle size={15} /> Tolak
                                </button>
                              )}
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Belum terdaftar */}
      <div className="card mb-6">
        <div className="card-header border-0 pt-6">
          <div className="card-title flex-wrap gap-3">
            <span className="d-flex align-items-center gap-2 fs-4 fw-bold">
              <UserPlus size={20} className="text-primary" /> Peserta belum terdaftar
              <span className="badge badge-light-primary fs-8">{tersedia.length}</span>
            </span>
          </div>
          <div className="card-toolbar flex-wrap gap-3">
            <div className="d-flex align-items-center position-relative my-1">
              <Search size={18} className="position-absolute ms-5 text-gray-500" style={{ pointerEvents: "none" }} />
              <input type="search" value={cari} onChange={(e) => setCari(e.target.value)}
                placeholder="Cari nama atau NIK" aria-label="Cari peserta"
                className="form-control form-control-solid w-300px ps-14" />
            </div>
            <select value={area} onChange={(e) => setArea(e.target.value)} aria-label="Filter area BLC"
              className="form-select form-select-solid w-200px">
              <option value="">Semua area BLC</option>
              {daftarArea.map((a) => <option key={a}>{a}</option>)}
            </select>
          </div>
        </div>

        <div className="card-body py-4">
          {penuh && (
            <div className="alert alert-danger d-flex align-items-center gap-2 mb-4" role="alert">
              <Users size={18} /> Kapasitas kelas sudah penuh. Keluarkan peserta untuk menambah pendaftar baru.
            </div>
          )}
          {tampil.length === 0 ? (
            <div className="d-flex flex-column align-items-center gap-3 text-center py-15">
              <span className="symbol symbol-80px symbol-circle">
                <span className="symbol-label bg-light-primary text-primary"><SearchX size={32} /></span>
              </span>
              <p className="fs-6 text-gray-500 mb-0">
                {tersedia.length === 0 ? "Semua peserta sudah didaftarkan." : "Tidak ada peserta yang cocok."}
              </p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table align-middle table-row-dashed fs-6 gy-5">
                <thead>
                  <tr className={THEAD}>
                    <th className="w-10px pe-2">
                      <div className="form-check form-check-sm form-check-custom form-check-solid">
                        <input type="checkbox" className="form-check-input" checked={semua} onChange={toggleSemua} aria-label="Pilih semua" disabled={penuh} />
                      </div>
                    </th>
                    <th>ID Peserta</th><th>NIK</th><th>Nama lengkap</th><th>L/P</th><th>Kategori</th><th>BLC</th>
                  </tr>
                </thead>
                <tbody className="text-gray-600 fw-semibold">
                  {tampil.map((p) => (
                    <tr key={p.id} className={dipilih.includes(p.id) ? "table-active" : ""}>
                      <td>
                        <div className="form-check form-check-sm form-check-custom form-check-solid">
                          <input type="checkbox" className="form-check-input" checked={dipilih.includes(p.id)} onChange={() => toggle(p.id)}
                            aria-label={`Pilih ${p.nama}`} disabled={penuh} />
                        </div>
                      </td>
                      <td>{p.id}</td>
                      <td>{p.nik}</td>
                      <td className="fw-bold text-gray-900">{p.nama}</td>
                      <td><JK jk={p.jk} /></td>
                      <td><span className="badge badge-light-primary fs-8 py-2 px-3">{p.kategori ?? "-"}</span></td>
                      <td>{p.blc}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Sudah terdaftar */}
      <div className="card">
        <div className="card-header">
          <div className="card-title d-flex align-items-center gap-2 fs-4 fw-bold">
            <UserCheck size={20} className="text-success" /> Peserta terdaftar
            <span className="badge badge-light-success fs-8">{terdaftar.length}</span>
          </div>
        </div>
        <div className="card-body py-4">
          {terdaftar.length === 0 ? (
            <p className="text-center fs-7 text-gray-500 py-10 mb-0">Belum ada peserta. Centang peserta di atas lalu klik &quot;Daftarkan&quot;.</p>
          ) : (
            <div className="table-responsive">
              <table className="table align-middle table-row-dashed fs-6 gy-5">
                <thead>
                  <tr className={THEAD}>
                    <th>ID Peserta</th><th>NIK</th><th>Nama lengkap</th><th>L/P</th><th>Kategori</th><th className="text-end">Aksi</th>
                  </tr>
                </thead>
                <tbody className="text-gray-600 fw-semibold">
                  {terdaftar.map((p) => (
                    <tr key={p.id}>
                      <td>{p.id}</td>
                      <td>{p.nik}</td>
                      <td className="fw-bold text-gray-900">{p.nama}</td>
                      <td><JK jk={p.jk} /></td>
                      <td><span className="badge badge-light-primary fs-8 py-2 px-3">{p.kategori ?? "-"}</span></td>
                      <td className="text-end">
                        <button type="button" onClick={() => keluarkan(p)} className="btn btn-sm btn-light-danger d-inline-flex align-items-center gap-2">
                          <UserMinus size={15} /> Keluarkan
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {dipilih.length > 0 && (
        <div className="position-fixed bottom-0 start-50 translate-middle-x mb-6 card shadow"
          style={{ zIndex: 1080, width: "min(560px, calc(100% - 2rem))" }}>
          <div className="card-body d-flex align-items-center justify-content-between gap-3 py-4">
            <span className="fs-7 text-gray-600"><b className="text-gray-900">{dipilih.length}</b> peserta dipilih</span>
            <div className="d-flex gap-2">
              <button type="button" onClick={() => setDipilih([])} className="btn btn-sm btn-light">Batal</button>
              <button type="button" onClick={daftarkan} disabled={penuh} className="btn btn-sm btn-success d-inline-flex align-items-center gap-2">
                <CheckCircle2 size={16} /> Daftarkan
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
