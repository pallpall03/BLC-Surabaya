"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  MapPin,
  Printer,
  RefreshCw,
  Search,
  SearchX,
  Users,
} from "lucide-react";
import HeaderHalaman from "@/components/instruktur/HeaderHalaman";
import { getPesertaRekap, type KelasDiikuti, type PesertaRekap } from "@/lib/api";

const persen = (hadir: number, total: number) =>
  total > 0 ? Math.round((hadir / total) * 100) : 0;

type BarisHadir = {
  key: string;
  peserta: PesertaRekap;
  kelas: KelasDiikuti | null;
};

export default function DaftarHadirPage() {
  const [data, setData] = useState<PesertaRekap[]>([]);
  const [cari, setCari] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [coba, setCoba] = useState(0);
  const permintaan = useRef(0);

  const muatData = useCallback(async () => {
    const idPermintaan = ++permintaan.current;
    setLoading(true);
    setError("");
    try {
      const res = await getPesertaRekap({ q: cari.trim() || undefined });
      if (idPermintaan === permintaan.current) setData(res.data ?? []);
    } catch (e) {
      if (idPermintaan === permintaan.current) {
        setError(e instanceof Error ? e.message : "Rekap kehadiran peserta gagal dimuat.");
        setData([]);
      }
    } finally {
      if (idPermintaan === permintaan.current) setLoading(false);
    }
  }, [cari]);

  useEffect(() => {
    const timer = setTimeout(() => void muatData(), 300);
    return () => clearTimeout(timer);
  }, [muatData, coba]);

  const ringkasan = useMemo(() => {
    const kelas = new Set<number>();
    data.forEach((peserta) => peserta.kelas.forEach((item) => kelas.add(item.id)));
    return {
      peserta: data.length,
      kelas: kelas.size,
      pertemuan: data.reduce((total, peserta) => total + peserta.total_pertemuan, 0),
      hadir: data.reduce((total, peserta) => total + peserta.total_hadir, 0),
    };
  }, [data]);

  const barisTabel: BarisHadir[] = useMemo(() => {
    const rows: BarisHadir[] = [];
    for (const peserta of data) {
      if (peserta.kelas.length === 0) {
        rows.push({ key: `p-${peserta.id}-empty`, peserta, kelas: null });
      } else {
        for (const kelas of peserta.kelas) {
          rows.push({ key: `p-${peserta.id}-k-${kelas.id}`, peserta, kelas });
        }
      }
    }
    return rows;
  }, [data]);

  const kpiCards = [
    {
      label: "Peserta",
      nilai: ringkasan.peserta,
      satuan: "orang",
      tone: "orange",
      icon: Users,
    },
    {
      label: "Kelas diikuti",
      nilai: ringkasan.kelas,
      satuan: "kelas",
      tone: "blue",
      icon: BookOpen,
    },
    {
      label: "Pertemuan tercatat",
      nilai: ringkasan.pertemuan,
      satuan: "pertemuan",
      tone: "amber",
      icon: CalendarDays,
    },
    {
      label: "Total hadir",
      nilai: ringkasan.hadir,
      satuan: "kehadiran",
      tone: "green",
      icon: CheckCircle2,
    },
  ] as const;

  return (
    <>
      <HeaderHalaman
        icon={ClipboardCheck}
        judul="Daftar Hadir Peserta"
        deskripsi="Lihat kelas yang diikuti setiap peserta beserta rekap kehadiran dari absensi kelas."
      />

      <section className="row g-5 g-xl-6 mb-6" aria-label="Ringkasan kehadiran peserta">
        {kpiCards.map(({ label, nilai, satuan, tone, icon: Icon }) => (
          <div className="col-sm-6 col-xl-3" key={label}>
            <div className={`card instruktur-kpi-card tone-${tone} h-100`}>
              <div className="card-body d-flex align-items-center gap-4 p-4">
                <span className={`instruktur-kpi-icon tone-${tone}`} aria-hidden="true">
                  <Icon size={22} />
                </span>
                <div className="min-w-0">
                  <span className="text-gray-600 fs-7 fw-semibold d-block">{label}</span>
                  <strong className="text-gray-900 fs-2x fw-bold lh-1 d-block my-1">
                    {nilai}
                  </strong>
                  <span className="text-gray-500 fs-8">{satuan}</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </section>

      <section className="card print:border-0 print:shadow-none">
        <div className="card-header border-0 pt-5 pb-3 d-flex flex-wrap align-items-center justify-content-between gap-3 print:hidden">
          <div className="d-flex align-items-center position-relative flex-grow-1" style={{ maxWidth: 360 }}>
            <Search
              size={17}
              className="position-absolute ms-4 text-gray-500"
              style={{ pointerEvents: "none" }}
            />
            <input
              type="search"
              value={cari}
              onChange={(event) => setCari(event.target.value)}
              placeholder="Cari nama, NIK, atau kelas"
              aria-label="Cari peserta atau kelas"
              className="form-control form-control-solid ps-12"
            />
          </div>

          <div className="d-flex align-items-center gap-2">
            <button
              type="button"
              onClick={() => setCoba((nilai) => nilai + 1)}
              className="btn btn-sm btn-light d-inline-flex align-items-center gap-2"
            >
              <RefreshCw size={15} /> Muat ulang
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              disabled={loading || data.length === 0}
              className="btn btn-sm btn-primary d-inline-flex align-items-center gap-2"
            >
              <Printer size={15} /> Cetak
            </button>
          </div>
        </div>

        <div className="card-body pt-2" aria-busy={loading}>
          {loading ? (
            <div className="instruktur-loading" role="status">
              <span className="instruktur-spinner" aria-hidden="true" />
              <span className="fw-semibold text-gray-800">Memuat rekap kehadiran peserta…</span>
            </div>
          ) : error ? (
            <div className="d-flex flex-column align-items-center gap-3 text-center py-12" role="alert">
              <SearchX size={34} className="text-danger" />
              <p className="fs-5 fw-bold text-gray-900 mb-0">Rekap kehadiran belum dapat dimuat</p>
              <p className="fs-7 text-gray-500 mb-0" style={{ maxWidth: 420 }}>{error}</p>
              <button
                type="button"
                onClick={() => setCoba((nilai) => nilai + 1)}
                className="btn btn-sm btn-primary mt-1"
              >
                Coba lagi
              </button>
            </div>
          ) : barisTabel.length === 0 ? (
            <div className="d-flex flex-column align-items-center gap-3 text-center py-15">
              <span className="symbol symbol-80px symbol-circle">
                <span className="symbol-label bg-light-primary text-primary">
                  <Users size={32} />
                </span>
              </span>
              <p className="fs-5 fw-bold text-gray-900 mb-0">
                {cari.trim()
                  ? "Peserta atau kelas tidak ditemukan"
                  : "Belum ada peserta yang mengikuti kelas"}
              </p>
              <p className="fs-7 text-gray-500 mb-0">
                {cari.trim()
                  ? "Ubah kata kunci pencarian."
                  : "Tambahkan peserta ke kelas melalui menu Daftar Kelas."}
              </p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table align-middle" style={{ minWidth: 920 }}>
                <thead>
                  <tr>
                    <th scope="col" style={{ width: "22%" }}>Peserta</th>
                    <th scope="col" style={{ width: "16%" }}>BLC</th>
                    <th scope="col" style={{ width: "22%" }}>Kelas &amp; Materi</th>
                    <th scope="col" style={{ width: "18%" }}>Jadwal / Sesi</th>
                    <th scope="col" style={{ width: "11%" }} className="text-center">Kehadiran</th>
                    <th scope="col" style={{ width: "11%" }} className="text-center">Persentase</th>
                  </tr>
                </thead>
                <tbody>
                  {barisTabel.map(({ key, peserta, kelas }) => {
                    const nilai = kelas
                      ? persen(kelas.total_hadir, kelas.total_pertemuan)
                      : 0;
                    const badgeTone =
                      nilai >= 80
                        ? "badge-light-success"
                        : nilai >= 60
                          ? "badge-light-warning"
                          : "badge-light-danger";

                    return (
                      <tr key={key}>
                        <td>
                          <div className="fw-bold text-gray-900">{peserta.nama}</div>
                          <div className="text-gray-500 fs-8 mt-1">
                            NIK {peserta.nik || "-"}
                            {peserta.tervalidasi && (
                              <span className="badge badge-light-success ms-2 px-2 py-1 fs-8">
                                Tervalidasi
                              </span>
                            )}
                          </div>
                        </td>
                        <td>
                          <span className="d-inline-flex align-items-center gap-1 text-gray-700 fw-semibold fs-7">
                            <MapPin size={14} className="text-primary flex-shrink-0" />
                            <span>{peserta.blc || "-"}</span>
                          </span>
                        </td>
                        <td>
                          {kelas ? (
                            <>
                              <div className="fw-bold text-gray-900">{kelas.nama_kelas}</div>
                              <div className="text-gray-500 fs-8 mt-1">
                                {kelas.materi || "Materi belum diisi"}
                              </div>
                            </>
                          ) : (
                            <span className="text-muted fs-7">Belum mengikuti kelas</span>
                          )}
                        </td>
                        <td>
                          {kelas ? (
                            <>
                              <span className="badge badge-light-primary fs-8 mb-1">
                                Sesi {kelas.sesi ?? "-"}
                                {kelas.waktu_sesi ? ` · ${kelas.waktu_sesi}` : ""}
                              </span>
                              <div className="text-gray-600 fs-8">
                                {kelas.hari.length > 0 ? kelas.hari.join(", ") : "Jadwal belum diisi"}
                              </div>
                            </>
                          ) : (
                            "-"
                          )}
                        </td>
                        <td className="text-center">
                          {kelas && kelas.total_pertemuan > 0 ? (
                            <span className="fw-bold text-gray-900">
                              {kelas.total_hadir} / {kelas.total_pertemuan}
                            </span>
                          ) : (
                            <span className="text-muted fs-8">Belum ada</span>
                          )}
                        </td>
                        <td className="text-center">
                          {kelas && kelas.total_pertemuan > 0 ? (
                            <span className={`badge ${badgeTone} fw-bold px-3 py-2`}>
                              {nilai}%
                            </span>
                          ) : (
                            <span className="text-muted">-</span>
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
      </section>
    </>
  );
}
