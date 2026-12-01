"use client";

import { type FormEvent, useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  Home,
  Info,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { useCrudNotification } from "@/components/CrudNotification";
import { DATA_LOKASI, INITIAL_INSTRUKTUR, type InstrukturItem } from "../data";

function newId() {
  return `instruktur-${globalThis.crypto?.randomUUID?.() ?? Date.now()}`;
}

function inisial(nama: string) {
  return nama.split(" ").filter(Boolean).slice(0, 2).map((kata) => kata[0].toUpperCase()).join("");
}

export default function InstrukturPage() {
  const { showNotification } = useCrudNotification();
  const [instrukturList, setInstrukturList] = useState<InstrukturItem[]>(INITIAL_INSTRUKTUR);
  const lokasiList = DATA_LOKASI;
  const [query, setQuery] = useState("");
  const [lokasiFilter, setLokasiFilter] = useState("semua");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [nip, setNip] = useState("");
  const [nama, setNama] = useState("");
  const [email, setEmail] = useState("");
  const [telepon, setTelepon] = useState("");
  const [lokasiId, setLokasiId] = useState("");
  const [keahlian, setKeahlian] = useState("");
  const [formError, setFormError] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<InstrukturItem | null>(null);

  const lokasiMap = useMemo(() => (
    new Map(lokasiList.map((lokasi) => [lokasi.id, lokasi]))
  ), [lokasiList]);

  const lokasiTerpilih = lokasiMap.get(Number(lokasiId));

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

  const filteredInstruktur = useMemo(() => {
    const keyword = query.trim().toLocaleLowerCase("id");
    return instrukturList.filter((item) => {
      const lokasi = lokasiMap.get(item.lokasiId);
      const cocokLokasi = lokasiFilter === "semua" || item.lokasiId === Number(lokasiFilter);
      const cocokPencarian = !keyword || (
        `${item.nip} ${item.nama} ${item.email} ${item.telepon} ${item.keahlian} ${lokasi?.nama ?? ""}`
          .toLocaleLowerCase("id")
          .includes(keyword)
      );
      return cocokLokasi && cocokPencarian;
    });
  }, [instrukturList, query, lokasiFilter, lokasiMap]);

  const totalPages = Math.max(1, Math.ceil(filteredInstruktur.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const startIndex = (currentPage - 1) * pageSize;
  const visibleInstruktur = filteredInstruktur.slice(startIndex, startIndex + pageSize);
  const showingStart = filteredInstruktur.length ? startIndex + 1 : 0;
  const showingEnd = Math.min(startIndex + pageSize, filteredInstruktur.length);
  const jumlahBlcTerkait = new Set(instrukturList.map((item) => item.lokasiId)).size;
  const jumlahKeahlian = instrukturList.filter((item) => item.keahlian.trim()).length;

  const resetForm = () => {
    setEditingId(null);
    setNip("");
    setNama("");
    setEmail("");
    setTelepon("");
    setLokasiId("");
    setKeahlian("");
    setFormError("");
  };

  const openCreate = () => {
    resetForm();
    setFormOpen(true);
  };

  const openEdit = (item: InstrukturItem) => {
    setEditingId(item.id);
    setNip(item.nip);
    setNama(item.nama);
    setEmail(item.email);
    setTelepon(item.telepon);
    setLokasiId(String(item.lokasiId));
    setKeahlian(item.keahlian);
    setFormError("");
    setFormOpen(true);
  };

  const simpanInstruktur = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nipBersih = nip.trim();
    const namaBersih = nama.trim();
    const emailBersih = email.trim();
    const teleponBersih = telepon.trim();
    const keahlianBersih = keahlian.trim();

    if (!nipBersih) {
      setFormError("NIP wajib diisi.");
      showNotification({ type: "error", title: "Instruktur gagal disimpan", message: "NIP wajib diisi." });
      return;
    }
    if (!namaBersih) {
      setFormError("Nama instruktur wajib diisi.");
      showNotification({ type: "error", title: "Instruktur gagal disimpan", message: "Nama instruktur wajib diisi." });
      return;
    }
    if (!lokasiId || !lokasiMap.has(Number(lokasiId))) {
      setFormError("Pilih BLC penempatan terlebih dahulu.");
      showNotification({ type: "error", title: "Instruktur gagal disimpan", message: "Pilih BLC penempatan terlebih dahulu." });
      return;
    }
    if (emailBersih && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailBersih)) {
      setFormError("Format email belum valid.");
      showNotification({ type: "error", title: "Instruktur gagal disimpan", message: "Format email belum valid." });
      return;
    }
    const duplikat = instrukturList.some((item) => (
      item.nip === nipBersih && item.id !== editingId
    ));
    if (duplikat) {
      setFormError("NIP sudah digunakan. Periksa kembali data.");
      showNotification({ type: "error", title: "Instruktur gagal disimpan", message: "NIP sudah digunakan. Periksa kembali data." });
      return;
    }

    if (editingId) {
      setInstrukturList((items) => items.map((item) => (
        item.id === editingId
          ? {
              ...item,
              nip: nipBersih,
              nama: namaBersih,
              email: emailBersih,
              telepon: teleponBersih,
              lokasiId: Number(lokasiId),
              keahlian: keahlianBersih,
            }
          : item
      )));
      showNotification({ type: "success", title: "Instruktur diperbarui", message: `Data ${namaBersih} berhasil diperbarui.` });
    } else {
      setInstrukturList((items) => [
        {
          id: newId(),
          nip: nipBersih,
          nama: namaBersih,
          email: emailBersih,
          telepon: teleponBersih,
          lokasiId: Number(lokasiId),
          keahlian: keahlianBersih,
        },
        ...items,
      ]);
      showNotification({ type: "success", title: "Instruktur ditambahkan", message: `${namaBersih} berhasil ditambahkan.` });
    }
    setFormOpen(false);
  };

  const hapusInstruktur = () => {
    if (!deleteTarget) return;
    setInstrukturList((items) => items.filter((item) => item.id !== deleteTarget.id));
    showNotification({ type: "success", title: "Instruktur dihapus", message: `Data ${deleteTarget.nama} berhasil dihapus.` });
    setDeleteTarget(null);
  };

  const resetFilter = () => {
    setQuery("");
    setLokasiFilter("semua");
    setPage(1);
  };

  return (
    <main className="instruktur-page">
      <section className="materi-page-header instruktur-page-header" aria-labelledby="instruktur-title">
        <div className="d-flex flex-column flex-lg-row align-items-lg-center justify-content-between gap-4">
          <div>
            <div className="materi-breadcrumb d-flex align-items-center gap-2 fs-7 fw-semibold mb-2">
              <Home size={14} /><span>Master Data</span><ChevronRight size={14} /><span>Manajemen Instruktur</span>
            </div>
            <h1 id="instruktur-title" className="fs-2 fw-bolder mb-2">Manajemen Instruktur</h1>
            <p className="mb-0 text-white text-opacity-75">Kelola profil instruktur, keahlian, dan penempatan BLC.</p>
          </div>
          <span className="symbol symbol-55px flex-shrink-0" aria-hidden="true">
            <span className="symbol-label bg-white bg-opacity-15 text-white"><GraduationCap size={28} /></span>
          </span>
        </div>
      </section>

      <section className="row g-4 mt-1" aria-label="Ringkasan instruktur">
        <div className="col-12 col-sm-6 col-xl-4">
          <div className="card materi-stat-card instruktur-stat-card h-100">
            <div className="card-body d-flex align-items-center gap-3 p-4">
              <span className="symbol symbol-45px flex-shrink-0"><span className="symbol-label bg-blue-100 text-blue-600"><GraduationCap size={22} /></span></span>
              <div><span className="text-muted fs-7 fw-semibold d-block mb-1">Total instruktur</span><strong className="text-gray-900 fs-2 fw-bolder">{instrukturList.length}</strong></div>
            </div>
          </div>
        </div>
        <div className="col-12 col-sm-6 col-xl-4">
          <div className="card materi-stat-card instruktur-stat-card h-100">
            <div className="card-body d-flex align-items-center gap-3 p-4">
              <span className="symbol symbol-45px flex-shrink-0"><span className="symbol-label bg-orange-100 text-orange-600"><MapPin size={22} /></span></span>
              <div><span className="text-muted fs-7 fw-semibold d-block mb-1">BLC terkait</span><strong className="text-gray-900 fs-2 fw-bolder">{jumlahBlcTerkait}</strong></div>
            </div>
          </div>
        </div>
        <div className="col-12 col-sm-6 col-xl-4">
          <div className="card materi-stat-card instruktur-stat-card h-100">
            <div className="card-body d-flex align-items-center gap-3 p-4">
              <span className="symbol symbol-45px flex-shrink-0"><span className="symbol-label bg-blue-100 text-blue-600"><BookOpen size={22} /></span></span>
              <div><span className="text-muted fs-7 fw-semibold d-block mb-1">Keahlian terisi</span><strong className="text-gray-900 fs-2 fw-bolder">{jumlahKeahlian}</strong></div>
            </div>
          </div>
        </div>
      </section>

      <section className="card materi-table-card instruktur-table-card mt-4" aria-labelledby="instruktur-table-title">
        <div className="card-header d-flex flex-column flex-xl-row align-items-xl-center justify-content-between gap-4 py-4 px-4 px-lg-5">
          <div className="d-flex align-items-center gap-3">
            <span className="symbol symbol-40px"><span className="symbol-label bg-orange-100 text-orange-600"><GraduationCap size={20} /></span></span>
            <div>
              <h2 id="instruktur-table-title" className="fs-5 fw-bold text-gray-900 mb-1">Daftar Instruktur</h2>
              <p className="text-muted fs-7 mb-0">Kelola data pengajar dan BLC tempat mereka bertugas.</p>
            </div>
          </div>
          <button type="button" className="btn btn-primary d-inline-flex align-items-center justify-content-center gap-2 flex-shrink-0" onClick={openCreate}>
            <Plus size={16} /> Tambah Instruktur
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
                  placeholder="Cari NIP, nama, keahlian, atau BLC…"
                  aria-label="Cari instruktur"
                  value={query}
                  onChange={(event) => { setQuery(event.target.value); setPage(1); }}
                />
              </div>
            </div>
            <div className="col-12 col-md-5">
              <div className="d-flex align-items-center gap-2">
                <label htmlFor="filter-blc-instruktur" className="text-muted fs-7 fw-semibold text-nowrap mb-0">BLC</label>
                <select
                  id="filter-blc-instruktur"
                  className="form-select form-select-sm"
                  value={lokasiFilter}
                  onChange={(event) => { setLokasiFilter(event.target.value); setPage(1); }}
                >
                  <option value="semua">Semua BLC</option>
                  {lokasiList.map((lokasi) => <option value={lokasi.id} key={lokasi.id}>{lokasi.nama}</option>)}
                </select>
              </div>
            </div>
          </div>

          <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3 mb-3">
            <div className="d-flex align-items-center gap-2 text-gray-700 fs-7">
              <label htmlFor="instruktur-page-size">Show</label>
              <select
                id="instruktur-page-size"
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
            <span className="text-muted fs-7">Menampilkan <strong className="text-gray-900">{showingStart}–{showingEnd}</strong> dari {filteredInstruktur.length} instruktur</span>
          </div>

          <div className="table-responsive">
            <table className="table align-middle materi-table instruktur-table">
              <caption className="visually-hidden">Daftar instruktur BLC Surabaya</caption>
              <thead>
                <tr>
                  <th scope="col" style={{ width: 64 }}>No.</th>
                  <th scope="col" style={{ width: 190 }}>NIP</th>
                  <th scope="col">Nama Instruktur</th>
                  <th scope="col" style={{ width: 170 }}>BLC</th>
                  <th scope="col">Bidang Keahlian</th>
                  <th scope="col" style={{ width: 150 }} className="text-end">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {visibleInstruktur.map((item, index) => (
                  <tr key={item.id}>
                    <td><span className="materi-number">{startIndex + index + 1}</span></td>
                    <td><span className="instruktur-nip">{item.nip}</span></td>
                    <td>
                      <div className="d-flex align-items-center gap-3">
                        <span className="instruktur-avatar" aria-hidden="true">{inisial(item.nama)}</span>
                        <div className="min-w-0">
                          <div className="instruktur-name">{item.nama}</div>
                          {item.email && <div className="instruktur-contact"><Mail size={11} />{item.email}</div>}
                          {item.telepon && <div className="instruktur-contact"><Phone size={11} />{item.telepon}</div>}
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="instruktur-location">
                        <MapPin size={13} />{lokasiMap.get(item.lokasiId)?.nama ?? "BLC tidak tersedia"}
                      </span>
                    </td>
                    <td><span className="instruktur-expertise">{item.keahlian || "-"}</span></td>
                    <td>
                      <div className="d-flex justify-content-end gap-2">
                        <button type="button" className="kategori-action-btn edit" aria-label={`Ubah ${item.nama}`} onClick={() => openEdit(item)}><Pencil size={13} /> Ubah</button>
                        <button type="button" className="kategori-action-btn delete" aria-label={`Hapus ${item.nama}`} onClick={() => setDeleteTarget(item)}><Trash2 size={13} /> Hapus</button>
                      </div>
                    </td>
                  </tr>
                ))}
                {!visibleInstruktur.length && (
                  <tr>
                    <td colSpan={6}>
                      <div className="text-center py-8">
                        <span className="symbol symbol-55px mb-4"><span className="symbol-label bg-blue-100 text-blue-600"><Search size={24} /></span></span>
                        <h3 className="fs-6 fw-bold text-gray-900 mb-2">Instruktur tidak ditemukan</h3>
                        <p className="text-muted fs-7 mb-3">Coba kata kunci atau BLC lain.</p>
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
          <span className="text-muted fs-7">Showing {showingStart} to {showingEnd} of {filteredInstruktur.length} entries</span>
          <nav className="kategori-pagination" aria-label="Pagination instruktur">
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
            <p className="mb-0">Pilihan BLC mengikuti Manajemen Lokasi BLC. Perubahan nama lokasi otomatis diterapkan pada data instruktur.</p>
          </div>
        </div>
      </section>

      {formOpen && (
        <div className="materi-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setFormOpen(false); }}>
          <section className="materi-modal instruktur-modal" role="dialog" aria-modal="true" aria-labelledby="instruktur-form-title">
            <div className="materi-modal-header d-flex align-items-start justify-content-between gap-3">
              <div>
                <p className="text-white text-opacity-75 fs-7 mb-1">Profil Instruktur</p>
                <h2 id="instruktur-form-title" className="fs-4 fw-bold mb-0">{editingId ? "Ubah Instruktur" : "Tambah Instruktur"}</h2>
              </div>
              <button type="button" className="materi-modal-close" aria-label="Tutup formulir" onClick={() => setFormOpen(false)}><X size={19} /></button>
            </div>

            <form onSubmit={simpanInstruktur} noValidate>
              <div className="materi-modal-body">
                {formError && <div className="alert alert-danger py-2 fs-7" role="alert">{formError}</div>}

                <div className="row g-3">
                  <div className="col-12 col-md-5">
                    <label htmlFor="instruktur-nip" className="form-label fw-semibold text-gray-800">NIP <span className="text-danger">*</span></label>
                    <input
                      id="instruktur-nip"
                      className="form-control"
                      value={nip}
                      onChange={(event) => { setNip(event.target.value.replace(/\D/g, "")); setFormError(""); }}
                      placeholder="Nomor Induk Pegawai"
                      inputMode="numeric"
                      maxLength={20}
                      autoFocus
                      required
                    />
                  </div>
                  <div className="col-12 col-md-7">
                    <label htmlFor="instruktur-nama" className="form-label fw-semibold text-gray-800">Nama Instruktur <span className="text-danger">*</span></label>
                    <input
                      id="instruktur-nama"
                      className="form-control"
                      value={nama}
                      onChange={(event) => { setNama(event.target.value); setFormError(""); }}
                      placeholder="Contoh: Andi Pratama"
                      maxLength={100}
                      required
                    />
                  </div>
                </div>

                <div className="row g-3 mt-0">
                  <div className="col-12 col-md-7">
                    <label htmlFor="instruktur-email" className="form-label fw-semibold text-gray-800"><Mail size={13} className="me-1 text-blue-500" />Email</label>
                    <input
                      id="instruktur-email"
                      type="email"
                      className="form-control"
                      value={email}
                      onChange={(event) => { setEmail(event.target.value); setFormError(""); }}
                      placeholder="nama@blc.surabaya.go.id"
                      maxLength={120}
                    />
                  </div>
                  <div className="col-12 col-md-5">
                    <label htmlFor="instruktur-telepon" className="form-label fw-semibold text-gray-800"><Phone size={13} className="me-1 text-blue-500" />No. Telepon</label>
                    <input
                      id="instruktur-telepon"
                      type="tel"
                      className="form-control"
                      value={telepon}
                      onChange={(event) => setTelepon(event.target.value)}
                      placeholder="08xxxxxxxxxx"
                      maxLength={20}
                    />
                  </div>
                </div>

                <div className="mt-3">
                  <label htmlFor="instruktur-lokasi" className="form-label fw-semibold text-gray-800">BLC Penempatan <span className="text-danger">*</span></label>
                  <select
                    id="instruktur-lokasi"
                    className="form-select"
                    value={lokasiId}
                    onChange={(event) => { setLokasiId(event.target.value); setFormError(""); }}
                    required
                  >
                    <option value="" disabled>Pilih BLC</option>
                    {lokasiList.map((lokasi) => <option value={lokasi.id} key={lokasi.id}>{lokasi.nama}</option>)}
                  </select>
                  {lokasiTerpilih && <p className="text-muted fs-8 mt-2 mb-0">{lokasiTerpilih.alamat}</p>}
                </div>

                <div className="mt-3">
                  <label htmlFor="instruktur-keahlian" className="form-label fw-semibold text-gray-800">Bidang Keahlian</label>
                  <input
                    id="instruktur-keahlian"
                    className="form-control"
                    value={keahlian}
                    onChange={(event) => setKeahlian(event.target.value)}
                    placeholder="Contoh: Desain Grafis"
                    maxLength={120}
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

      {deleteTarget && (
        <div className="materi-modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setDeleteTarget(null); }}>
          <section className="materi-modal" style={{ maxWidth: 430 }} role="alertdialog" aria-modal="true" aria-labelledby="instruktur-delete-title">
            <div className="materi-modal-body text-center pt-5">
              <span className="symbol symbol-55px mb-4"><span className="symbol-label bg-red-100 text-red-600"><Trash2 size={24} /></span></span>
              <h2 id="instruktur-delete-title" className="fs-5 fw-bold text-gray-900 mb-2">Hapus instruktur ini?</h2>
              <p className="text-muted mb-0">Data <strong className="text-gray-800">“{deleteTarget.nama}”</strong> akan dihapus dari daftar instruktur.</p>
            </div>
            <div className="d-flex justify-content-center gap-3 px-4 pb-5">
              <button type="button" className="btn btn-light" onClick={() => setDeleteTarget(null)}>Batal</button>
              <button type="button" className="btn btn-danger d-inline-flex align-items-center gap-2" onClick={hapusInstruktur}><Trash2 size={16} /> Hapus</button>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
