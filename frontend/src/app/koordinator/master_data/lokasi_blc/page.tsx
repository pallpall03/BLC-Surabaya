"use client";

import { type FormEvent, useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Home,
  MapPin,
  Monitor,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { useCrudNotification } from "@/components/CrudNotification";
import KoordinatorStatCard from "@/components/koordinator/KoordinatorStatCard";
import { DATA_LOKASI, INITIAL_INSTRUKTUR, type LokasiItem } from "../data";

const AREA_OPTIONS = [
  "Surabaya Pusat",
  "Surabaya Utara",
  "Surabaya Timur",
  "Surabaya Selatan",
  "Surabaya Barat",
] as const;

export default function LokasiBlcPage() {
  const { showNotification } = useCrudNotification();
  const [lokasiList, setLokasiList] = useState<LokasiItem[]>(DATA_LOKASI);
  const instrukturList = INITIAL_INSTRUKTUR;
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [nama, setNama] = useState("");
  const [alamat, setAlamat] = useState("");
  const [wilayah, setWilayah] = useState("");
  const [area, setArea] = useState<string>(AREA_OPTIONS[0]);
  const [slotPc, setSlotPc] = useState("20");
  const [jadwal, setJadwal] = useState("Senin - Jumat, 08:00 - 16:00");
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
      `${item.nama} ${item.alamat} ${item.wilayah} ${item.area} ${item.jadwal}`
        .toLocaleLowerCase("id")
        .includes(keyword)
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
  const jumlahInstruktur = (lokasiId: number) => (
    instrukturList.filter((instruktur) => instruktur.lokasiId === lokasiId).length
  );

  const resetForm = () => {
    setEditingId(null);
    setNama("");
    setAlamat("");
    setWilayah("");
    setArea(AREA_OPTIONS[0]);
    setSlotPc("20");
    setJadwal("Senin - Jumat, 08:00 - 16:00");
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
    setWilayah(item.wilayah);
    setArea(item.area);
    setSlotPc(String(item.slotPc));
    setJadwal(item.jadwal);
    setAktif(item.aktif);
    setFormError("");
    setFormOpen(true);
  };

  const simpanLokasi = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const namaBersih = nama.trim();
    const alamatBersih = alamat.trim();
    const wilayahBersih = wilayah.trim();
    const jadwalBersih = jadwal.trim();
    const slotAngka = Number(slotPc);

    if (!namaBersih) {
      setFormError("Nama BLC wajib diisi.");
      showNotification({ type: "error", title: "Lokasi gagal disimpan", message: "Nama BLC wajib diisi." });
      return;
    }
    if (!alamatBersih || !wilayahBersih) {
      setFormError("Alamat dan wilayah wajib diisi.");
      showNotification({ type: "error", title: "Lokasi gagal disimpan", message: "Alamat dan wilayah wajib diisi." });
      return;
    }
    if (!Number.isFinite(slotAngka) || slotAngka < 1) {
      setFormError("Slot PC harus berupa angka minimal 1.");
      showNotification({ type: "error", title: "Lokasi gagal disimpan", message: "Slot PC harus minimal 1." });
      return;
    }
    if (!jadwalBersih) {
      setFormError("Jadwal operasional wajib diisi.");
      showNotification({ type: "error", title: "Lokasi gagal disimpan", message: "Jadwal operasional wajib diisi." });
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
        item.id === editingId
          ? {
              ...item,
              nama: namaBersih,
              alamat: alamatBersih,
              wilayah: wilayahBersih,
              area,
              slotPc: slotAngka,
              jadwal: jadwalBersih,
              aktif,
            }
          : item
      )));
      showNotification({ type: "success", title: "Lokasi diperbarui", message: `Data BLC ${namaBersih} berhasil diperbarui.` });
    } else {
      setLokasiList((items) => [
        {
          id: Math.max(0, ...items.map((item) => item.id)) + 1,
          nama: namaBersih,
          alamat: alamatBersih,
          wilayah: wilayahBersih,
          area,
          slotPc: slotAngka,
          jadwal: jadwalBersih,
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
    const jumlahTerkait = jumlahInstruktur(deleteTarget.id);
    if (jumlahTerkait > 0) {
      setDeleteTarget(null);
      showNotification({
        type: "error",
        title: "Lokasi tidak dapat dihapus",
        message: `Pindahkan ${jumlahTerkait} instruktur ke BLC lain terlebih dahulu.`,
      });
      return;
    }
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
            <p className="mb-0 text-white text-opacity-75">Kelola lokasi BLC, alamat & wilayah, area, kapasitas PC, jadwal, dan statusnya.</p>
          </div>
          <span className="symbol symbol-55px flex-shrink-0" aria-hidden="true">
            <span className="symbol-label bg-white bg-opacity-15 text-white"><MapPin size={27} /></span>
          </span>
        </div>
      </section>

      <section className="row g-4 mt-1" aria-label="Ringkasan lokasi BLC">
        <div className="col-12 col-sm-6 col-xl-4">
          <KoordinatorStatCard
            label="Total Lokasi BLC"
            value={lokasiList.length}
            icon={<MapPin size={22} />}
            tone="blue"
            badge={`${lokasiList.reduce((acc, item) => acc + item.slotPc, 0)} slot PC`}
          />
        </div>
        <div className="col-12 col-sm-6 col-xl-4">
          <KoordinatorStatCard
            label="Lokasi Aktif"
            value={jumlahAktif}
            icon={<CheckCircle2 size={22} />}
            tone="green"
            badge={`${lokasiList.length ? Math.round((jumlahAktif / lokasiList.length) * 100) : 0}% aktif`}
            trend="up"
          />
        </div>
        <div className="col-12 col-sm-6 col-xl-4">
          <KoordinatorStatCard
            label="Lokasi Non-aktif"
            value={jumlahNonAktif}
            icon={<MapPin size={22} />}
            tone="orange"
            badge={`${lokasiList.length ? Math.round((jumlahNonAktif / lokasiList.length) * 100) : 0}% non-aktif`}
            trend="down"
          />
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
              <p className="text-muted fs-7 mb-0">Daftar lokasi pelatihan BLC beserta wilayah, kapasitas PC, dan jadwal operasional.</p>
            </div>
          </div>
          <div className="d-flex flex-column flex-sm-row align-items-stretch align-items-sm-center gap-3 w-100 w-xl-auto">
            <div className="position-relative materi-search flex-grow-1" style={{ minWidth: 240 }}>
              <Search size={17} className="position-absolute text-gray-400" style={{ left: 13, top: 10, zIndex: 2 }} />
              <input
                type="search"
                className="form-control form-control-sm"
                style={{ paddingLeft: 38 }}
                placeholder="Cari BLC, alamat, wilayah, atau area…"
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
            <table className="table align-middle materi-table lokasiblc-table" style={{ minWidth: 980 }}>
              <caption className="visually-hidden">Daftar lokasi BLC Area</caption>
              <thead>
                <tr>
                  <th scope="col" style={{ width: 64 }} className="text-center">No.</th>
                  <th scope="col" style={{ width: "14%" }}>Nama BLC</th>
                  <th scope="col" style={{ width: "25%" }}>Alamat &amp; Wilayah</th>
                  <th scope="col" style={{ width: "14%" }}>Area</th>
                  <th scope="col" style={{ width: 96 }} className="text-center">Slot PC</th>
                  <th scope="col" style={{ width: "19%" }}>Jadwal</th>
                  <th scope="col" style={{ width: 120 }} className="text-center">Status</th>
                  <th scope="col" style={{ width: 112 }} className="text-center">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {visibleItems.map((item, index) => (
                  <tr key={item.id}>
                    <td className="text-center"><span className="materi-number">{startIndex + index + 1}</span></td>
                    <td>
                      <span className="lokasiblc-name">{item.nama}</span>
                    </td>
                    <td>
                      <div className="fw-semibold text-gray-800 fs-7">{item.alamat}</div>
                      <div className="text-muted fs-8 mt-1">{item.wilayah}</div>
                    </td>
                    <td>
                      <span className="koordinator-dot-badge tone-blue">{item.area}</span>
                    </td>
                    <td className="text-center">
                      <span className="d-inline-flex align-items-center gap-1 fw-bold text-gray-800">
                        <Monitor size={14} className="text-primary" /> {item.slotPc}
                      </span>
                    </td>
                    <td>
                      <span className="d-inline-flex align-items-center gap-1 text-gray-700 fs-7">
                        <Clock size={13} className="text-orange-500 flex-shrink-0" /> {item.jadwal}
                      </span>
                    </td>
                    <td className="text-center">
                      <span className={`koordinator-dot-badge ${item.aktif ? "tone-green" : "tone-orange"}`}>
                        {item.aktif ? "AKTIF" : "NON-AKTIF"}
                      </span>
                    </td>
                    <td>
                      <div className="d-flex justify-content-center gap-2">
                        <button type="button" className="koordinator-icon-btn edit" title={`Ubah ${item.nama}`} onClick={() => openEdit(item)} aria-label={`Ubah ${item.nama}`}>
                          <Pencil size={15} />
                        </button>
                        <button
                          type="button"
                          className="koordinator-icon-btn delete"
                          onClick={() => setDeleteTarget(item)}
                          aria-label={`Hapus ${item.nama}`}
                          title={jumlahInstruktur(item.id) ? "Masih digunakan instruktur" : `Hapus ${item.nama}`}
                          disabled={jumlahInstruktur(item.id) > 0}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {!visibleItems.length && (
                  <tr>
                    <td colSpan={8}>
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

                <div className="row g-3">
                  <div className="col-12 col-md-7">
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
                  <div className="col-12 col-md-5">
                    <label htmlFor="lokasiblc-area" className="form-label fw-semibold text-gray-800">Area <span className="text-danger">*</span></label>
                    <select
                      id="lokasiblc-area"
                      className="form-select"
                      value={area}
                      onChange={(event) => setArea(event.target.value)}
                    >
                      {AREA_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>{opt}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="mt-3">
                  <label htmlFor="lokasiblc-alamat" className="form-label fw-semibold text-gray-800">Alamat <span className="text-danger">*</span></label>
                  <input
                    id="lokasiblc-alamat"
                    className="form-control"
                    value={alamat}
                    onChange={(event) => { setAlamat(event.target.value); setFormError(""); }}
                    placeholder="Contoh: Jl. Raya Menganti - Wiyung"
                    maxLength={200}
                    required
                  />
                </div>

                <div className="row g-3 mt-0">
                  <div className="col-12 col-md-7">
                    <label htmlFor="lokasiblc-wilayah" className="form-label fw-semibold text-gray-800">Wilayah / Kecamatan <span className="text-danger">*</span></label>
                    <input
                      id="lokasiblc-wilayah"
                      className="form-control"
                      value={wilayah}
                      onChange={(event) => { setWilayah(event.target.value); setFormError(""); }}
                      placeholder="Contoh: Kec. Wiyung"
                      maxLength={100}
                      required
                    />
                  </div>
                  <div className="col-12 col-md-5">
                    <label htmlFor="lokasiblc-slot" className="form-label fw-semibold text-gray-800">Slot PC <span className="text-danger">*</span></label>
                    <input
                      id="lokasiblc-slot"
                      type="number"
                      min={1}
                      max={200}
                      className="form-control"
                      value={slotPc}
                      onChange={(event) => { setSlotPc(event.target.value); setFormError(""); }}
                      required
                    />
                  </div>
                </div>

                <div className="row g-3 mt-0">
                  <div className="col-12 col-md-8">
                    <label htmlFor="lokasiblc-jadwal" className="form-label fw-semibold text-gray-800">Jadwal <span className="text-danger">*</span></label>
                    <input
                      id="lokasiblc-jadwal"
                      className="form-control"
                      value={jadwal}
                      onChange={(event) => { setJadwal(event.target.value); setFormError(""); }}
                      placeholder="Contoh: Senin - Jumat, 08:00 - 16:00"
                      maxLength={120}
                      required
                    />
                  </div>
                  <div className="col-12 col-md-4">
                    <label htmlFor="lokasiblc-aktif" className="form-label fw-semibold text-gray-800">Status</label>
                    <select id="lokasiblc-aktif" className="form-select" value={aktif ? "ya" : "tidak"} onChange={(event) => setAktif(event.target.value === "ya")}>
                      <option value="ya">Aktif</option>
                      <option value="tidak">Non-Aktif</option>
                    </select>
                  </div>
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
              <p className="text-muted mb-0">Lokasi <strong className="text-gray-800">“{deleteTarget.nama}”</strong> akan dihapus dari daftar BLC Area.</p>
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
