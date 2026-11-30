
"use client";

import { useMemo, useState } from "react";
import {
  Search,
  Plus,
  Users,
  UserCheck,
  UserMinus,
  MapPin,
  CalendarDays,
  Clock3,
  Pencil,
  X,
  Save,
  Filter,
} from "lucide-react";

// ================= TIPE DATA INSTRUKTUR =================
type Instruktur = {
  id: number;
  nik: string;
  nama: string;
  keahlian: string;
  email: string;
  telepon: string;
  lokasi: string;
  program: string;
  tanggal: string;
  jam: string;
  status: "Sudah ditempatkan" | "Belum ditempatkan";
};

// ================= DATA DUMMY INSTRUKTUR =================
// Data ini hanya untuk tampilan frontend.
const dataAwal: Instruktur[] = [
  {
    id: 1,
    nik: "3578010101900001",
    nama: "Andi Pratama",
    keahlian: "Microsoft Office",
    email: "andi@example.com",
    telepon: "081234567801",
    lokasi: "BLC Kecamatan A",
    program: "Microsoft Office",
    tanggal: "2026-12-01",
    jam: "08:00",
    status: "Sudah ditempatkan",
  },
  {
    id: 2,
    nik: "3578010202910002",
    nama: "Sinta Maharani",
    keahlian: "Desain Grafis",
    email: "sinta@example.com",
    telepon: "081234567802",
    lokasi: "BLC Kecamatan B",
    program: "Desain Grafis",
    tanggal: "2026-12-02",
    jam: "09:00",
    status: "Sudah ditempatkan",
  },
  {
    id: 3,
    nik: "3578010303920003",
    nama: "Budi Santoso",
    keahlian: "Pemrograman Dasar",
    email: "budi@example.com",
    telepon: "081234567803",
    lokasi: "",
    program: "",
    tanggal: "",
    jam: "",
    status: "Belum ditempatkan",
  },
  {
    id: 4,
    nik: "3578010404930004",
    nama: "Dewi Anggraini",
    keahlian: "Internet dan Digital",
    email: "dewi@example.com",
    telepon: "081234567804",
    lokasi: "BLC Kecamatan C",
    program: "Internet dan Digital",
    tanggal: "2026-12-03",
    jam: "10:00",
    status: "Sudah ditempatkan",
  },
  {
    id: 5,
    nik: "3578010505940005",
    nama: "Rizky Firmansyah",
    keahlian: "Pemrograman Dasar",
    email: "rizky@example.com",
    telepon: "081234567805",
    lokasi: "",
    program: "",
    tanggal: "",
    jam: "",
    status: "Belum ditempatkan",
  },
];

// ================= DAFTAR LOKASI DUMMY =================
const daftarLokasi = [
  "BLC Kecamatan A",
  "BLC Kecamatan B",
  "BLC Kecamatan C",
  "BLC Kecamatan D",
];

// ================= DAFTAR PROGRAM PELATIHAN =================
const daftarProgram = [
  "Microsoft Office",
  "Desain Grafis",
  "Pemrograman Dasar",
  "Internet dan Digital",
  "Digital Marketing",
];

// ================= HALAMAN MASTER MANAJEMEN TIM =================
export default function ManajemenTimPage() {
  // ================= STATE DATA DAN FILTER =================
  const [instruktur, setInstruktur] = useState<Instruktur[]>(dataAwal);
  const [kataKunci, setKataKunci] = useState("");
  const [filterStatus, setFilterStatus] = useState("Semua");

  // ================= STATE MODAL PENEMPATAN =================
  const [modalTerbuka, setModalTerbuka] = useState(false);
  const [instrukturDipilih, setInstrukturDipilih] =
    useState<Instruktur | null>(null);

  // ================= STATE FORM PENEMPATAN =================
  const [lokasi, setLokasi] = useState("");
  const [program, setProgram] = useState("");
  const [tanggal, setTanggal] = useState("");
  const [jam, setJam] = useState("");

  // ================= STATE MODAL TAMBAH ANGGOTA =================
  const [modalTambahTerbuka, setModalTambahTerbuka] = useState(false);

  // ================= STATE FORM TAMBAH ANGGOTA =================
  const [nikBaru, setNikBaru] = useState("");
  const [namaBaru, setNamaBaru] = useState("");
  const [keahlianBaru, setKeahlianBaru] = useState("");
  const [emailBaru, setEmailBaru] = useState("");
  const [teleponBaru, setTeleponBaru] = useState("");
  const [errorNIK, setErrorNIK] = useState("");

  // ================= HITUNG STATISTIK =================
  const totalInstruktur = instruktur.length;

  const sudahDitempatkan = instruktur.filter(
    (item) => item.status === "Sudah ditempatkan"
  ).length;

  const belumDitempatkan = instruktur.filter(
    (item) => item.status === "Belum ditempatkan"
  ).length;

  // ================= PENCARIAN DAN FILTER TABEL =================
  const dataTampil = useMemo(() => {
    return instruktur.filter((item) => {
      const kataKunciLower = kataKunci.toLowerCase();

      const cocokPencarian =
        item.nama.toLowerCase().includes(kataKunciLower) ||
        item.nik.includes(kataKunci) ||
        item.email.toLowerCase().includes(kataKunciLower);

      const cocokStatus =
        filterStatus === "Semua" || item.status === filterStatus;

      return cocokPencarian && cocokStatus;
    });
  }, [instruktur, kataKunci, filterStatus]);

  // ================= RESET FORM TAMBAH ANGGOTA =================
  const resetFormTambah = () => {
    setNikBaru("");
    setNamaBaru("");
    setKeahlianBaru("");
    setEmailBaru("");
    setTeleponBaru("");
    setErrorNIK("");
  };

  // ================= BUKA MODAL TAMBAH ANGGOTA =================
  const bukaModalTambah = () => {
    resetFormTambah();
    setModalTambahTerbuka(true);
  };

  // ================= TUTUP MODAL TAMBAH ANGGOTA =================
  const tutupModalTambah = () => {
    setModalTambahTerbuka(false);
    resetFormTambah();
  };

  // ================= SIMPAN ANGGOTA BARU =================
  const simpanAnggotaBaru = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const nikBersih = nikBaru.trim();
    const namaBersih = namaBaru.trim();

    // Validasi NIK harus 16 digit.
    if (!/^\d{16}$/.test(nikBersih)) {
      setErrorNIK("NIK harus terdiri dari 16 angka.");
      return;
    }

    // Validasi NIK tidak boleh sama.
    const nikSudahAda = instruktur.some(
      (item) => item.nik === nikBersih
    );

    if (nikSudahAda) {
      setErrorNIK("NIK sudah terdaftar. Silakan gunakan NIK lain.");
      return;
    }

    // Membuat data anggota baru.
    const anggotaBaru: Instruktur = {
      id: Math.max(0, ...instruktur.map((item) => item.id)) + 1,
      nik: nikBersih,
      nama: namaBersih,
      keahlian: keahlianBaru,
      email: emailBaru.trim(),
      telepon: teleponBaru.trim(),
      lokasi: "",
      program: "",
      tanggal: "",
      jam: "",
      status: "Belum ditempatkan",
    };

    // Menambahkan anggota ke daftar instruktur.
    setInstruktur((dataLama) => [...dataLama, anggotaBaru]);

    // Menutup modal setelah berhasil disimpan.
    tutupModalTambah();
  };

  // ================= BUKA MODAL PENEMPATAN =================
  const bukaModal = (item: Instruktur) => {
    setInstrukturDipilih(item);
    setLokasi(item.lokasi);
    setProgram(item.program || item.keahlian);
    setTanggal(item.tanggal);
    setJam(item.jam);
    setModalTerbuka(true);
  };

  // ================= TUTUP MODAL PENEMPATAN =================
  const tutupModal = () => {
    setModalTerbuka(false);
    setInstrukturDipilih(null);
    setLokasi("");
    setProgram("");
    setTanggal("");
    setJam("");
  };

  // ================= SIMPAN PENEMPATAN =================
  // Perubahan hanya disimpan sementara di state frontend.
  const simpanPenempatan = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!instrukturDipilih || !lokasi || !program || !tanggal || !jam) {
      return;
    }

    setInstruktur((dataLama) =>
      dataLama.map((item) =>
        item.id === instrukturDipilih.id
          ? {
              ...item,
              lokasi,
              program,
              tanggal,
              jam,
              status: "Sudah ditempatkan",
            }
          : item
      )
    );

    tutupModal();
  };

  return (
    <div className="tl-page">

      <section className="card tl-page-header">
        <div className="card-body d-flex align-items-center justify-content-between gap-4">
          <div>
            <p className="text-white-50 fs-8 fw-semibold text-uppercase tracking-wider mb-2">
              Team Leader / Manajemen Tim
            </p>
            <h1 className="fs-2 fw-bolder mb-2">Master Manajemen Tim BLC</h1>
            <p className="text-white-50 fs-7 lh-lg mb-0">
              Kelola data instruktur dan atur penempatan lokasi pelatihan.
            </p>
          </div>
          <span className="tl-header-icon"><Users size={29} /></span>
        </div>
      </section>

      {/* ================= KARTU STATISTIK ================= */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">

        {/* TOTAL INSTRUKTUR */}
        <div className="card tl-stat-card h-100">
          <div className="card-body flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Total Instruktur</p>
              <h2 className="mt-2 text-3xl font-extrabold text-slate-900">
                {totalInstruktur}
              </h2>
            </div>

            <div className="tl-stat-icon tl-icon-green">
              <Users size={23} />
            </div>
          </div>
        </div>

        {/* SUDAH DITEMPATKAN */}
        <div className="card tl-stat-card h-100">
          <div className="card-body flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Sudah Ditempatkan</p>
              <h2 className="mt-2 text-3xl font-extrabold text-emerald-700">
                {sudahDitempatkan}
              </h2>
            </div>

            <div className="tl-stat-icon tl-icon-green">
              <UserCheck size={23} />
            </div>
          </div>
        </div>

        {/* BELUM DITEMPATKAN */}
        <div className="card tl-stat-card h-100">
          <div className="card-body flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Belum Ditempatkan</p>
              <h2 className="mt-2 text-3xl font-extrabold text-orange-600">
                {belumDitempatkan}
              </h2>
            </div>

            <div className="tl-stat-icon tl-icon-orange">
              <UserMinus size={23} />
            </div>
          </div>
        </div>
      </section>

      {/* ================= TABEL MASTER INSTRUKTUR ================= */}
      <section className="card tl-table-card">

        {/* JUDUL TABEL DAN TOMBOL TAMBAH */}
        <div className="card-header flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <h3 className="font-bold text-slate-900">
              Data Instruktur BLC
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              Daftar instruktur yang dapat dikelola penempatannya.
            </p>
          </div>

          {/* TOMBOL TAMBAH ANGGOTA */}
          <button
            type="button"
            onClick={bukaModalTambah}
            className="btn btn-primary"
          >
            <Plus size={18} />
            Tambah Anggota
          </button>
        </div>

        {/* ================= PENCARIAN DAN FILTER ================= */}
        <div className="card-body flex flex-col gap-3 border-bottom md:flex-row md:items-center md:justify-between">

          {/* INPUT PENCARIAN */}
          <div className="position-relative w-100 md:w-400px">
            <Search
              size={18}
              className="position-absolute top-50 start-0 translate-middle-y ms-4 text-muted"
            />

            <input
              type="text"
              value={kataKunci}
              onChange={(event) => setKataKunci(event.target.value)}
              placeholder="Cari nama, NIK, atau email..."
              className="form-control form-control-solid ps-10"
            />
          </div>

          {/* FILTER STATUS */}
          <div className="flex items-center gap-2">
            <Filter size={17} className="text-slate-400" />

            <select
              value={filterStatus}
              onChange={(event) => setFilterStatus(event.target.value)}
              className="form-select form-select-solid w-auto"
            >
              <option value="Semua">Semua Status</option>
              <option value="Sudah ditempatkan">Sudah ditempatkan</option>
              <option value="Belum ditempatkan">Belum ditempatkan</option>
            </select>
          </div>
        </div>

        {/* ================= ISI TABEL INSTRUKTUR ================= */}
        <div className="table-responsive">
          <table className="table table-row-bordered table-row-dashed align-middle" style={{ minWidth: 1150 }}>
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-5 py-4">No.</th>
                <th className="px-5 py-4">NIK</th>
                <th className="px-5 py-4">Nama Instruktur</th>
                <th className="px-5 py-4">Keahlian</th>
                <th className="px-5 py-4">Lokasi Pelatihan</th>
                <th className="px-5 py-4">Jadwal</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4 text-center">Aksi</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {dataTampil.length > 0 ? (
                dataTampil.map((item, index) => (
                  <tr key={item.id} className="transition hover:bg-slate-50">

                    {/* NOMOR URUT */}
                    <td className="px-5 py-4 text-slate-500">
                      {index + 1}
                    </td>

                    {/* NIK INSTRUKTUR */}
                    <td className="px-5 py-4 font-medium text-slate-700">
                      {item.nik}
                    </td>

                    {/* IDENTITAS INSTRUKTUR */}
                    <td className="px-5 py-4">
                      <p className="font-semibold text-slate-800">
                        {item.nama}
                      </p>

                      <p className="mt-1 text-xs text-slate-400">
                        {item.email}
                      </p>
                    </td>

                    {/* KEAHLIAN */}
                    <td className="px-5 py-4 text-slate-600">
                      {item.keahlian}
                    </td>

                    {/* LOKASI */}
                    <td className="px-5 py-4">
                      {item.lokasi ? (
                        <div className="flex items-center gap-2 text-slate-600">
                          <MapPin size={15} className="text-green-700" />
                          {item.lokasi}
                        </div>
                      ) : (
                        <span className="text-slate-400">
                          Belum ditentukan
                        </span>
                      )}
                    </td>

                    {/* JADWAL */}
                    <td className="px-5 py-4 text-slate-600">
                      {item.tanggal ? (
                        <div>
                          <p className="flex items-center gap-2">
                            <CalendarDays size={14} />
                            {item.tanggal}
                          </p>

                          <p className="mt-1 flex items-center gap-2 text-xs text-slate-400">
                            <Clock3 size={13} />
                            {item.jam}
                          </p>
                        </div>
                      ) : (
                        "-"
                      )}
                    </td>

                    {/* STATUS PENEMPATAN */}
                    <td className="px-5 py-4">
                      {item.status === "Sudah ditempatkan" ? (
                        <span className="badge badge-light-success">
                          Sudah ditempatkan
                        </span>
                      ) : (
                        <span className="badge badge-light-warning">
                          Belum ditempatkan
                        </span>
                      )}
                    </td>

                    {/* TOMBOL ATUR PENEMPATAN */}
                    <td className="px-5 py-4 text-center">
                      <button
                        onClick={() => bukaModal(item)}
                        className="btn btn-sm btn-light"
                      >
                        <Pencil size={14} />
                        {item.status === "Sudah ditempatkan"
                          ? "Ubah"
                          : "Atur Penempatan"}
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={8}
                    className="px-5 py-12 text-center text-sm text-slate-400"
                  >
                    Data instruktur tidak ditemukan.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* ================= FOOTER TABEL ================= */}
        <div className="card-body border-top py-3">
          <p className="text-xs text-slate-400">
            Menampilkan {dataTampil.length} dari {totalInstruktur} instruktur
          </p>
        </div>
      </section>

      {/* ================= MODAL TAMBAH ANGGOTA ================= */}
      {modalTambahTerbuka && (
        <div className="modal fade show" role="dialog" aria-modal="true" aria-labelledby="modal-tambah-anggota-title">

          {/* KOTAK MODAL TAMBAH */}
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="modal-content">

            {/* HEADER MODAL */}
            <div className="modal-header flex items-center justify-content-between gap-3">
              <div>
                <h3 id="modal-tambah-anggota-title" className="text-lg font-bold text-slate-900">
                  Tambah Anggota Tim
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  Masukkan identitas anggota instruktur BLC yang baru.
                </p>
              </div>

              <button
                type="button"
                onClick={tutupModalTambah}
                className="btn btn-sm btn-icon"
                aria-label="Tutup modal"
              >
                <X size={20} />
              </button>
            </div>

            {/* FORM TAMBAH ANGGOTA */}
            <form onSubmit={simpanAnggotaBaru}>

              <div className="modal-body d-grid gap-4">

                {/* INPUT NIK */}
                <div>
                  <label className="tl-form-label">
                    NIK <span className="text-red-500">*</span>
                  </label>

                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={16}
                    required
                    value={nikBaru}
                    onChange={(event) => {
                      setNikBaru(
                        event.target.value.replace(/\D/g, "").slice(0, 16)
                      );
                      setErrorNIK("");
                    }}
                    placeholder="Masukkan 16 digit NIK"
                    className={`form-control form-control-solid ${errorNIK ? "tl-invalid" : ""}`}
                  />

                  <div className="mt-1 flex justify-between gap-2">
                    <p className="text-xs text-slate-400">
                      NIK harus terdiri dari 16 angka.
                    </p>
                    <p className="text-xs text-slate-400">
                      {nikBaru.length}/16
                    </p>
                  </div>

                  {/* PESAN ERROR NIK */}
                  {errorNIK && (
                    <p className="mt-2 text-xs font-medium text-red-600">
                      {errorNIK}
                    </p>
                  )}
                </div>

                {/* INPUT NAMA */}
                <div>
                  <label className="tl-form-label">
                    Nama Lengkap <span className="text-red-500">*</span>
                  </label>

                  <input
                    type="text"
                    required
                    value={namaBaru}
                    onChange={(event) => setNamaBaru(event.target.value)}
                    placeholder="Masukkan nama lengkap"
                    className="form-control form-control-solid"
                  />
                </div>

                {/* INPUT KEAHLIAN */}
                <div>
                  <label className="tl-form-label">
                    Keahlian <span className="text-red-500">*</span>
                  </label>

                  <select
                    required
                    value={keahlianBaru}
                    onChange={(event) => setKeahlianBaru(event.target.value)}
                    className="form-select form-select-solid"
                  >
                    <option value="">Pilih keahlian</option>
                    {daftarProgram.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>

                {/* INPUT EMAIL DAN TELEPON */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                  {/* EMAIL */}
                  <div>
                    <label className="tl-form-label">
                      Email <span className="text-red-500">*</span>
                    </label>

                    <input
                      type="email"
                      required
                      value={emailBaru}
                      onChange={(event) => setEmailBaru(event.target.value)}
                      placeholder="contoh@email.com"
                      className="form-control form-control-solid"
                    />
                  </div>

                  {/* NOMOR TELEPON */}
                  <div>
                    <label className="tl-form-label">
                      Nomor Telepon <span className="text-red-500">*</span>
                    </label>

                    <input
                      type="tel"
                      required
                      value={teleponBaru}
                      onChange={(event) => setTeleponBaru(event.target.value)}
                      placeholder="08xxxxxxxxxx"
                      className="form-control form-control-solid"
                    />
                  </div>
                </div>

                {/* INFORMASI STATUS AWAL */}
                <div className="tl-note p-4">
                  <p className="text-sm font-semibold text-green-800">
                    Status awal anggota
                  </p>
                  <p className="mt-1 text-xs text-green-700">
                    Anggota baru akan masuk dengan status Belum ditempatkan.
                    Team Leader dapat mengatur lokasi dan jadwal setelah data
                    anggota disimpan.
                  </p>
                </div>
              </div>

              {/* FOOTER MODAL DAN TOMBOL AKSI */}
              <div className="modal-footer">
                <button
                  type="button"
                  onClick={tutupModalTambah}
                  className="btn btn-light"
                >
                  Batal
                </button>

                <button
                  type="submit"
                  className="btn btn-primary"
                >
                  <Plus size={16} />
                  Simpan Anggota
                </button>
              </div>
            </form>
          </div>
        </div>
        </div>
      )}

      {/* ================= MODAL ATUR PENEMPATAN ================= */}
      {modalTerbuka && instrukturDipilih && (
        <div className="modal fade show" role="dialog" aria-modal="true" aria-labelledby="modal-penempatan-title">

          {/* KOTAK MODAL */}
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">

            {/* HEADER MODAL */}
            <div className="modal-header flex items-center justify-content-between gap-3">
              <div>
                <h3 id="modal-penempatan-title" className="text-lg font-bold text-slate-900">
                  Atur Penempatan Instruktur
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  Tentukan lokasi dan jadwal pelatihan.
                </p>
              </div>

              <button
                onClick={tutupModal}
                className="btn btn-sm btn-icon"
                aria-label="Tutup modal"
              >
                <X size={20} />
              </button>
            </div>

            {/* FORM PENEMPATAN */}
            <form onSubmit={simpanPenempatan}>

              {/* IDENTITAS INSTRUKTUR */}
              <div className="border-b border-slate-100 bg-slate-50 p-5">
                <p className="text-xs font-medium text-slate-500">
                  Instruktur yang dipilih
                </p>

                <p className="mt-1 font-bold text-slate-900">
                  {instrukturDipilih.nama}
                </p>

                <p className="mt-1 text-sm text-slate-500">
                  NIK: {instrukturDipilih.nik}
                </p>

                <p className="mt-1 text-sm text-slate-500">
                  {instrukturDipilih.keahlian}
                </p>
              </div>

              {/* ISIAN LOKASI DAN JADWAL */}
              <div className="modal-body d-grid gap-4">

                {/* ISIAN LOKASI */}
                <div>
                  <label className="tl-form-label">
                    Lokasi BLC
                  </label>

                  <select
                    required
                    value={lokasi}
                    onChange={(event) => setLokasi(event.target.value)}
                    className="form-select form-select-solid"
                  >
                    <option value="">Pilih lokasi BLC</option>
                    {daftarLokasi.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>

                {/* ISIAN PROGRAM PELATIHAN */}
                <div>
                  <label className="tl-form-label">
                    Program Pelatihan
                  </label>

                  <select
                    required
                    value={program}
                    onChange={(event) => setProgram(event.target.value)}
                    className="form-select form-select-solid"
                  >
                    <option value="">Pilih program pelatihan</option>
                    {daftarProgram.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>

                {/* ISIAN TANGGAL DAN JAM */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                  {/* TANGGAL */}
                  <div>
                    <label className="tl-form-label">
                      Tanggal Pelatihan
                    </label>

                    <input
                      type="date"
                      required
                      value={tanggal}
                      onChange={(event) => setTanggal(event.target.value)}
                      className="form-control form-control-solid"
                    />
                  </div>

                  {/* JAM */}
                  <div>
                    <label className="tl-form-label">
                      Jam Pelatihan
                    </label>

                    <input
                      type="time"
                      required
                      value={jam}
                      onChange={(event) => setJam(event.target.value)}
                      className="form-control form-control-solid"
                    />
                  </div>
                </div>
              </div>

              {/* FOOTER MODAL DAN TOMBOL AKSI */}
              <div className="modal-footer">
                <button
                  type="button"
                  onClick={tutupModal}
                  className="btn btn-light"
                >
                  Batal
                </button>

                <button
                  type="submit"
                  className="btn btn-primary"
                >
                  <Save size={16} />
                  Simpan Penempatan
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
