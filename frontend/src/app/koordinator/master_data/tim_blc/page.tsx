"use client";

import { type ChangeEvent, type FormEvent, useEffect, useMemo, useState } from "react";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Home,
  ImagePlus,
  Mail,
  MapPin,
  Pencil,
  Phone,
  Plus,
  RotateCcw,
  Search,
  ShieldCheck,
  Trash2,
  UsersRound,
  UserX,
  X,
} from "lucide-react";
import { useCrudNotification } from "@/components/CrudNotification";

const JABATAN_TIM = ["Koordinator", "Admin", "Operator"] as const;

const AREA_BLC = [
  "Kantor Pusat",
  "Dukuh Menanggal",
  "Simomulyo",
  "DINKOMINFO",
  "Gayungan",
  "Mulyorejo",
];

type Gender = "L" | "P";

type TimItem = {
  id: number;
  nik: string;
  username: string;
  nama: string;
  gender: Gender;
  jabatan: string;
  area: string;
  email: string;
  telepon: string;
  alamat: string;
  foto: string | null;
  aktif: boolean;
};

const DATA_TIM: TimItem[] = [
  { id: 1, nik: "3517010101900001", username: "koordinator1", nama: "Rina Wulandari", gender: "P", jabatan: "Koordinator", area: "Kantor Pusat", email: "rina@blc.surabaya.go.id", telepon: "081234567801", alamat: "Jl. Sedati No. 1, Surabaya", foto: null, aktif: true },
  { id: 2, nik: "3517010203850002", username: "adminpusat", nama: "Bambang Setiawan", gender: "L", jabatan: "Admin", area: "Kantor Pusat", email: "bambang@blc.surabaya.go.id", telepon: "081234567802", alamat: "Jl. Gayungan No. 10, Surabaya", foto: null, aktif: true },
  { id: 3, nik: "3517011507920003", username: "op.menanggal", nama: "Sari Kusuma", gender: "P", jabatan: "Operator", area: "Dukuh Menanggal", email: "sari@blc.surabaya.go.id", telepon: "081234567803", alamat: "Jl. Menanggal No. 5, Surabaya", foto: null, aktif: true },
  { id: 4, nik: "3517012301800004", username: "koord.simomulyo", nama: "Agus Prabowo", gender: "L", jabatan: "Koordinator", area: "Simomulyo", email: "agus@blc.surabaya.go.id", telepon: "081234567804", alamat: "Jl. Simomulyo No. 20, Surabaya", foto: null, aktif: false },
  { id: 5, nik: "3517010608880005", username: "op.dinkominfo", nama: "Maya Anjani", gender: "P", jabatan: "Operator", area: "DINKOMINFO", email: "maya@blc.surabaya.go.id", telepon: "081234567805", alamat: "Jl. Jagir No. 3, Surabaya", foto: null, aktif: true },
  { id: 6, nik: "3517011204940006", username: "admin.gayungan", nama: "Dedi Kurniawan", gender: "L", jabatan: "Admin", area: "Gayungan", email: "dedi@blc.surabaya.go.id", telepon: "081234567806", alamat: "Jl. Gayungsari No. 8, Surabaya", foto: null, aktif: true },
  { id: 7, nik: "3517010808960007", username: "op.mulyorejo", nama: "Fitria Rahma", gender: "P", jabatan: "Operator", area: "Mulyorejo", email: "fitria@blc.surabaya.go.id", telepon: "081234567807", alamat: "Jl. Rungkut No. 12, Surabaya", foto: null, aktif: false },
  { id: 8, nik: "3517010101780008", username: "koord.pusat2", nama: "Hendra Gunawan", gender: "L", jabatan: "Koordinator", area: "Kantor Pusat", email: "hendra@blc.surabaya.go.id", telepon: "081234567808", alamat: "Jl. Kupang No. 30, Surabaya", foto: null, aktif: true },
];

const inisial = (nama: string) => nama.split(" ").filter(Boolean).slice(0, 2).map((kata) => kata[0].toUpperCase()).join("");

const nextId = (items: TimItem[]) => Math.max(0, ...items.map((item) => item.id)) + 1;

function bacaFoto(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error("Gagal membaca file foto."));
    reader.readAsDataURL(file);
  });
}

export default function TimBlcPage() {
  const { showNotification } = useCrudNotification();
  const [timList, setTimList] = useState<TimItem[]>(DATA_TIM);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [nik, setNik] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [nama, setNama] = useState("");
  const [gender, setGender] = useState<Gender | "">("");
  const [jabatan, setJabatan] = useState("");
  const [area, setArea] = useState("");
  const [email, setEmail] = useState("");
  const [telepon, setTelepon] = useState("");
  const [alamat, setAlamat] = useState("");
  const [foto, setFoto] = useState<string | null>(null);
  const [aktif, setAktif] = useState(true);
  const [formError, setFormError] = useState("");

  const [deleteTarget, setDeleteTarget] = useState<TimItem | null>(null);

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
    if (!keyword) return timList;
    return timList.filter((item) => (
      `${item.nik} ${item.username} ${item.nama} ${item.jabatan} ${item.area} ${item.alamat}`.toLocaleLowerCase("id").includes(keyword)
    ));
  }, [timList, query]);

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const startIndex = (currentPage - 1) * pageSize;
  const visibleItems = filteredItems.slice(startIndex, startIndex + pageSize);
  const showingStart = filteredItems.length ? startIndex + 1 : 0;
  const showingEnd = Math.min(startIndex + pageSize, filteredItems.length);
  const jumlahAktif = timList.filter((item) => item.aktif).length;
  const jumlahNonAktif = timList.length - jumlahAktif;

  const resetForm = () => {
    setEditingId(null);
    setNik("");
    setUsername("");
    setPassword("");
    setNama("");
    setGender("");
    setJabatan("");
    setArea("");
    setEmail("");
    setTelepon("");
    setAlamat("");
    setFoto(null);
    setAktif(true);
    setFormError("");
  };

  const openCreate = () => {
    resetForm();
    setFormOpen(true);
  };

  const openEdit = (item: TimItem) => {
    setEditingId(item.id);
    setNik(item.nik);
    setUsername(item.username);
    setPassword("");
    setNama(item.nama);
    setGender(item.gender);
    setJabatan(item.jabatan);
    setArea(item.area);
    setEmail(item.email);
    setTelepon(item.telepon);
    setAlamat(item.alamat);
    setFoto(item.foto);
    setAktif(item.aktif);
    setFormError("");
    setFormOpen(true);
  };

  const pilihFoto = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;
    event.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setFormError("Foto harus berupa file gambar.");
      return;
    }
    try {
      setFoto(await bacaFoto(file));
      setFormError("");
    } catch {
      setFormError("Foto tidak dapat dibaca. Coba file lain.");
    }
  };

  const simpanTim = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nikBersih = nik.trim();
    const usernameBersih = username.trim();
    const namaBersih = nama.trim();

    if (!nikBersih) {
      setFormError("NIK wajib diisi.");
      showNotification({ type: "error", title: "Data gagal disimpan", message: "NIK wajib diisi." });
      return;
    }
    if (!usernameBersih) {
      setFormError("Username wajib diisi.");
      showNotification({ type: "error", title: "Data gagal disimpan", message: "Username wajib diisi." });
      return;
    }
    if (!editingId && !password) {
      setFormError("Password wajib diisi.");
      showNotification({ type: "error", title: "Data gagal disimpan", message: "Password wajib diisi." });
      return;
    }
    if (!namaBersih) {
      setFormError("Nama lengkap wajib diisi.");
      showNotification({ type: "error", title: "Data gagal disimpan", message: "Nama lengkap wajib diisi." });
      return;
    }
    if (!jabatan) {
      setFormError("Pilih jabatan terlebih dahulu.");
      showNotification({ type: "error", title: "Data gagal disimpan", message: "Pilih jabatan terlebih dahulu." });
      return;
    }
    if (!area) {
      setFormError("Pilih BLC Area terlebih dahulu.");
      showNotification({ type: "error", title: "Data gagal disimpan", message: "Pilih BLC Area terlebih dahulu." });
      return;
    }
    const duplikat = timList.some((item) => (
      (item.username.toLocaleLowerCase("id") === usernameBersih.toLocaleLowerCase("id")
        || item.nik === nikBersih) && item.id !== editingId
    ));
    if (duplikat) {
      setFormError("Username atau NIK sudah digunakan. Periksa kembali data.");
      showNotification({ type: "error", title: "Data gagal disimpan", message: "Username atau NIK sudah digunakan. Periksa kembali data." });
      return;
    }

    if (editingId) {
      setTimList((items) => items.map((item) => (
        item.id === editingId
          ? { ...item, nik: nikBersih, username: usernameBersih, nama: namaBersih, gender: (gender || item.gender) as Gender, jabatan, area, email: email.trim(), telepon: telepon.trim(), alamat: alamat.trim(), foto, aktif }
          : item
      )));
      showNotification({ type: "success", title: "Tim diperbarui", message: `Data ${namaBersih} berhasil diperbarui.` });
    } else {
      setTimList((items) => [
        {
          id: nextId(items),
          nik: nikBersih,
          username: usernameBersih,
          nama: namaBersih,
          gender: (gender || "L") as Gender,
          jabatan,
          area,
          email: email.trim(),
          telepon: telepon.trim(),
          alamat: alamat.trim(),
          foto,
          aktif,
        },
        ...items,
      ]);
      showNotification({ type: "success", title: "Tim ditambahkan", message: `${namaBersih} berhasil ditambahkan ke tim BLC.` });
    }
    setFormOpen(false);
  };

  const hapusTim = () => {
    if (!deleteTarget) return;
    setTimList((items) => items.filter((item) => item.id !== deleteTarget.id));
    showNotification({ type: "success", title: "Tim dihapus", message: `Data ${deleteTarget.nama} berhasil dihapus.` });
    setDeleteTarget(null);
  };

  return (
    <main className="timblc-page">
      <section className="materi-page-header timblc-page-header">
        <div className="d-flex flex-column flex-lg-row align-items-lg-center justify-content-between gap-4">
          <div>
            <div className="materi-breadcrumb d-flex align-items-center gap-2 fs-7 fw-semibold mb-2">
              <Home size={14} /><span>Master Data</span><ChevronRight size={14} /><span>Manajemen Tim BLC</span>
            </div>
            <h1 className="fs-2 fw-bolder mb-2">Manajemen Tim BLC</h1>
            <p className="mb-0 text-white text-opacity-75">Kelola akun dan data anggota tim BLC beserta jabatannya.</p>
          </div>
          <span className="symbol symbol-55px flex-shrink-0" aria-hidden="true">
            <span className="symbol-label bg-white bg-opacity-15 text-white"><UsersRound size={27} /></span>
          </span>
        </div>
      </section>

      <section className="row g-4 mt-1" aria-label="Ringkasan tim BLC">
        <div className="col-12 col-sm-6 col-xl-4">
          <div className="card materi-stat-card h-100">
            <div className="card-body d-flex align-items-center gap-3 p-4">
              <span className="symbol symbol-45px flex-shrink-0"><span className="symbol-label bg-blue-100 text-blue-600"><UsersRound size={22} /></span></span>
              <div><span className="text-muted fs-7 fw-semibold d-block mb-1">Total anggota tim</span><strong className="text-gray-900 fs-2 fw-bolder">{timList.length}</strong></div>
            </div>
          </div>
        </div>
        <div className="col-12 col-sm-6 col-xl-4">
          <div className="card materi-stat-card h-100">
            <div className="card-body d-flex align-items-center gap-3 p-4">
              <span className="symbol symbol-45px flex-shrink-0"><span className="symbol-label bg-green-100 text-green-600"><ShieldCheck size={22} /></span></span>
              <div><span className="text-muted fs-7 fw-semibold d-block mb-1">Aktif</span><strong className="text-gray-900 fs-2 fw-bolder">{jumlahAktif}</strong></div>
            </div>
          </div>
        </div>
        <div className="col-12 col-sm-6 col-xl-4">
          <div className="card materi-stat-card h-100">
            <div className="card-body d-flex align-items-center gap-3 p-4">
              <span className="symbol symbol-45px flex-shrink-0"><span className="symbol-label bg-red-100 text-red-600"><UserX size={22} /></span></span>
              <div><span className="text-muted fs-7 fw-semibold d-block mb-1">Non-aktif</span><strong className="text-gray-900 fs-2 fw-bolder">{jumlahNonAktif}</strong></div>
            </div>
          </div>
        </div>
      </section>

      <section className="card materi-table-card timblc-table-card mt-4" aria-labelledby="timblc-table-title">
        <div className="card-header d-flex flex-column flex-xl-row align-items-xl-center justify-content-between gap-3 py-4 px-4 px-lg-5">
          <div className="d-flex align-items-center gap-3">
            <span className="symbol symbol-40px">
              <span className="symbol-label bg-blue-100 text-blue-600"><UsersRound size={20} /></span>
            </span>
            <div>
              <h2 id="timblc-table-title" className="fs-5 fw-bold text-gray-900 mb-1">Daftar Tim BLC</h2>
              <p className="text-muted fs-7 mb-0">Kelola data anggota tim BLC beserta area penugasannya.</p>
            </div>
          </div>
          <div className="d-flex flex-column flex-sm-row align-items-stretch align-items-sm-center gap-3 w-100 w-xl-auto">
            <div className="position-relative materi-search flex-grow-1" style={{ minWidth: 240 }}>
              <Search size={17} className="position-absolute text-gray-400" style={{ left: 13, top: 10, zIndex: 2 }} />
              <input
                type="search"
                className="form-control form-control-sm"
                style={{ paddingLeft: 38 }}
                placeholder="Cari NIK, nama, atau BLC Area…"
                aria-label="Cari anggota tim"
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setPage(1);
                }}
              />
            </div>
            <button type="button" className="btn btn-primary d-inline-flex align-items-center justify-content-center gap-2 flex-shrink-0" onClick={openCreate}>
              <Plus size={16} /> Tambah Tim
            </button>
          </div>
        </div>

        <div className="card-body p-4">
          <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3 mb-4">
            <div className="d-flex align-items-center gap-2 text-gray-700 fs-7">
              <label htmlFor="timblc-page-size">Show</label>
              <select
                id="timblc-page-size"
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
            <span className="text-muted fs-7">Menampilkan <strong className="text-gray-900">{filteredItems.length}</strong> dari {timList.length} anggota tim</span>
          </div>

          <div className="table-responsive">
            <table className="table align-middle materi-table timblc-table">
              <caption className="visually-hidden">Daftar anggota tim BLC</caption>
              <thead>
                <tr>
                  <th scope="col" style={{ width: 64 }}>No.</th>
                  <th scope="col">NIK</th>
                  <th scope="col">Nama</th>
                  <th scope="col" style={{ width: 70 }}>L/P</th>
                  <th scope="col">BLC Area</th>
                  <th scope="col">Alamat</th>
                  <th scope="col" style={{ width: 170 }} className="text-end">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {visibleItems.map((item, index) => (
                  <tr key={item.id}>
                    <td><span className="materi-number">{startIndex + index + 1}</span></td>
                    <td><span className="timblc-nik">{item.nik}</span></td>
                    <td>
                      <div className="d-flex align-items-center gap-2">
                        {item.foto ? (
                          /* eslint-disable-next-line @next/next/no-img-element */
                          <img className="timblc-avatar" src={item.foto} alt={`Foto ${item.nama}`} />
                        ) : (
                          <span className="timblc-avatar timblc-avatar-initial">{inisial(item.nama)}</span>
                        )}
                        <span className="timblc-name">{item.nama}</span>
                      </div>
                    </td>
                    <td><span className="badge bg-blue-100 text-blue-700 fs-8 fw-bold">{item.gender}</span></td>
                    <td><span className="d-inline-flex align-items-center gap-1 text-gray-700 fs-7 fw-semibold text-nowrap"><MapPin size={13} className="text-blue-500" />{item.area}</span></td>
                    <td><span className="timblc-address">{item.alamat || "-"}</span></td>
                    <td className="text-end">
                      <div className="d-flex justify-content-end gap-2">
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
                    <td colSpan={7}>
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
          <nav className="kategori-pagination" aria-label="Pagination tim BLC">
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
          <section className="materi-modal timblc-modal" role="dialog" aria-modal="true" aria-labelledby="timblc-form-title">
            <div className="materi-modal-header d-flex align-items-start justify-content-between gap-3">
              <div>
                <p className="text-white text-opacity-75 fs-7 mb-1">Tim BLC</p>
                <h2 id="timblc-form-title" className="fs-4 fw-bold mb-0">{editingId ? "Ubah Anggota Tim" : "Tambah Anggota Tim"}</h2>
              </div>
              <button type="button" className="materi-modal-close" aria-label="Tutup formulir" onClick={() => setFormOpen(false)} autoFocus><X size={19} /></button>
            </div>

            <form onSubmit={simpanTim} noValidate>
              <div className="materi-modal-body">
                {formError && <div className="alert alert-danger py-2 fs-7" role="alert">{formError}</div>}

                <div className="mb-3">
                  <label htmlFor="timblc-nik" className="form-label fw-semibold text-gray-800">NIK <span className="text-danger">*</span></label>
                  <input
                    id="timblc-nik"
                    className="form-control"
                    value={nik}
                    onChange={(event) => { setNik(event.target.value.replace(/\D/g, "")); setFormError(""); }}
                    placeholder="Nomor Induk Kependudukan"
                    inputMode="numeric"
                    maxLength={20}
                    required
                  />
                </div>

                <div className="row g-3">
                  <div className="col-12 col-md-6">
                    <label htmlFor="timblc-username" className="form-label fw-semibold text-gray-800">Username <span className="text-danger">*</span></label>
                    <input
                      id="timblc-username"
                      className="form-control"
                      value={username}
                      onChange={(event) => { setUsername(event.target.value); setFormError(""); }}
                      placeholder="Contoh: koordinator1"
                      maxLength={40}
                      autoFocus
                      required
                    />
                  </div>
                  <div className="col-12 col-md-6">
                    <label htmlFor="timblc-password" className="form-label fw-semibold text-gray-800">
                      Password {!editingId && <span className="text-danger">*</span>}
                    </label>
                    <input
                      id="timblc-password"
                      type="password"
                      className="form-control"
                      value={password}
                      onChange={(event) => { setPassword(event.target.value); setFormError(""); }}
                      placeholder={editingId ? "Kosongkan jika tidak diubah" : "Minimal 8 karakter"}
                      autoComplete="new-password"
                    />
                  </div>
                </div>

                <div className="mt-3">
                  <label htmlFor="timblc-nama" className="form-label fw-semibold text-gray-800">Nama Lengkap <span className="text-danger">*</span></label>
                  <input
                    id="timblc-nama"
                    className="form-control"
                    value={nama}
                    onChange={(event) => { setNama(event.target.value); setFormError(""); }}
                    placeholder="Contoh: Rina Wulandari"
                    maxLength={100}
                    required
                  />
                </div>

                <div className="row g-3 mt-0">
                  <div className="col-12 col-md-4">
                    <label htmlFor="timblc-gender" className="form-label fw-semibold text-gray-800">Jenis Kelamin</label>
                    <select id="timblc-gender" className="form-select" value={gender} onChange={(event) => setGender(event.target.value as Gender)}>
                      <option value="L">Laki-laki (L)</option>
                      <option value="P">Perempuan (P)</option>
                    </select>
                  </div>
                  <div className="col-12 col-md-4">
                    <label htmlFor="timblc-jabatan" className="form-label fw-semibold text-gray-800">Jabatan <span className="text-danger">*</span></label>
                    <select id="timblc-jabatan" className="form-select" value={jabatan} onChange={(event) => { setJabatan(event.target.value); setFormError(""); }} required>
                      <option value="">-- Pilih Jabatan --</option>
                      {JABATAN_TIM.map((item) => <option key={item} value={item}>{item}</option>)}
                    </select>
                  </div>
                  <div className="col-12 col-md-4">
                    <label htmlFor="timblc-area" className="form-label fw-semibold text-gray-800">BLC Area <span className="text-danger">*</span></label>
                    <select id="timblc-area" className="form-select" value={area} onChange={(event) => { setArea(event.target.value); setFormError(""); }} required>
                      <option value="">-- Pilih Area --</option>
                      {AREA_BLC.map((item) => <option key={item} value={item}>{item}</option>)}
                    </select>
                  </div>
                </div>

                <div className="row g-3 mt-0">
                  <div className="col-12 col-md-6">
                    <label htmlFor="timblc-email" className="form-label fw-semibold text-gray-800"><Mail size={13} className="me-1 text-blue-500" />Email</label>
                    <input id="timblc-email" type="email" className="form-control" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="nama@blc.surabaya.go.id" />
                  </div>
                  <div className="col-12 col-md-6">
                    <label htmlFor="timblc-telepon" className="form-label fw-semibold text-gray-800"><Phone size={13} className="me-1 text-blue-500" />No. Telpon</label>
                    <input id="timblc-telepon" type="tel" className="form-control" value={telepon} onChange={(event) => setTelepon(event.target.value)} placeholder="08xxxxxxxxxx" />
                  </div>
                </div>

                <div className="mt-3">
                  <label htmlFor="timblc-alamat" className="form-label fw-semibold text-gray-800">Alamat</label>
                  <textarea
                    id="timblc-alamat"
                    className="form-control"
                    value={alamat}
                    onChange={(event) => setAlamat(event.target.value)}
                    placeholder="Alamat tempat tinggal"
                    rows={2}
                  />
                </div>

                <div className="mt-3">
                  <span className="form-label fw-semibold text-gray-800 d-block mb-2">Foto</span>
                  {foto ? (
                    <div className="soal-upload-preview timblc-upload-preview">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={foto} alt={`Pratinjau foto ${nama}`} />
                      <div className="soal-upload-preview__toolbar">
                        <button type="button" className="btn btn-sm btn-light d-inline-flex align-items-center gap-1" onClick={() => setFoto(null)}>
                          <X size={13} /> Hapus Foto
                        </button>
                      </div>
                    </div>
                  ) : (
                    <label className="soal-upload" htmlFor="timblc-foto">
                      <span className="soal-upload__icon"><ImagePlus size={20} /></span>
                      <span className="soal-upload__title">Klik untuk pilih foto</span>
                      <span className="soal-upload__hint">Format gambar, maksimal 2 MB.</span>
                    </label>
                  )}
                  <input id="timblc-foto" type="file" className="visually-hidden" accept="image/*" onChange={pilihFoto} />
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
          <section className="materi-modal" style={{ maxWidth: 430 }} role="alertdialog" aria-modal="true" aria-labelledby="timblc-delete-title">
            <div className="materi-modal-body text-center pt-5">
              <span className="symbol symbol-55px mb-4">
                <span className="symbol-label bg-red-100 text-red-600"><Trash2 size={24} /></span>
              </span>
              <h2 id="timblc-delete-title" className="fs-5 fw-bold text-gray-900 mb-2">Hapus anggota tim ini?</h2>
              <p className="text-muted mb-0">Data <strong className="text-gray-800">“{deleteTarget.nama}”</strong> ({deleteTarget.username}) akan dihapus dari daftar tim BLC.</p>
            </div>
            <div className="d-flex justify-content-center gap-3 px-4 pb-5">
              <button type="button" className="btn btn-light" onClick={() => setDeleteTarget(null)}>Batal</button>
              <button type="button" className="btn btn-danger d-inline-flex align-items-center gap-2" onClick={hapusTim}><Trash2 size={16} /> Hapus</button>
            </div>
          </section>
        </div>
      )}
    </main>
  );
}
