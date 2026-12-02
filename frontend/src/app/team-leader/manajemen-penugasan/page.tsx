
"use client";

import { useEffect, useMemo, useState } from "react";

// ======================================================
// BAGIAN 1: TIPE DATA HISTORI PERPINDAHAN
// ======================================================

type HistoriPerpindahan = {
  id: number;
  nama: string;
  dari: string;
  ke: string;
  tanggal: string;
};

// ======================================================
// BAGIAN 2: DATA SEMENTARA FRONTEND
// ======================================================

const DATA_AWAL: HistoriPerpindahan[] = [
  {
    id: 1,
    nama: "Andi Saputra",
    dari: "BLC A",
    ke: "BLC B",
    tanggal: "2026-11-20",
  },
  {
    id: 2,
    nama: "Budi Santoso",
    dari: "BLC C",
    ke: "BLC A",
    tanggal: "2026-11-21",
  },
  {
    id: 3,
    nama: "Citra Amelia",
    dari: "BLC B",
    ke: "BLC D",
    tanggal: "2026-11-22",
  },
];

const DAFTAR_ANGGOTA = [
  "Andi Saputra",
  "Budi Santoso",
  "Citra Amelia",
  "Dewi Anggraini",
];

const DAFTAR_BLC = ["BLC A", "BLC B", "BLC C", "BLC D"];

const STORAGE_KEY = "blc-histori-perpindahan";

// ======================================================
// BAGIAN 3: HALAMAN HISTORI PERPINDAHAN
// ======================================================

export default function HistoriPerpindahanPage() {
  const [histori, setHistori] =
    useState<HistoriPerpindahan[]>(DATA_AWAL);

  const [kataKunci, setKataKunci] = useState("");
  const [modalTerbuka, setModalTerbuka] = useState(false);
  const [sudahDimuat, setSudahDimuat] = useState(false);

  // ======================================================
  // BAGIAN 4: FORM TAMBAH HISTORI
  // ======================================================

  const [form, setForm] = useState({
    nama: "",
    dari: "",
    ke: "",
    tanggal: new Date().toISOString().split("T")[0],
  });

  // ======================================================
  // BAGIAN 5: MEMUAT DAN MENYIMPAN DATA FRONTEND
  // ======================================================

  useEffect(() => {
    const dataTersimpan = localStorage.getItem(STORAGE_KEY);

    if (dataTersimpan) {
      try {
        setHistori(JSON.parse(dataTersimpan));
      } catch {
        setHistori(DATA_AWAL);
      }
    }

    setSudahDimuat(true);
  }, []);

  useEffect(() => {
    if (sudahDimuat) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(histori));
    }
  }, [histori, sudahDimuat]);

  // ======================================================
  // BAGIAN 6: PENCARIAN HISTORI
  // ======================================================

  const historiTerfilter = useMemo(() => {
    return histori.filter((item) =>
      item.nama.toLowerCase().includes(kataKunci.toLowerCase())
    );
  }, [histori, kataKunci]);

  // ======================================================
  // BAGIAN 7: FORMAT TANGGAL
  // ======================================================

  const formatTanggal = (tanggal: string) => {
    return new Date(tanggal + "T00:00:00").toLocaleDateString(
      "id-ID",
      {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }
    );
  };

  // ======================================================
  // BAGIAN 8: RESET FORM
  // ======================================================

  const resetForm = () => {
    setForm({
      nama: "",
      dari: "",
      ke: "",
      tanggal: new Date().toISOString().split("T")[0],
    });
  };

  // ======================================================
  // BAGIAN 9: SIMPAN HISTORI PERPINDAHAN
  // ======================================================

  const simpanHistori = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!form.nama || !form.dari || !form.ke || !form.tanggal) {
      alert("Lengkapi semua data terlebih dahulu.");
      return;
    }

    if (form.dari === form.ke) {
      alert("BLC asal dan BLC tujuan tidak boleh sama.");
      return;
    }

    const dataBaru: HistoriPerpindahan = {
      id: Date.now(),
      nama: form.nama,
      dari: form.dari,
      ke: form.ke,
      tanggal: form.tanggal,
    };

    setHistori((prev) => [dataBaru, ...prev]);

    resetForm();
    setModalTerbuka(false);
  };

  // ======================================================
  // BAGIAN 10: HAPUS HISTORI
  // ======================================================

  const hapusHistori = (id: number) => {
    const konfirmasi = window.confirm(
      "Apakah kamu yakin ingin menghapus histori perpindahan ini?"
    );

    if (!konfirmasi) return;

    setHistori((prev) => prev.filter((item) => item.id !== id));
  };

  // ======================================================
  // BAGIAN 11: TAMPILAN HALAMAN
  // ======================================================

  return (
    <div className="container-fluid py-4">

      {/* BAGIAN HEADER HALAMAN */}
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h2 className="fw-bold mb-1">
            Histori Perpindahan Anggota
          </h2>

          <p className="text-muted mb-0">
            Catatan riwayat perpindahan anggota antar lokasi BLC.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={() => setModalTerbuka(true)}
        >
          <i className="bi bi-plus-lg me-2"></i>
          Tambah Histori
        </button>
      </div>

      {/* BAGIAN RINGKASAN */}
      <div className="row g-3 mb-4">

        <div className="col-md-6">
          <div className="card card-flush h-100">
            <div className="card-body d-flex align-items-center gap-3">
              <div className="symbol symbol-50px">
                <div className="symbol-label bg-light-primary">
                  <i className="bi bi-arrow-left-right fs-2 text-primary"></i>
                </div>
              </div>

              <div>
                <div className="text-muted fs-7">
                  Total Perpindahan
                </div>
                <div className="fs-2 fw-bold">
                  {histori.length}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="col-md-6">
          <div className="card card-flush h-100">
            <div className="card-body d-flex align-items-center gap-3">
              <div className="symbol symbol-50px">
                <div className="symbol-label bg-light-success">
                  <i className="bi bi-geo-alt fs-2 text-success"></i>
                </div>
              </div>

              <div>
                <div className="text-muted fs-7">
                  Lokasi BLC Terlibat
                </div>
                <div className="fs-2 fw-bold">
                  {new Set(
                    histori.flatMap((item) => [item.dari, item.ke])
                  ).size}
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* BAGIAN TABEL HISTORI */}
      <div className="card">

        {/* HEADER TABEL DAN PENCARIAN */}
        <div className="card-header border-0 pt-5">
          <div className="card-title">
            <h3 className="fw-bold mb-0">
              Daftar Histori Perpindahan
            </h3>
          </div>

          <div className="card-toolbar">
            <div className="position-relative">
              <i className="bi bi-search position-absolute top-50 translate-middle-y ms-4 text-muted"></i>

              <input
                type="text"
                className="form-control form-control-solid ps-12"
                placeholder="Cari nama anggota..."
                value={kataKunci}
                onChange={(e) => setKataKunci(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* ISI TABEL */}
        <div className="card-body pt-3">
          <div className="table-responsive">
            <table className="table table-row-bordered align-middle gy-4">
              <thead>
                <tr className="text-muted fw-bold fs-7 text-uppercase">
                  <th className="min-w-50px">No.</th>
                  <th className="min-w-200px">Nama Anggota</th>
                  <th className="min-w-150px">Dari BLC</th>
                  <th className="min-w-150px">Sampai BLC</th>
                  <th className="min-w-150px">Tanggal Perpindahan</th>
                  <th className="text-end min-w-80px">Aksi</th>
                </tr>
              </thead>

              <tbody>
                {historiTerfilter.length > 0 ? (
                  historiTerfilter.map((item, index) => (
                    <tr key={item.id}>
                      <td className="text-muted">
                        {index + 1}
                      </td>

                      <td>
                        <span className="fw-bold text-gray-800">
                          {item.nama}
                        </span>
                      </td>

                      <td>
                        <span className="badge badge-light-primary fs-7">
                          {item.dari}
                        </span>
                      </td>

                      <td>
                        <div className="d-flex align-items-center gap-2">
                          <i className="bi bi-arrow-right text-muted"></i>
                          <span className="badge badge-light-success fs-7">
                            {item.ke}
                          </span>
                        </div>
                      </td>

                      <td className="text-gray-700">
                        {formatTanggal(item.tanggal)}
                      </td>

                      <td className="text-end">
                        <button
                          type="button"
                          className="btn btn-sm btn-light-danger"
                          title="Hapus histori"
                          onClick={() => hapusHistori(item.id)}
                        >
                          <i className="bi bi-trash"></i>
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="text-center py-10">
                      <div className="text-muted">
                        <i className="bi bi-inbox fs-2x d-block mb-3"></i>
                        {kataKunci
                          ? "Histori perpindahan tidak ditemukan."
                          : "Belum ada histori perpindahan."}
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* INFORMASI JUMLAH DATA */}
          <div className="text-muted fs-7 mt-3">
            Menampilkan {historiTerfilter.length} dari {histori.length} histori perpindahan.
          </div>
        </div>
      </div>

      {/* ================================================== */}
      {/* BAGIAN MODAL TAMBAH HISTORI PERPINDAHAN */}
      {/* ================================================== */}

      {modalTerbuka && (
        <div
          className="modal d-block"
          tabIndex={-1}
          style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setModalTerbuka(false);
              resetForm();
            }
          }}
        >
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">

              {/* HEADER MODAL */}
              <div className="modal-header">
                <div>
                  <h3 className="modal-title fw-bold">
                    Tambah Histori Perpindahan
                  </h3>

                  <div className="text-muted fs-7 mt-1">
                    Masukkan informasi perpindahan anggota.
                  </div>
                </div>

                <button
                  type="button"
                  className="btn btn-sm btn-icon btn-light"
                  onClick={() => {
                    setModalTerbuka(false);
                    resetForm();
                  }}
                >
                  <i className="bi bi-x-lg"></i>
                </button>
              </div>

              {/* FORM MODAL */}
              <form onSubmit={simpanHistori}>
                <div className="modal-body">

                  {/* PILIH NAMA ANGGOTA */}
                  <div className="mb-4">
                    <label className="form-label fw-semibold">
                      Nama Anggota
                    </label>

                    <select
                      className="form-select form-select-solid"
                      value={form.nama}
                      onChange={(e) =>
                        setForm({ ...form, nama: e.target.value })
                      }
                      required
                    >
                      <option value="">Pilih anggota</option>

                      {DAFTAR_ANGGOTA.map((nama) => (
                        <option key={nama} value={nama}>
                          {nama}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* PILIH BLC ASAL */}
                  <div className="mb-4">
                    <label className="form-label fw-semibold">
                      Dari BLC
                    </label>

                    <select
                      className="form-select form-select-solid"
                      value={form.dari}
                      onChange={(e) =>
                        setForm({ ...form, dari: e.target.value })
                      }
                      required
                    >
                      <option value="">Pilih BLC asal</option>

                      {DAFTAR_BLC.map((blc) => (
                        <option key={blc} value={blc}>
                          {blc}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* PILIH BLC TUJUAN */}
                  <div className="mb-4">
                    <label className="form-label fw-semibold">
                      Sampai BLC
                    </label>

                    <select
                      className="form-select form-select-solid"
                      value={form.ke}
                      onChange={(e) =>
                        setForm({ ...form, ke: e.target.value })
                      }
                      required
                    >
                      <option value="">Pilih BLC tujuan</option>

                      {DAFTAR_BLC.map((blc) => (
                        <option
                          key={blc}
                          value={blc}
                          disabled={blc === form.dari}
                        >
                          {blc}
                        </option>
                      ))}
                    </select>

                    {form.dari && (
                      <div className="text-muted fs-7 mt-2">
                        BLC tujuan harus berbeda dari BLC asal.
                      </div>
                    )}
                  </div>

                  {/* TANGGAL PERPINDAHAN */}
                  <div className="mb-2">
                    <label className="form-label fw-semibold">
                      Tanggal Perpindahan
                    </label>

                    <input
                      type="date"
                      className="form-control form-control-solid"
                      value={form.tanggal}
                      onChange={(e) =>
                        setForm({ ...form, tanggal: e.target.value })
                      }
                      required
                    />
                  </div>

                </div>

                {/* FOOTER MODAL */}
                <div className="modal-footer">
                  <button
                    type="button"
                    className="btn btn-light"
                    onClick={() => {
                      setModalTerbuka(false);
                      resetForm();
                    }}
                  >
                    Batal
                  </button>

                  <button
                    type="submit"
                    className="btn btn-primary"
                  >
                    <i className="bi bi-check-lg me-2"></i>
                    Simpan Histori
                  </button>
                </div>
              </form>

            </div>
          </div>
        </div>
      )}

    </div>
  );
}
