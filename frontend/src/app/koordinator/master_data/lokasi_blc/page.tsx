"use client";

import { type FormEvent, useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Home,
  MapPin,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { useCrudNotification } from "@/components/CrudNotification";

type LokasiItem = {
  id: number;
  nama: string;
  alamat: string;
  aktif: boolean;
};

const DATA_LOKASI: LokasiItem[] = [
  { id: 1, nama: "Ujung", alamat: "Jl. Sawahpulo SR (Kelurahan Ujung) Surabaya", aktif: false },
  { id: 2, nama: "Wiyung", alamat: "Jl. Raya Menganti - Wiyung (Kecamatan Wiyung) Surabaya", aktif: true },
  { id: 3, nama: "Wonorejo Rungkut", alamat: "Jl. Raya Wonorejo Rungkut (Kelurahan Wonorejo) Surabaya", aktif: false },
  { id: 4, nama: "Banyu Urip", alamat: "Jl. Banyu Urip Kidul IV / No. 39 (Kelurahan Banyu Urip) Surabaya", aktif: false },
  { id: 5, nama: "Wonorejo", alamat: "Jl. Raya Wonorejo Rungkut Blok WE, Lantai Dasar (Rusun Wonorejo) Surabaya", aktif: true },
  { id: 6, nama: "Keputih", alamat: "Jl. Keputih Tegal Bhakti II No. 94 - 96 (Rusun Keputih Blok B Lantai Dasar) Surabaya", aktif: true },
  { id: 7, nama: "Tambakwedi", alamat: "Jl. Tambak Wedi, Kec. Kenjeran - Surabaya (Rusun Tambakwedi) Surabaya", aktif: true },
  { id: 8, nama: "Gunung Anyar", alamat: "Jl. Gunung Anyar Timur No. 62 (Kecamatan Gunung Anyar) Surabaya", aktif: false },
  { id: 9, nama: "Kupang Gunung", alamat: "Jl. Kupang Gunung No. 20 - 22 (Eks. Wisma Barbara) Surabaya", aktif: false },
  { id: 10, nama: "Bulak", alamat: "Jl. Kyai Tambak Deres No. 252 (Kecamatan Bulak) Surabaya", aktif: false },
];

export default function LokasiBlcPage() {
  const { showNotification } = useCrudNotification();
  const [lokasiList, setLokasiList] = useState<LokasiItem[]>(DATA_LOKASI);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [nama, setNama] = useState("");
  const [alamat, setAlamat] = useState("");
  const [aktif, setAktif] = useState(true);
  const [formError, setFormError] = useState("");

  const [deleteTarget, setDeleteTarget] = useState<LokasiItem | null>(null);

  useEffect(() => {
    if (!formOpen && !deleteTarget) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setFormOpen(false);
        setDeleteTarget(null);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [formOpen, deleteTarget]);

  const filteredItems = useMemo(() => {
    const keyword = query.trim().toLocaleLowerCase("id");
    if (!keyword) return lokasiList;
    return lokasiList.filter((item) => (
      `${item.nama} ${item.alamat}`.toLocaleLowerCase("id").includes(keyword)
    ));
  }, [lokasiList, query]);

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const startIndex = (currentPage - 1) * pageSize;
  const visibleItems = filteredItems.slice(startIndex, startIndex + pageSize);
  const showingStart = filteredItems.length ? startIndex + 1 : 0;
  const showingEnd = Math.min(startIndex + pageSize, filteredItems.length);
  const jumlahAktif = lokasiList.filter((item) => item.aktif).length;
  const jumlahNonAktif = lokasiList.length - jumlahAktif;

  const resetForm = () => {
    setEditingId(null);
    setNama("");
    setAlamat("");
    setAktif(true);
    setFormError("");
  };

  const openCreate = () => {
    resetForm();
    setFormOpen(true);
  };

  const openEdit = (item: LokasiItem) => {
    setEditingId(item.id);
    setNama(item.nama);
    setAlamat(item.alamat);
    setAktif(item.aktif);
    setFormError("");
    setFormOpen(true);
  };

  const simpanLokasi = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const namaBersih = nama.trim();
    const alamatBersih = alamat.trim();

    if (!namaBersih) {
      setFormError("Nama BLC wajib diisi.");
      showNotification({ type: "error", title: "Lokasi gagal disimpan", message: "Nama BLC wajib diisi." });
      return;
    }
    if (!alamatBersih) {
      setFormError("Alamat BLC wajib diisi.");
      showNotification({ type: "error", title: "Lokasi gagal disimpan", message: "Alamat BLC wajib diisi." });
      return;
    }
    const duplikat = lokasiList.some((item) => (
      item.nama.toLocaleLowerCase("id") === namaBersih.toLocaleLowerCase("id") && item.id !== editingId
    ));
    if (duplikat) {
      setFormError("Nama BLC sudah digunakan. Pilih nama lain.");
      showNotification({ type: "error", title: "Lokasi gagal disimpan", message: "Nama BLC sudah digunakan. Pilih nama lain." });
      return;
    }

    if (editingId) {
      setLokasiList((items) => items.map((item) => (
        item.id === editingId ? { ...item, nama: namaBersih, alamat: alamatBersih, aktif } : item
      )));
      showNotification({ type: "success", title: "Lokasi diperbarui", message: `Data BLC ${namaBersih} berhasil diperbarui.` });
    } else {
      setLokasiList((items) => [
        {
          id: Math.max(0, ...items.map((item) => item.id)) + 1,
          nama: namaBersih,
          alamat: alamatBersih,
          aktif,
        },
        ...items,
      ]);
      showNotification({ type: "success", title: "Lokasi ditambahkan", message: `BLC ${namaBersih} berhasil ditambahkan.` });
    }
    setFormOpen(false);
  };

  const hapusLokasi = () => {
    if (!deleteTarget) return;
    setLokasiList((items) => items.filter((item) => item.id !== deleteTarget.id));
    showNotification({ type: "success", title: "Lokasi dihapus", message: `Data BLC ${deleteTarget.nama} berhasil dihapus.` });
    setDeleteTarget(null);
  };

  return (
    <main className="lokasiblc-page">
      <section className="materi-page-header lokasiblc-page-header">
        <div className="d-flex flex-column flex-lg-row align-items-lg-center justify-content-between gap-4">
          <div>
            <div className="materi-breadcrumb d-flex align-items-center gap-2 fs-7 fw-semibold mb-2">
              <Home size={14} /><span>Master Data</span><ChevronRight size={14} /><span>Manajemen Lokasi BLC</span>
            </div>
            <h1 className="fs-2 fw-bolder mb-2">Manajemen Lokasi BLC</h1>
            <p className="mb-0 text-white text-opacity-75">Kelola daftar BLC Area, alamat, dan status lokasi.</p>
          </div>
          <span className="symbol symbol-55px flex-shrink-0" aria-hidden="true">
            <span className="symbol-label bg-white bg-opacity-15 text-white"><MapPin size={27} /></span>
          </span>
        </div>
      </section>

      <section className="row g-4 mt-1" aria-label="Ringkasan lokasi BLC">
        <div className="col-12 col-sm-6 col-xl-4">
          <div className="card materi-stat-card lokasiblc-stat-card h-100">
            <div className="card-body d-flex align-items-center gap-3 p-4">
              <span className="symbol symbol-45px flex-shrink-0"><span className="symbol-label bg-blue-100 text-blue-600"><MapPin size={22} /></span></span>
              <div><span className="text-muted fs-7 fw-semibold d-block mb-1">Total lokasi BLC</span><strong className="text-gray-900 fs-2 fw-bolder">{lokasiList.length}</strong></div>
            </div>
          </div>
        </div>
        <div className="col-12 col-sm-6 col-xl-4">
          <div className="card materi-stat-card lokasiblc-stat-card h-100">
            <div className="card-body d-flex align-items-center gap-3 p-4">
              <span className="symbol symbol-45px flex-shrink-0"><span className="symbol-label bg-blue-100 text-blue-600"><CheckCircle2 size={22} /></span></span>
              <div><span className="text-muted fs-7 fw-semibold d-block mb-1">Lokasi aktif</span><strong className="text-gray-900 fs-2 fw-bolder">{jumlahAktif}</strong></div>
            </div>
          </div>
        </div>
        <div className="col-12 col-sm-6 col-xl-4">
          <div className="card materi-stat-card lokasiblc-stat-card h-100">
            <div className="card-body d-flex align-items-center gap-3 p-4">
              <span className="symbol symbol-45px flex-shrink-0"><span className="symbol-label bg-orange-100 text-orange-600"><MapPin size={22} /></span></span>
              <div><span className="text-muted fs-7 fw-semibold d-block mb-1">Lokasi non-aktif</span><strong className="text-gray-900 fs-2 fw-bolder">{jumlahNonAktif}</strong></div>
            </div>
          </div>
        </div>
      </section>

      <section className="card kategori-table-card lokasiblc-table-card mt-4" aria-labelledby="lokasiblc-table-title">
        <div className="card-header d-flex flex-column flex-xl-row align-items-xl-center justify-content-between gap-3 py-4 px-4 px-lg-5">
          <div className="d-flex align-items-center gap-3">
            <span className="symbol symbol-40px">
              <span className="symbol-label bg-orange-100 text-orange-600"><MapPin size={20} /></span>
            </span>
            <div>
              <h2 id="lokasiblc-table-title" className="fs-5 fw-bold text-gray-900 mb-1">Daftar BLC Area</h2>
              <p className="text-muted fs-7 mb-0">Daftar lokasi pelatihan BLC beserta status aktifnya.</p>
            </div>
          </div>
          <div className="d-flex flex-column flex-sm-row align-items-stretch align-items-sm-center gap-3 w-100 w-xl-auto">
            <div className="position-relative materi-search flex-grow-1" style={{ minWidth: 240 }}>
              <Search size={17} className="position-absolute text-gray-400" style={{ left: 13, top: 10, zIndex: 2 }} />
              <input
                type="search"
                className="form-control form-control-sm"
                style={{ paddingLeft: 38 }}
                placeholder="Cari nama BLC atau alamat…"
                aria-label="Cari lokasi BLC"
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setPage(1);
                }}
              />
            </div>
            <button type="button" className="btn btn-primary d-inline-flex align-items-center justify-content-center gap-2 flex-shrink-0" onClick={openCreate}>
              <Plus size={16} /> Tambah Lokasi
            </button>
          </div>
        </div>

        <div className="card-body p-4">
          <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3 mb-4">
            <div className="d-flex align-items-center gap-2 text-gray-700 fs-7">
              <label htmlFor="lokasiblc-page-size">Show</label>
              <select
                id="lokasiblc-page-size"
                className="form-select form-select-sm"
                style={{ width: 76 }}
                value={pageSize}
                onChange={(event) => {
                  setPageSize(Number(event.target.value));
                  setPage(1);
                }}
              >
                <option value={5}>5</option>
                <option value={10}>10</option>
                <option value={25}>25</option>
              </select>
              <span>entries</span>
            </div>
            <span className="text-muted fs-7">Menampilkan <strong className="text-gray-900">{filteredItems.length}</strong> dari {lokasiList.length} lokasi BLC</span>
          </div>

          <div className="table-responsive">
            <table className="table align-middle materi-table lokasiblc-table">
              <caption className="visually-hidden">Daftar lokasi BLC Area</caption>
              <thead>
                <tr>
                  <th scope="col" style={{ width: 64 }}>No.</th>
                  <th scope="col">Nama BLC</th>
                  <th scope="col">Alamat</th>
                  <th scope="col" style={{ width: 110 }}>Status</th>
                  <th scope="col" style={{ width: 170 }} className="text-end">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {visibleItems.map((item, index) => (
                  <tr key={item.id}>
                    <td><span className="materi-number">{startIndex + index + 1}</span></td>
                    <td>
                      <div className="d-flex align-items-center gap-2">
                        <span className="lokasiblc-pin"><MapPin size={17} /></span>
                        <span className="lokasiblc-name">{item.nama}</span>
                      </div>
                    </td>
                    <td><span className="lokasiblc-address">{item.alamat}</span></td>
                    <td>
                      <span className={`lokasiblc-status-badge ${item.aktif ? "aktif" : "non-aktif"}`}>
                        {item.aktif ? "AKTIF" : "NON-AKTIF"}
                      </span>
                    </td>
                    <td className="text-end">
                      <div className="d-flex justify-content-end gap-2 flex-wrap">
                        <button type="button" className="kategori-action-btn edit" onClick={() => openEdit(item)} aria-label={`Ubah ${item.nama}`}>
                          <Pencil size={13} /> Ubah
                        </button>
                        <button type="button" className="kategori-action-btn delete" onClick={() => setDeleteTarget(item)} aria-label={`Hapus ${item.nama}`}>
                          <Trash2 size={13} /> Hapus
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {!visibleItems.length && (
                  <tr>
                    <td colSpan={5}>
                      <div className="text-center py-8">
                        <Search size={28} className="text-gray-400 mb-3" />
                        <h3 className="fs-6 fw-bold text-gray-900">Data tidak ditemukan</h3>
                        <p className="text-muted fs-7 mb-3">Coba gunakan kata kunci lain.</p>
                        <button type="button" className="btn btn-sm btn-light" onClick={() => { setQuery(""); setPage(1); }}><RotateCcw size={14} /> Reset pencarian</button>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card-footer d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-3 px-4 px-lg-5 py-3">
          <span className="text-muted fs-7">Showing {showingStart} to {showingEnd} of {filteredItems.length} entries</span>
          <nav className="kategori-pagination" aria-label="Pagination lokasi BLC">
            <button type="button" className="page-link" onClick={() => setPage((current) => Math.max(1, current - 1))} disabled={currentPage === 1}><ChevronLeft size={15} /> Previous</button>
            {Array.from({ length: totalPages }, (_, index) => index + 1).map((pageNumber) => (
              <button
                type="button"
                className={`page-link${pageNumber === currentPage ? " active" : ""}`}
                key={pageNumber}
                aria-current={pageNumber === currentPage ? "page" : undefined}
                onClick={() => setPage(pageNumber)}
              >
                {pageNumber}
              </button>
            ))}
            <button type="button" className="page-link" onClick={() => setPage((current) => Math.min(totalPages, current + 1))} disabled={currentPage === totalPages}>Next <ChevronRight size={15} /></button>
          </nav>
        </div>
      </section>

      {formOpen && (
        <div className="materi-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setFormOpen(false); }}>
          <section className="materi-modal lokasiblc-modal" role="dialog" aria-modal="true" aria-labelledby="lokasiblc-form-title">
            <div className="materi-modal-header d-flex align-items-start justify-content-between gap-3">
              <div>
                <p className="text-white text-opacity-75 fs-7 mb-1">Lokasi BLC</p>
                <h2 id="lokasiblc-form-title" className="fs-4 fw-bold mb-0">{editingId ? "Ubah Lokasi BLC" : "Tambah Lokasi BLC"}</h2>
              </div>
              <button type="button" className="materi-modal-close" aria-label="Tutup formulir" onClick={() => setFormOpen(false)} autoFocus><X size={19} /></button>
            </div>

            <form onSubmit={simpanLokasi} noValidate>
              <div className="materi-modal-body">
                {formError && <div className="alert alert-danger py-2 fs-7" role="alert">{formError}</div>}

                <div className="mb-3">
                  <label htmlFor="lokasiblc-nama" className="form-label fw-semibold text-gray-800">Nama BLC <span className="text-danger">*</span></label>
                  <input
                    id="lokasiblc-nama"
                    className="form-control"
                    value={nama}
                    onChange={(event) => { setNama(event.target.value); setFormError(""); }}
                    placeholder="Contoh: Wiyung"
                    maxLength={100}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label htmlFor="lokasiblc-alamat" className="form-label fw-semibold text-gray-800">Alamat <span className="text-danger">*</span></label>
                  <textarea
                    id="lokasiblc-alamat"
                    className="form-control"
                    value={alamat}
                    onChange={(event) => { setAlamat(event.target.value); setFormError(""); }}
                    placeholder="Alamat lengkap BLC Area"
                    rows={3}
                    required
                  />
                </div>

                <div className="mb-1">
                  <label htmlFor="lokasiblc-aktif" className="form-label fw-semibold text-gray-800">Aktif</label>
                  <select id="lokasiblc-aktif" className="form-select" value={aktif ? "ya" : "tidak"} onChange={(event) => setAktif(event.target.value === "ya")}>
                    <option value="ya">Ya</option>
                    <option value="tidak">Tidak</option>
                  </select>
                </div>
              </div>
              <div className="d-flex justify-content-end gap-3 px-4 pb-4">
                <button type="button" className="btn btn-light" onClick={() => setFormOpen(false)}>Batal</button>
                <button type="submit" className="btn btn-primary d-inline-flex align-items-center gap-2"><CheckCircle2 size={16} /> Simpan</button>
              </div>
            </form>
          </section>
        </div>
      )}

      {deleteTarget && (
        <div className="materi-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setDeleteTarget(null); }}>
          <section className="materi-modal" style={{ maxWidth: 430 }} role="alertdialog" aria-modal="true" aria-labelledby="lokasiblc-delete-title">
            <div className="materi-modal-body text-center pt-5">
              <span className="symbol symbol-55px mb-4">
                <span className="symbol-label bg-red-100 text-red-600"><MapPin size={24} /></span>
              </span>
              <h2 id="lokasiblc-delete-title" className="fs-5 fw-bold text-gray-900 mb-2">Hapus lokasi BLC ini?</h2>
              <p className="text-muted mb-0">Lokasi <strong className="text-gray-800">“{deleteTarget.nama}”</strong> beserta alamatnya akan dihapus dari daftar BLC Area.</p>
            </div>
            <div className="d-flex justify-content-center gap-3 px-4 pb-5">
              <button type="button" className="btn btn-light" onClick={() => setDeleteTarget(null)}>Batal</button>
              <button type="button" className="btn btn-danger d-inline-flex align-items-center gap-2" onClick={hapusLokasi}><Trash2 size={16} /> Hapus</button>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
