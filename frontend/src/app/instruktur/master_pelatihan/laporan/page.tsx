"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  Award,
  BarChart3,
  BookOpen,
  Building2,
  CheckCircle2,
  FileQuestion,
  LoaderCircle,
  RefreshCw,
  Users,
  X,
  XCircle,
} from "lucide-react";
import { useCrudNotification } from "@/components/CrudNotification";
import HeaderHalaman from "@/components/instruktur/HeaderHalaman";
import {
  getLaporanPelatihan,
  getLaporanUjian,
  type LaporanPelatihan,
  type LaporanUjian,
  type LaporanUjianDetail,
} from "../api";

const nilai = (value: number | null) =>
  value === null ? "—" : value.toFixed(1).replace(".", ",");

export default function LaporanPelatihanPage() {
  const { showNotification } = useCrudNotification();
  const [data, setData] = useState<LaporanPelatihan | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [detail, setDetail] = useState<LaporanUjianDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState("");

  const muat = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await getLaporanPelatihan();
      setData(res.data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Laporan pelatihan gagal dimuat.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let aktif = true;
    void Promise.resolve().then(async () => {
      if (!aktif) return;
      setLoading(true);
      try {
        const res = await getLaporanPelatihan();
        if (aktif) setData(res.data);
      } catch (e) {
        if (aktif) setError(e instanceof Error ? e.message : "Laporan pelatihan gagal dimuat.");
      } finally {
        if (aktif) setLoading(false);
      }
    });
    return () => {
      aktif = false;
    };
  }, []);

  const bukaDetail = async (ujian: LaporanUjian) => {
    setDetailLoading(true);
    setDetailError("");
    setDetail({
      ujian: {
        id: ujian.id,
        judul: ujian.judul,
        tipe: ujian.tipe,
        materi_id: ujian.materi_id,
        materi: ujian.materi,
      },
      hasil: [],
    });
    try {
      const res = await getLaporanUjian(ujian.id);
      setDetail(res.data);
    } catch (e) {
      const pesan = e instanceof Error ? e.message : "Detail ujian gagal dimuat.";
      setDetailError(pesan);
      showNotification({ type: "error", title: "Detail gagal dimuat", message: pesan });
    } finally {
      setDetailLoading(false);
    }
  };

  const ringkasan = data?.ringkasan;
  const kartu = [
    { label: "Materi", value: ringkasan?.jumlah_materi ?? 0, icon: BookOpen, tone: "orange" },
    { label: "Kelas", value: ringkasan?.jumlah_kelas ?? 0, icon: Building2, tone: "blue" },
    { label: "Peserta", value: ringkasan?.jumlah_peserta ?? 0, icon: Users, tone: "purple" },
    { label: "Hasil ujian", value: ringkasan?.jumlah_hasil ?? 0, icon: FileQuestion, tone: "green" },
    { label: "Rata-rata nilai", value: nilai(ringkasan?.rata_rata ?? null), icon: Award, tone: "amber" },
  ] as const;

  return (
    <>
      <HeaderHalaman
        icon={BarChart3}
        judul="Laporan Hasil Pelatihan"
        deskripsi="Rekap ujian dan materi hanya untuk kelas yang diampu oleh akun instruktur ini."
        kembali="/instruktur/master_pelatihan"
        aksi={
          <button
            type="button"
            onClick={() => void muat()}
            disabled={loading}
            className="btn btn-light fw-bold d-inline-flex align-items-center gap-2 text-orange-600 shadow-sm"
          >
            <RefreshCw size={16} className={loading ? "animate-spin" : ""} /> Muat ulang
          </button>
        }
      />

      {loading ? (
        <div className="card">
          <div className="card-body instruktur-loading" role="status">
            <span className="instruktur-spinner" aria-hidden="true" />
            <span className="fw-semibold text-gray-800">Memuat laporan…</span>
          </div>
        </div>
      ) : error ? (
        <div className="card border border-danger-subtle">
          <div className="card-body d-flex flex-column align-items-center gap-3 py-12 text-center" role="alert">
            <AlertCircle size={32} className="text-danger" />
            <p className="fs-5 fw-bold text-gray-900 mb-0">Laporan gagal dimuat</p>
            <p className="fs-7 text-danger mb-0">{error}</p>
            <button type="button" onClick={() => void muat()} className="btn btn-sm btn-primary mt-1">
              Coba lagi
            </button>
          </div>
        </div>
      ) : (
        data && (
          <div className="d-flex flex-column gap-5">
            <div className="row g-4">
              {kartu.map((item) => {
                const Icon = item.icon;
                return (
                  <div className="col-6 col-md-4 col-xl" key={item.label}>
                    <div className={`card instruktur-kpi-card tone-${item.tone} h-100`}>
                      <div className="card-body p-4">
                        <span className={`instruktur-kpi-icon tone-${item.tone} mb-3`} aria-hidden="true">
                          <Icon size={20} />
                        </span>
                        <strong className="d-block fs-2x fw-bold text-gray-900 lh-1 mb-1">
                          {item.value}
                        </strong>
                        <span className="d-block fs-7 fw-semibold text-gray-600">
                          {item.label}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <section className="card overflow-hidden">
              <div className="card-header d-flex align-items-center justify-content-start gap-3 py-4 px-5" style={{ background: "#fffaf5" }}>
                <span className="instruktur-kpi-icon tone-orange" style={{ width: 40, height: 40 }} aria-hidden="true">
                  <BookOpen size={19} />
                </span>
                <div>
                  <h2 className="fs-5 fw-bold text-gray-900 mb-0">Rekap per materi</h2>
                  <p className="fs-7 text-gray-500 mb-0">Kapasitas kelas dan hasil ujian untuk setiap materi.</p>
                </div>
              </div>

              <div className="card-body p-4">
                {data.materi.length === 0 ? (
                  <div className="d-flex flex-column align-items-center gap-3 py-10 text-center">
                    <span className="symbol symbol-60px symbol-circle">
                      <span className="symbol-label bg-light-primary text-primary">
                        <BookOpen size={24} />
                      </span>
                    </span>
                    <p className="fs-7 text-gray-500 mb-0">Belum ada data materi pada kelas Anda.</p>
                  </div>
                ) : (
                  <div className="table-responsive">
                    <table className="table align-middle" style={{ minWidth: 840 }}>
                      <thead>
                        <tr>
                          <th>Materi</th>
                          <th>Kelas</th>
                          <th>Peserta</th>
                          <th>Kapasitas</th>
                          <th>Sisa kursi</th>
                          <th>Ujian</th>
                          <th>Rata-rata</th>
                        </tr>
                      </thead>
                      <tbody>
                        {data.materi.map((item) => (
                          <tr key={item.materi_id}>
                            <td className="fw-bold text-gray-900">{item.nama_materi}</td>
                            <td className="text-gray-700">{item.jumlah_kelas}</td>
                            <td className="text-gray-700">{item.jumlah_peserta}</td>
                            <td className="text-gray-700">{item.kapasitas}</td>
                            <td>
                              <span className={`badge ${item.sisa_kapasitas > 0 ? "badge-light-success" : "badge-light-danger"} px-3 py-1`}>
                                {item.sisa_kapasitas}
                              </span>
                            </td>
                            <td className="text-gray-700">{item.jumlah_ujian}</td>
                            <td className="fw-bold text-gray-900">{nilai(item.rata_rata)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </section>

            <section className="card overflow-hidden">
              <div className="card-header d-flex align-items-center justify-content-start gap-3 py-4 px-5" style={{ background: "#fffaf5" }}>
                <span className="instruktur-kpi-icon tone-green" style={{ width: 40, height: 40 }} aria-hidden="true">
                  <FileQuestion size={19} />
                </span>
                <div>
                  <h2 className="fs-5 fw-bold text-gray-900 mb-0">Rekap hasil ujian</h2>
                  <p className="fs-7 text-gray-500 mb-0">Klik sebuah ujian untuk melihat nilai peserta.</p>
                </div>
              </div>

              <div className="card-body p-4">
                {data.ujian.length === 0 ? (
                  <div className="d-flex flex-column align-items-center gap-3 py-10 text-center">
                    <span className="symbol symbol-60px symbol-circle">
                      <span className="symbol-label bg-light-primary text-primary">
                        <FileQuestion size={24} />
                      </span>
                    </span>
                    <p className="fs-7 text-gray-500 mb-0">Belum ada ujian yang dijadwalkan pada kelas Anda.</p>
                  </div>
                ) : (
                  <div className="table-responsive">
                    <table className="table align-middle" style={{ minWidth: 900 }}>
                      <thead>
                        <tr>
                          <th>Ujian</th>
                          <th>Materi</th>
                          <th>Kelas</th>
                          <th>Peserta</th>
                          <th>Hasil</th>
                          <th>Rata-rata</th>
                          <th>Lulus</th>
                          <th>Belum lulus</th>
                          <th className="text-end">Aksi</th>
                        </tr>
                      </thead>
                      <tbody>
                        {data.ujian.map((item) => (
                          <tr key={item.id}>
                            <td>
                              <div className="fw-bold text-gray-900">{item.judul}</div>
                              <span className={`badge mt-1 fs-8 ${item.tipe === "pretest" ? "badge-light-info" : "badge-light-primary"}`}>
                                {item.tipe === "pretest" ? "Pretest" : "Posttest"}
                              </span>
                            </td>
                            <td className="text-gray-700">{item.materi ?? "-"}</td>
                            <td className="text-gray-700">{item.jumlah_kelas}</td>
                            <td className="text-gray-700">{item.jumlah_peserta}</td>
                            <td className="text-gray-700">{item.jumlah_hasil}</td>
                            <td className="fw-bold text-gray-900">{nilai(item.rata_rata)}</td>
                            <td className="fw-semibold text-success">{item.jumlah_lulus}</td>
                            <td className="fw-semibold text-danger">{item.jumlah_tidak_lulus}</td>
                            <td className="text-end">
                              <button
                                type="button"
                                onClick={() => void bukaDetail(item)}
                                className="btn btn-sm btn-light-primary fw-semibold"
                              >
                                Lihat peserta
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </section>
          </div>
        )
      )}

      {detail && (
        <div
          className="fixed inset-0 z-[1090] flex items-center justify-center bg-slate-900/45 p-4"
          role="presentation"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !detailLoading) setDetail(null);
          }}
        >
          <section role="dialog" aria-modal="true" aria-labelledby="detail-ujian-judul" className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-orange-100 p-5">
              <div>
                <h2 id="detail-ujian-judul" className="text-lg font-semibold text-slate-900">{detail.ujian.judul}</h2>
                <p className="mt-1 text-sm text-slate-500">
                  {detail.ujian.materi ?? "Materi belum dipilih"} · {detail.ujian.tipe === "pretest" ? "Pretest" : "Posttest"}
                </p>
              </div>
              <button type="button" onClick={() => setDetail(null)} aria-label="Tutup detail" className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100">
                <X size={18} />
              </button>
            </div>
            {detailLoading ? (
              <div className="flex items-center justify-center gap-2 py-16 text-sm text-slate-500" role="status">
                <LoaderCircle size={20} className="animate-spin text-orange-500" /> Memuat nilai peserta…
              </div>
            ) : detailError ? (
              <p role="alert" className="m-5 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{detailError}</p>
            ) : detail.hasil.length === 0 ? (
              <p className="py-16 text-center text-sm text-slate-500">Belum ada peserta yang mengumpulkan ujian ini.</p>
            ) : (
              <div className="p-4">
                <div className="table-responsive">
                  <table className="table align-middle" style={{ minWidth: 680 }}>
                    <thead>
                      <tr>
                        <th>Peserta</th>
                        <th>Kelas</th>
                        <th>Nilai</th>
                        <th>Status</th>
                        <th>Waktu selesai</th>
                      </tr>
                    </thead>
                    <tbody>
                      {detail.hasil.map((item) => (
                        <tr key={item.id}>
                          <td>
                            <div className="fw-bold text-gray-900">{item.nama_peserta}</div>
                            <div className="text-gray-500 fs-8 mt-1">ID {item.peserta_id}</div>
                          </td>
                          <td className="text-gray-700">{item.nama_kelas ?? "-"}</td>
                          <td className="fw-bold text-gray-900">{item.nilai}</td>
                          <td>
                            <span className={`badge d-inline-flex align-items-center gap-1 ${item.lulus ? "badge-light-success" : "badge-light-danger"}`}>
                              {item.lulus ? <CheckCircle2 size={13} /> : <XCircle size={13} />}
                              {item.lulus ? "Lulus" : "Belum lulus"}
                            </span>
                          </td>
                          <td className="text-gray-700">{new Date(item.waktu_selesai * 1000).toLocaleString("id-ID")}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </section>
        </div>
      )}
    </>
  );
}
