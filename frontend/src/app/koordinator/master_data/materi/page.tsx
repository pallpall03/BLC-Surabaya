"use client";

import { type FormEvent, useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  FolderOpen,
  Home,
  Info,
  Layers3,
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
  return `materi-${globalThis.crypto?.randomUUID?.() ?? Date.now()}`;
}

export default function MateriPage() {
  const { showNotification } = useCrudNotification();
  const [materiList, setMateriList] = useState<MateriItem[]>(INITIAL_MATERI);
  const kategoriList = KATEGORI_MATERI;
  const [query, setQuery] = useState("");
  const [kategoriFilter, setKategoriFilter] = useState("semua");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [nama, setNama] = useState("");
  const [kategoriId, setKategoriId] = useState("");
  const [formError, setFormError] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<MateriItem | null>(null);

  const kategoriMap = useMemo(() => (
    new Map(kategoriList.map((kategori) => [kategori.id, kategori]))
  ), [kategoriList]);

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

  const filteredMateri = useMemo(() => {
    const keyword = query.trim().toLocaleLowerCase("id");
    return materiList.filter((item) => {
      const kategori = kategoriMap.get(item.kategoriId);
      const cocokKategori = kategoriFilter === "semua" || item.kategoriId === kategoriFilter;
      const cocokPencarian = !keyword || (
        `${item.nama} ${kategori?.nama ?? ""}`
          .toLocaleLowerCase("id")
          .includes(keyword)
      );
      return cocokKategori && cocokPencarian;
    });
  }, [materiList, query, kategoriFilter, kategoriMap]);

  const totalPages = Math.max(1, Math.ceil(filteredMateri.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const startIndex = (currentPage - 1) * pageSize;
  const visibleMateri = filteredMateri.slice(startIndex, startIndex + pageSize);
  const showingStart = filteredMateri.length ? startIndex + 1 : 0;
  const showingEnd = Math.min(startIndex + pageSize, filteredMateri.length);
  const topKategori = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of materiList) {
      counts.set(item.kategoriId, (counts.get(item.kategoriId) ?? 0) + 1);
    }
    let bestId = "";
    let bestCount = 0;
    for (const [id, count] of counts.entries()) {
      if (count > bestCount) {
        bestId = id;
        bestCount = count;
      }
    }
    return {
      nama: kategoriMap.get(bestId)?.nama ?? "-",
      jumlah: bestCount,
    };
  }, [materiList, kategoriMap]);

  const openCreate = () => {
    setEditingId(null);
    setNama("");
    setKategoriId("");
    setFormError("");
    setFormOpen(true);
  };

  const openEdit = (item: MateriItem) => {
    setEditingId(item.id);
    setNama(item.nama);
    setKategoriId(item.kategoriId);
    setFormError("");
    setFormOpen(true);
  };

  const simpanMateri = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const namaBersih = nama.trim();

    if (!namaBersih) {
      setFormError("Nama materi wajib diisi.");
      showNotification({ type: "error", title: "Materi gagal disimpan", message: "Nama materi wajib diisi." });
      return;
    }
    if (!kategoriId) {
      setFormError("Pilih kategori materi terlebih dahulu.");
      showNotification({ type: "error", title: "Materi gagal disimpan", message: "Pilih kategori materi terlebih dahulu." });
      return;
    }
    const duplikat = materiList.some((item) => (
      item.nama.toLocaleLowerCase("id") === namaBersih.toLocaleLowerCase("id") && item.id !== editingId
    ));
    if (duplikat) {
      setFormError("Nama materi sudah digunakan. Pilih nama lain.");
      showNotification({ type: "error", title: "Materi gagal disimpan", message: "Nama materi sudah digunakan. Pilih nama lain." });
      return;
    }

    if (editingId) {
      setMateriList((items) => items.map((item) => (
        item.id === editingId
          ? { ...item, nama: namaBersih, kategoriId }
          : item
      )));
      showNotification({ type: "success", title: "Materi diperbarui", message: `Data materi ${namaBersih} berhasil diperbarui.` });
    } else {
      setMateriList((items) => [
        { id: newId(), nama: namaBersih, kategoriId },
        ...items,
      ]);
      showNotification({ type: "success", title: "Materi ditambahkan", message: `Materi ${namaBersih} berhasil ditambahkan.` });
    }
    setFormOpen(false);
  };

  const hapusMateri = () => {
    if (!deleteTarget) return;
    setMateriList((items) => items.filter((item) => item.id !== deleteTarget.id));
    showNotification({ type: "success", title: "Materi dihapus", message: `Materi ${deleteTarget.nama} berhasil dihapus.` });
    setDeleteTarget(null);
  };

  const resetFilter = () => {
    setQuery("");
    setKategoriFilter("semua");
    setPage(1);
  };

  return (
    <main className="materi-page">
      <section className="materi-page-header" aria-labelledby="materi-title">
        <div className="d-flex flex-column flex-lg-row align-items-lg-center justify-content-between gap-4">
          <div>
            <div className="materi-breadcrumb d-flex align-items-center gap-2 fs-7 fw-semibold mb-2">
              <Home size={14} /><span>Master Data</span><ChevronRight size={14} /><span>Manajemen Materi</span>
            </div>
            <h1 id="materi-title" className="fs-2 fw-bolder mb-2">Manajemen Materi</h1>
            <p className="mb-0 text-white text-opacity-75">Susun materi pelatihan dan hubungkan dengan kategori yang tersedia.</p>
          </div>
          <span className="symbol symbol-55px flex-shrink-0" aria-hidden="true">
            <span className="symbol-label bg-white bg-opacity-15 text-white"><Layers3 size={27} /></span>
          </span>
        </div>
      </section>

      <section className="row g-4 mt-1" aria-label="Ringkasan materi">
        <div className="col-12 col-sm-6 col-xl-4">
          <KoordinatorStatCard
            label="Total Materi"
            value={materiList.length}
            icon={<BookOpen size={22} />}
            tone="blue"
            badge="Kurikulum BLC"
          />
        </div>
        <div className="col-12 col-sm-6 col-xl-4">
          <KoordinatorStatCard
            label="Materi Terbaru"
            value={materiList[0]?.nama ?? "-"}
            icon={<FolderOpen size={22} />}
            tone="green"
            badge={kategoriMap.get(materiList[0]?.kategoriId ?? "")?.nama ?? "Terbaru"}
          />
        </div>
        <div className="col-12 col-sm-6 col-xl-4">
          <KoordinatorStatCard
            label="Kategori Terbanyak"
            value={topKategori.nama}
            icon={<Tags size={22} />}
            tone="orange"
            badge={`${topKategori.jumlah} materi`}
          />
        </div>
      </section>

      <section className="card materi-table-card mt-4" aria-labelledby="materi-table-title">
        <div className="card-header d-flex flex-column flex-xl-row align-items-xl-center justify-content-between gap-4 py-4 px-4 px-lg-5">
          <div className="d-flex align-items-center gap-3">
            <span className="symbol symbol-40px"><span className="symbol-label bg-blue-100 text-blue-600"><FolderOpen size={20} /></span></span>
            <div>
              <h2 id="materi-table-title" className="fs-5 fw-bold text-gray-900 mb-1">Daftar Materi Pelatihan</h2>
              <p className="text-muted fs-7 mb-0">Kelola isi materi dan hubungkan dengan kategori yang tersedia.</p>
            </div>
          </div>
          <button type="button" className="btn btn-primary d-inline-flex align-items-center justify-content-center gap-2 flex-shrink-0" onClick={openCreate}>
            <Plus size={16} /> Tambah Materi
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
                  placeholder="Cari nama materi atau kategori…"
                  aria-label="Cari materi pelatihan"
                  value={query}
                  onChange={(event) => { setQuery(event.target.value); setPage(1); }}
                />
              </div>
            </div>
            <div className="col-12 col-md-5">
              <div className="d-flex align-items-center gap-2">
                <label htmlFor="filter-kategori-materi" className="text-muted fs-7 fw-semibold text-nowrap mb-0">Kategori</label>
                <select
                  id="filter-kategori-materi"
                  className="form-select form-select-sm"
                  value={kategoriFilter}
                  onChange={(event) => { setKategoriFilter(event.target.value); setPage(1); }}
                >
                  <option value="semua">Semua kategori</option>
                  {kategoriList.map((kategori) => <option value={kategori.id} key={kategori.id}>{kategori.nama}</option>)}
                </select>
              </div>
            </div>
          </div>

          <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3 mb-3">
            <div className="d-flex align-items-center gap-2 text-gray-700 fs-7">
              <label htmlFor="materi-page-size">Show</label>
              <select
                id="materi-page-size"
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
            <span className="text-muted fs-7">Menampilkan <strong className="text-gray-900">{filteredMateri.length}</strong> dari {materiList.length} materi</span>
          </div>

          <div className="table-responsive">
            <table className="table align-middle materi-table">
              <caption className="visually-hidden">Daftar materi pelatihan BLC</caption>
              <thead>
                <tr>
                  <th scope="col" style={{ width: 72 }} className="text-center">No.</th>
                  <th scope="col" style={{ width: "42%" }}>Nama Materi</th>
                  <th scope="col" style={{ width: "33%" }}>Kategori Materi</th>
                  <th scope="col" style={{ width: 150 }} className="text-center">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {visibleMateri.map((item, index) => {
                  const kategoriNama = kategoriMap.get(item.kategoriId)?.nama ?? "Tanpa kategori";
                  const toneList = ["tone-blue", "tone-purple", "tone-green", "tone-orange"] as const;
                  const toneIdx = Math.abs(kategoriNama.split("").reduce((acc, ch) => acc + ch.charCodeAt(0), 0)) % toneList.length;
                  return (
                    <tr key={item.id}>
                      <td className="text-center"><span className="materi-number">{startIndex + index + 1}</span></td>
                      <td>
                        <div className="materi-name materi-name-full">{item.nama}</div>
                      </td>
                      <td>
                        <span className={`koordinator-dot-badge ${toneList[toneIdx]}`}>{kategoriNama}</span>
                      </td>
                      <td>
                        <div className="d-flex justify-content-center gap-2">
                          <button type="button" className="koordinator-icon-btn edit" title={`Ubah ${item.nama}`} aria-label={`Ubah ${item.nama}`} onClick={() => openEdit(item)}><Pencil size={15} /></button>
                          <button type="button" className="koordinator-icon-btn delete" title={`Hapus ${item.nama}`} aria-label={`Hapus ${item.nama}`} onClick={() => setDeleteTarget(item)}><Trash2 size={15} /></button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {!visibleMateri.length && (
                  <tr>
                    <td colSpan={4}>
                      <div className="text-center py-8">
                        <span className="symbol symbol-55px mb-4"><span className="symbol-label bg-blue-100 text-blue-600"><Search size={24} /></span></span>
                        <h3 className="fs-6 fw-bold text-gray-900 mb-2">Data tidak ditemukan</h3>
                        <p className="text-muted fs-7 mb-3">Coba kata kunci atau kategori lain.</p>
                        <button type="button" className="btn btn-sm btn-light" onClick={resetFilter}><RotateCcw size={14} /> Reset filter</button>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card-footer d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-3 px-4 px-lg-5 py-3">
          <span className="text-muted fs-7">Showing {showingStart} to {showingEnd} of {filteredMateri.length} entries</span>
          <nav className="kategori-pagination" aria-label="Pagination materi">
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
            <p className="mb-0">Satu materi hanya memiliki satu kategori. Kategori yang dibuat di Manajemen Kategori Materi akan otomatis tersedia pada pilihan kategori di halaman ini.</p>
          </div>
        </div>
      </section>

      {formOpen && (
        <div className="materi-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setFormOpen(false); }}>
          <section className="materi-modal materi-form-modal" role="dialog" aria-modal="true" aria-labelledby="form-materi-title">
            <div className="materi-modal-header d-flex align-items-start justify-content-between gap-3">
              <div>
                <p className="text-white text-opacity-75 fs-7 mb-1">Materi Pelatihan</p>
                <h2 id="form-materi-title" className="fs-4 fw-bold mb-0">{editingId ? "Ubah Materi" : "Tambah Materi"}</h2>
              </div>
              <button type="button" className="materi-modal-close" aria-label="Tutup formulir" onClick={() => setFormOpen(false)}><X size={19} /></button>
            </div>

            <form onSubmit={simpanMateri} noValidate>
              <div className="materi-modal-body">
                {formError && <div className="alert alert-danger py-2 fs-7" role="alert">{formError}</div>}

                <div className="mb-3">
                  <label htmlFor="nama-materi" className="form-label fw-semibold text-gray-800">Nama Materi <span className="text-danger">*</span></label>
                  <input
                    id="nama-materi"
                    className="form-control"
                    value={nama}
                    onChange={(event) => { setNama(event.target.value); setFormError(""); }}
                    placeholder="Contoh: Desain Grafis Dasar"
                    maxLength={120}
                    autoFocus
                    required
                  />
                </div>

                <div className="mb-3">
                  <label htmlFor="kategori-materi" className="form-label fw-semibold text-gray-800">Kategori Materi <span className="text-danger">*</span></label>
                  <select
                    id="kategori-materi"
                    className="form-select"
                    value={kategoriId}
                    onChange={(event) => { setKategoriId(event.target.value); setFormError(""); }}
                    required
                  >
                    <option value="" disabled>Pilih kategori materi</option>
                    {kategoriList.map((kategori) => <option value={kategori.id} key={kategori.id}>{kategori.nama}</option>)}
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
          <section className="materi-modal" style={{ maxWidth: 430 }} role="alertdialog" aria-modal="true" aria-labelledby="delete-title">
            <div className="materi-modal-body text-center pt-5">
              <span className="symbol symbol-55px mb-4"><span className="symbol-label bg-red-100 text-red-600"><Trash2 size={24} /></span></span>
              <h2 id="delete-title" className="fs-5 fw-bold text-gray-900 mb-2">Hapus materi ini?</h2>
              <p className="text-muted mb-0">Materi <strong className="text-gray-800">“{deleteTarget.nama}”</strong> beserta kaitannya dengan kategori akan dihapus.</p>
            </div>
            <div className="d-flex justify-content-center gap-3 px-4 pb-5">
              <button type="button" className="btn btn-light" onClick={() => setDeleteTarget(null)}>Batal</button>
              <button type="button" className="btn btn-danger d-inline-flex align-items-center gap-2" onClick={hapusMateri}><Trash2 size={16} /> Hapus</button>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
