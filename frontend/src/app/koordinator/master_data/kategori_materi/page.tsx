"use client";

import Link from "next/link";
import { type FormEvent, useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  Home,
  Info,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Tags,
  Trash2,
  X,
} from "lucide-react";
import { useCrudNotification } from "@/components/CrudNotification";
import KoordinatorStatCard from "@/components/koordinator/KoordinatorStatCard";

type KategoriMateri = {
  id: string;
  nama: string;
};

type MateriItem = {
  id: string;
  nama: string;
  kategoriId: string;
};

const KATEGORI_MATERI: KategoriMateri[] = [
  { id: "kategori-ti", nama: "Teknologi Informasi" },
  { id: "kategori-office", nama: "Aplikasi Perkantoran" },
  { id: "kategori-desain", nama: "Desain" },
  { id: "kategori-bisnis", nama: "Bisnis Digital" },
];

const INITIAL_MATERI: MateriItem[] = [
  { id: "materi-1", nama: "Pengenalan Komputer", kategoriId: "kategori-ti" },
  { id: "materi-2", nama: "Internet dan Email", kategoriId: "kategori-ti" },
  { id: "materi-3", nama: "Microsoft Word", kategoriId: "kategori-office" },
  { id: "materi-4", nama: "Microsoft Excel", kategoriId: "kategori-office" },
  { id: "materi-5", nama: "Desain Grafis Dasar", kategoriId: "kategori-desain" },
  { id: "materi-6", nama: "Desain Media Sosial", kategoriId: "kategori-desain" },
  { id: "materi-7", nama: "Pemasaran Digital", kategoriId: "kategori-bisnis" },
  { id: "materi-8", nama: "Kewirausahaan Digital", kategoriId: "kategori-bisnis" },
];

function newId() {
  return `kategori-${globalThis.crypto?.randomUUID?.() ?? Date.now()}`;
}

export default function KategoriMateriPage() {
  const { showNotification } = useCrudNotification();
  const [kategoriList, setKategoriList] = useState<KategoriMateri[]>(KATEGORI_MATERI);
  const materiList = INITIAL_MATERI;
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [nama, setNama] = useState("");
  const [formError, setFormError] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<KategoriMateri | null>(null);
  const [detailTarget, setDetailTarget] = useState<KategoriMateri | null>(null);

  useEffect(() => {
    if (!formOpen && !deleteTarget && !detailTarget) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setFormOpen(false);
        setDeleteTarget(null);
        setDetailTarget(null);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [formOpen, deleteTarget, detailTarget]);

  const materiByKategori = (kategoriId: string) =>
    materiList.filter((item) => item.kategoriId === kategoriId);

  const jumlahMateri = (kategoriId: string) => materiByKategori(kategoriId).length;

  const filteredKategori = useMemo(() => {
    const keyword = query.trim().toLocaleLowerCase("id");
    if (!keyword) return kategoriList;
    return kategoriList.filter((item) => (
      item.nama.toLocaleLowerCase("id").includes(keyword)
    ));
  }, [kategoriList, query]);

  const totalPages = Math.max(1, Math.ceil(filteredKategori.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const startIndex = (currentPage - 1) * pageSize;
  const visibleKategori = filteredKategori.slice(startIndex, startIndex + pageSize);
  const showingStart = filteredKategori.length ? startIndex + 1 : 0;
  const showingEnd = Math.min(startIndex + pageSize, filteredKategori.length);

  const openCreate = () => {
    setEditingId(null);
    setNama("");
    setFormError("");
    setFormOpen(true);
  };

  const openEdit = (item: KategoriMateri) => {
    setEditingId(item.id);
    setNama(item.nama);
    setFormError("");
    setFormOpen(true);
  };

  const simpanKategori = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const namaBersih = nama.trim();

    if (!namaBersih) {
      setFormError("Nama kategori wajib diisi.");
      showNotification({ type: "error", title: "Kategori gagal disimpan", message: "Nama kategori wajib diisi." });
      return;
    }

    const duplikat = kategoriList.some((item) => (
      item.nama.toLocaleLowerCase("id") === namaBersih.toLocaleLowerCase("id") && item.id !== editingId
    ));
    if (duplikat) {
      setFormError("Nama kategori sudah digunakan. Pilih nama lain.");
      showNotification({ type: "error", title: "Kategori gagal disimpan", message: "Nama kategori sudah digunakan. Pilih nama lain." });
      return;
    }

    if (editingId) {
      setKategoriList((items) => items.map((item) => (
        item.id === editingId ? { ...item, nama: namaBersih } : item
      )));
      showNotification({ type: "success", title: "Kategori diperbarui", message: `Kategori ${namaBersih} berhasil diperbarui.` });
    } else {
      setKategoriList((items) => [
        { id: newId(), nama: namaBersih },
        ...items,
      ]);
      showNotification({ type: "success", title: "Kategori ditambahkan", message: `Kategori ${namaBersih} siap digunakan pada materi.` });
    }
    setFormOpen(false);
  };

  const hapusKategori = () => {
    if (!deleteTarget) return;
    const jumlahTerkait = jumlahMateri(deleteTarget.id);
    if (jumlahTerkait > 0) {
      setFormError("Kategori masih digunakan oleh materi.");
      setDeleteTarget(null);
      showNotification({ type: "error", title: "Kategori tidak dapat dihapus", message: `Pindahkan ${jumlahTerkait} materi terlebih dahulu.` });
      return;
    }
    setKategoriList((items) => items.filter((item) => item.id !== deleteTarget.id));
    showNotification({ type: "success", title: "Kategori dihapus", message: `Kategori ${deleteTarget.nama} berhasil dihapus.` });
    setDeleteTarget(null);
  };

  return (
    <main className="kategorimateri-page">
      <section className="materi-page-header" aria-labelledby="kategorimateri-title">
        <div className="d-flex flex-column flex-lg-row align-items-lg-center justify-content-between gap-4">
          <div>
            <div className="materi-breadcrumb d-flex align-items-center gap-2 fs-7 fw-semibold mb-2">
              <Home size={14} /><span>Master Data</span><ChevronRight size={14} /><span>Manajemen Kategori Materi</span>
            </div>
            <h1 id="kategorimateri-title" className="fs-2 fw-bolder mb-2">Manajemen Kategori Materi</h1>
            <p className="mb-0 text-white text-opacity-75">Kelola pengelompokan materi pelatihan BLC Surabaya.</p>
          </div>
          <span className="symbol symbol-55px flex-shrink-0" aria-hidden="true">
            <span className="symbol-label bg-white bg-opacity-15 text-white"><Tags size={27} /></span>
          </span>
        </div>
      </section>

      <section className="row g-4 mt-1" aria-label="Ringkasan kategori materi">
        <div className="col-12 col-sm-6">
          <KoordinatorStatCard
            label="Total Kategori"
            value={kategoriList.length}
            icon={<Tags size={22} />}
            tone="blue"
            badge="Kelompok materi"
          />
        </div>
        <div className="col-12 col-sm-6">
          <KoordinatorStatCard
            label="Total Materi Terkait"
            value={materiList.length}
            icon={<BookOpen size={22} />}
            tone="green"
            badge="Semua kategori"
            trend="up"
          />
        </div>
      </section>

      <section className="card materi-table-card mt-4" aria-labelledby="kategorimateri-table-title">
        <div className="card-header d-flex flex-column flex-xl-row align-items-xl-center justify-content-between gap-4 py-4 px-4 px-lg-5">
          <div className="d-flex align-items-center gap-3">
            <span className="symbol symbol-40px"><span className="symbol-label bg-blue-100 text-blue-600"><Tags size={20} /></span></span>
            <div>
              <h2 id="kategorimateri-table-title" className="fs-5 fw-bold text-gray-900 mb-1">Daftar Kategori Materi</h2>
              <p className="text-muted fs-7 mb-0">Kategori ini tersedia sebagai pilihan saat menambah atau mengubah materi.</p>
            </div>
          </div>
          <button type="button" className="btn btn-primary d-inline-flex align-items-center justify-content-center gap-2 flex-shrink-0" onClick={openCreate}>
            <Plus size={16} /> Tambah Kategori
          </button>
        </div>

        <div className="card-body p-4">
          <div className="row g-3 mb-4">
            <div className="col-12 col-md-7">
              <div className="position-relative materi-search">
                <Search size={17} className="position-absolute text-gray-400" style={{ left: 13, top: 11, zIndex: 2 }} />
                <input
                  type="search"
                  className="form-control form-control-sm"
                  placeholder="Cari nama kategori…"
                  aria-label="Cari kategori materi"
                  value={query}
                  onChange={(event) => { setQuery(event.target.value); setPage(1); }}
                />
              </div>
            </div>
          </div>

          <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3 mb-3">
            <div className="d-flex align-items-center gap-2 text-gray-700 fs-7">
              <label htmlFor="kategori-page-size">Show</label>
              <select
                id="kategori-page-size"
                className="form-select form-select-sm"
                style={{ width: 76 }}
                value={pageSize}
                onChange={(event) => { setPageSize(Number(event.target.value)); setPage(1); }}
              >
                <option value={5}>5</option>
                <option value={10}>10</option>
                <option value={25}>25</option>
              </select>
              <span>entries</span>
            </div>
            <span className="text-muted fs-7">Menampilkan <strong className="text-gray-900">{filteredKategori.length}</strong> dari {kategoriList.length} kategori</span>
          </div>

          <div className="table-responsive">
            <table className="table align-middle materi-table kategorimateri-table">
              <caption className="visually-hidden">Daftar kategori materi pelatihan BLC</caption>
              <thead>
                <tr>
                  <th scope="col" style={{ width: 72 }} className="text-center">No.</th>
                  <th scope="col" style={{ width: "42%" }}>Nama Kategori</th>
                  <th scope="col" style={{ width: "33%" }}>Jumlah Materi</th>
                  <th scope="col" style={{ width: 150 }} className="text-center">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {visibleKategori.map((item, index) => {
                  const jumlah = jumlahMateri(item.id);
                  return (
                    <tr key={item.id}>
                      <td className="text-center"><span className="materi-number">{startIndex + index + 1}</span></td>
                      <td>
                        <span className="kategorimateri-name">{item.nama}</span>
                      </td>
                      <td>
                        <button
                          type="button"
                          className={`koordinator-dot-badge koordinator-dot-badge-btn ${jumlah ? "tone-blue" : "tone-orange"}`}
                          onClick={() => setDetailTarget(item)}
                          title={`Lihat daftar materi ${item.nama}`}
                          aria-label={`Lihat daftar materi ${item.nama} (${jumlah} materi)`}
                        >
                          <span>{jumlah} materi</span>
                          <Eye size={13} className="ms-1 opacity-75" />
                        </button>
                      </td>
                      <td>
                        <div className="d-flex justify-content-center gap-2">
                          <button type="button" className="koordinator-icon-btn edit" title={`Ubah ${item.nama}`} aria-label={`Ubah ${item.nama}`} onClick={() => openEdit(item)}><Pencil size={15} /></button>
                          <button
                            type="button"
                            className="koordinator-icon-btn delete"
                            aria-label={`Hapus ${item.nama}`}
                            title={jumlah ? "Pindahkan materi terlebih dahulu" : `Hapus ${item.nama}`}
                            disabled={jumlah > 0}
                            onClick={() => setDeleteTarget(item)}
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {!visibleKategori.length && (
                  <tr>
                    <td colSpan={4}>
                      <div className="text-center py-8">
                        <span className="symbol symbol-55px mb-4"><span className="symbol-label bg-blue-100 text-blue-600"><Tags size={24} /></span></span>
                        <h3 className="fs-6 fw-bold text-gray-900 mb-2">Kategori tidak ditemukan</h3>
                        <p className="text-muted fs-7 mb-3">Tambahkan kategori baru atau gunakan kata kunci lain.</p>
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
          <span className="text-muted fs-7">Showing {showingStart} to {showingEnd} of {filteredKategori.length} entries</span>
          <nav className="kategori-pagination" aria-label="Pagination kategori materi">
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

        <div className="card-footer bg-blue-50 border-0 px-4 px-lg-5 py-3">
          <div className="d-flex align-items-start gap-2 text-blue-800 fs-7">
            <Info size={16} className="flex-shrink-0 mt-1" />
            <p className="mb-0">Kategori yang masih digunakan oleh materi tidak dapat dihapus. Pindahkan materi ke kategori lain terlebih dahulu agar data tetap konsisten.</p>
          </div>
        </div>
      </section>

      {formOpen && (
        <div className="materi-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setFormOpen(false); }}>
          <section className="materi-modal materi-form-modal" role="dialog" aria-modal="true" aria-labelledby="form-kategori-title">
            <div className="materi-modal-header d-flex align-items-start justify-content-between gap-3">
              <div>
                <p className="text-white text-opacity-75 fs-7 mb-1">Kategori Materi</p>
                <h2 id="form-kategori-title" className="fs-4 fw-bold mb-0">{editingId ? "Ubah Kategori" : "Tambah Kategori"}</h2>
              </div>
              <button type="button" className="materi-modal-close" aria-label="Tutup formulir" onClick={() => setFormOpen(false)}><X size={19} /></button>
            </div>

            <form onSubmit={simpanKategori} noValidate>
              <div className="materi-modal-body">
                {formError && <div className="alert alert-danger py-2 fs-7" role="alert">{formError}</div>}

                <div className="mb-3">
                  <label htmlFor="nama-kategori" className="form-label fw-semibold text-gray-800">Nama Kategori <span className="text-danger">*</span></label>
                  <input
                    id="nama-kategori"
                    className="form-control"
                    value={nama}
                    onChange={(event) => { setNama(event.target.value); setFormError(""); }}
                    placeholder="Contoh: Desain"
                    maxLength={100}
                    autoFocus
                    required
                  />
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

      {detailTarget && (
        <div className="materi-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setDetailTarget(null); }}>
          <section className="materi-modal" style={{ maxWidth: 520 }} role="dialog" aria-modal="true" aria-labelledby="detail-kategori-title">
            <div className="materi-modal-header d-flex align-items-start justify-content-between gap-3">
              <div>
                <p className="text-white text-opacity-75 fs-7 mb-1">Daftar Materi</p>
                <h2 id="detail-kategori-title" className="fs-4 fw-bold mb-0">{detailTarget.nama}</h2>
              </div>
              <button type="button" className="materi-modal-close" aria-label="Tutup daftar materi" onClick={() => setDetailTarget(null)} autoFocus><X size={19} /></button>
            </div>

            <div className="materi-modal-body">
              {materiByKategori(detailTarget.id).length > 0 ? (
                <div className="d-flex flex-column gap-2">
                  {materiByKategori(detailTarget.id).map((materi, idx) => (
                    <div
                      key={materi.id}
                      className="d-flex align-items-center gap-3 p-3 rounded-3"
                      style={{ background: "#f8fbff", border: "1px solid #e2e8f0" }}
                    >
                      <span className="materi-number flex-shrink-0">{idx + 1}</span>
                      <span className="fw-semibold text-gray-900">{materi.nama}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-5">
                  <span className="symbol symbol-50px mb-3">
                    <span className="symbol-label bg-orange-100 text-orange-600"><BookOpen size={22} /></span>
                  </span>
                  <p className="fw-semibold text-gray-800 mb-1">Belum ada materi</p>
                  <p className="text-muted fs-7 mb-0">Kategori ini belum digunakan oleh materi mana pun.</p>
                </div>
              )}
            </div>

            <div className="d-flex justify-content-between align-items-center gap-3 px-4 pb-4">
              <Link href="/koordinator/master_data/materi" className="btn btn-sm btn-light-primary fw-semibold" onClick={() => setDetailTarget(null)}>
                Kelola di Manajemen Materi
              </Link>
              <button type="button" className="btn btn-light" onClick={() => setDetailTarget(null)}>Tutup</button>
            </div>
          </section>
        </div>
      )}

      {deleteTarget && (
        <div className="materi-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setDeleteTarget(null); }}>
          <section className="materi-modal" style={{ maxWidth: 430 }} role="alertdialog" aria-modal="true" aria-labelledby="delete-kategori-title">
            <div className="materi-modal-body text-center pt-5">
              <span className="symbol symbol-55px mb-4"><span className="symbol-label bg-red-100 text-red-600"><Tags size={24} /></span></span>
              <h2 id="delete-kategori-title" className="fs-5 fw-bold text-gray-900 mb-2">Hapus kategori ini?</h2>
              <p className="text-muted mb-0">Kategori <strong className="text-gray-800">“{deleteTarget.nama}”</strong> akan dihapus dan tidak tersedia lagi pada pilihan materi.</p>
            </div>
            <div className="d-flex justify-content-center gap-3 px-4 pb-5">
              <button type="button" className="btn btn-light" onClick={() => setDeleteTarget(null)}>Batal</button>
              <button type="button" className="btn btn-danger d-inline-flex align-items-center gap-2" onClick={hapusKategori}><Trash2 size={16} /> Hapus</button>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
