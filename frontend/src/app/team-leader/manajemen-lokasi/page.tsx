
"use client";

import { useMemo, useState } from "react";
import {
  Search,
  Plus,
  MapPin,
  Users,
  Pencil,
  X,
  Save,
  Building2,
  UserCheck,
  MapPinned,
  Eye,
} from "lucide-react";

// ================= TIPE DATA LOKASI =================
type LokasiBLC = {
  id: number;
  nama: string;
  alamat: string;
  kecamatan: string;
  kapasitas: number;
  status: "Aktif" | "Tidak Aktif";
};

// ================= DATA DUMMY LOKASI =================
// Data ini hanya digunakan untuk tampilan frontend.
const dataAwal: LokasiBLC[] = [
  {
    id: 1,
    nama: "BLC Kecamatan A",
    alamat: "Jl. Contoh No. 10",
    kecamatan: "Kecamatan A",
    kapasitas: 20,
    status: "Aktif",
  },
  {
    id: 2,
    nama: "BLC Kecamatan B",
    alamat: "Jl. Contoh No. 25",
    kecamatan: "Kecamatan B",
    kapasitas: 25,
    status: "Aktif",
  },
  {
    id: 3,
    nama: "BLC Kecamatan C",
    alamat: "Jl. Contoh No. 30",
    kecamatan: "Kecamatan C",
    kapasitas: 15,
    status: "Aktif",
  },
  {
    id: 4,
    nama: "BLC Kecamatan D",
    alamat: "Jl. Contoh No. 45",
    kecamatan: "Kecamatan D",
    kapasitas: 20,
    status: "Tidak Aktif",
  },
];

// ================= DATA DUMMY INSTRUKTUR =================
// Digunakan untuk menampilkan instruktur di setiap lokasi.
const dataInstruktur = [
  {
    nama: "Andi Pratama",
    lokasi: "BLC Kecamatan A",
    program: "Microsoft Office",
  },
  {
    nama: "Sinta Maharani",
    lokasi: "BLC Kecamatan B",
    program: "Desain Grafis",
  },
  {
    nama: "Dewi Anggraini",
    lokasi: "BLC Kecamatan C",
    program: "Internet dan Digital",
  },
];

// ================= HALAMAN MASTER MANAJEMEN LOKASI =================
export default function ManajemenLokasiPage() {
  // ================= STATE DATA LOKASI =================
  const [lokasiBLC, setLokasiBLC] = useState<LokasiBLC[]>(dataAwal);

  // ================= STATE PENCARIAN =================
  const [kataKunci, setKataKunci] = useState("");

  // ================= STATE MODAL TAMBAH / EDIT =================
  const [modalTerbuka, setModalTerbuka] = useState(false);
  const [modeEdit, setModeEdit] = useState(false);
  const [lokasiDipilih, setLokasiDipilih] = useState<number | null>(null);

  // ================= STATE MODAL DETAIL =================
  const [detailTerbuka, setDetailTerbuka] = useState(false);
  const [detailLokasi, setDetailLokasi] = useState<LokasiBLC | null>(null);

  // ================= STATE FORM LOKASI =================
  const [nama, setNama] = useState("");
  const [alamat, setAlamat] = useState("");
  const [kecamatan, setKecamatan] = useState("");
  const [kapasitas, setKapasitas] = useState("20");
  const [status, setStatus] = useState<"Aktif" | "Tidak Aktif">("Aktif");

  // ================= STATISTIK LOKASI =================
  const totalLokasi = lokasiBLC.length;

  const lokasiAktif = lokasiBLC.filter(
    (item) => item.status === "Aktif"
  ).length;

  const lokasiTidakAktif = lokasiBLC.filter(
    (item) => item.status === "Tidak Aktif"
  ).length;

  // ================= PENCARIAN LOKASI =================
  const dataTampil = useMemo(() => {
    return lokasiBLC.filter((item) => {
      const pencarian = kataKunci.toLowerCase();

      return (
        item.nama.toLowerCase().includes(pencarian) ||
        item.alamat.toLowerCase().includes(pencarian) ||
        item.kecamatan.toLowerCase().includes(pencarian)
      );
    });
  }, [lokasiBLC, kataKunci]);

  // ================= MENGHITUNG INSTRUKTUR PER LOKASI =================
  const hitungInstruktur = (namaLokasi: string) => {
    return dataInstruktur.filter(
      (item) => item.lokasi === namaLokasi
    ).length;
  };

  // ================= MEMBUKA MODAL TAMBAH LOKASI =================
  const bukaModalTambah = () => {
    setModeEdit(false);
    setLokasiDipilih(null);
    setNama("");
    setAlamat("");
    setKecamatan("");
    setKapasitas("20");
    setStatus("Aktif");
    setModalTerbuka(true);
  };

  // ================= MEMBUKA MODAL EDIT LOKASI =================
  const bukaModalEdit = (item: LokasiBLC) => {
    setModeEdit(true);
    setLokasiDipilih(item.id);
    setNama(item.nama);
    setAlamat(item.alamat);
    setKecamatan(item.kecamatan);
    setKapasitas(String(item.kapasitas));
    setStatus(item.status);
    setModalTerbuka(true);
  };

  // ================= MENUTUP MODAL FORM =================
  const tutupModal = () => {
    setModalTerbuka(false);
    setLokasiDipilih(null);
  };

  // ================= MENYIMPAN DATA LOKASI =================
  // Semua perubahan hanya tersimpan sementara di state frontend.
  const simpanLokasi = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!nama.trim() || !alamat.trim() || !kecamatan.trim()) {
      return;
    }

    const dataBaru: LokasiBLC = {
      id: modeEdit && lokasiDipilih !== null
        ? lokasiDipilih
        : Math.max(0, ...lokasiBLC.map((item) => item.id)) + 1,
      nama: nama.trim(),
      alamat: alamat.trim(),
      kecamatan: kecamatan.trim(),
      kapasitas: Number(kapasitas),
      status,
    };

    if (modeEdit && lokasiDipilih !== null) {
      setLokasiBLC((dataLama) =>
        dataLama.map((item) =>
          item.id === lokasiDipilih ? dataBaru : item
        )
      );
    } else {
      setLokasiBLC((dataLama) => [...dataLama, dataBaru]);
    }

    tutupModal();
  };

  // ================= MEMBUKA DETAIL LOKASI =================
  const bukaDetail = (item: LokasiBLC) => {
    setDetailLokasi(item);
    setDetailTerbuka(true);
  };

  // ================= DATA INSTRUKTUR PADA DETAIL =================
  const instrukturDetail = dataInstruktur.filter(
    (item) => item.lokasi === detailLokasi?.nama
  );

  return (
    <div className="tl-page">

      <section className="card tl-page-header">
        <div className="card-body d-flex align-items-center justify-content-between gap-4">
          <div>
            <p className="text-white-50 fs-8 fw-semibold text-uppercase tracking-wider mb-2">
              Team Leader / Manajemen Lokasi
            </p>
            <h1 className="fs-2 fw-bolder mb-2">Master Manajemen Lokasi BLC</h1>
            <p className="text-white-50 fs-7 lh-lg mb-0">
              Kelola informasi lokasi BLC dan pantau penempatan instruktur di setiap lokasi pelatihan.
            </p>
          </div>
          <span className="tl-header-icon"><MapPin size={29} /></span>
        </div>
      </section>

      {/* ================= KARTU STATISTIK ================= */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">

        {/* TOTAL LOKASI */}
        <div className="card tl-stat-card h-100">
          <div className="card-body flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Total Lokasi BLC</p>
              <h2 className="mt-2 text-3xl font-extrabold text-slate-900">
                {totalLokasi}
              </h2>
            </div>

            <div className="tl-stat-icon tl-icon-green">
              <Building2 size={23} />
            </div>
          </div>
        </div>

        {/* LOKASI AKTIF */}
        <div className="card tl-stat-card h-100">
          <div className="card-body flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Lokasi Aktif</p>
              <h2 className="mt-2 text-3xl font-extrabold text-emerald-700">
                {lokasiAktif}
              </h2>
            </div>

            <div className="tl-stat-icon tl-icon-green">
              <MapPinned size={23} />
            </div>
          </div>
        </div>

        {/* LOKASI TIDAK AKTIF */}
        <div className="card tl-stat-card h-100">
          <div className="card-body flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Lokasi Tidak Aktif</p>
              <h2 className="mt-2 text-3xl font-extrabold text-orange-600">
                {lokasiTidakAktif}
              </h2>
            </div>

            <div className="tl-stat-icon tl-icon-orange">
              <MapPin size={23} />
            </div>
          </div>
        </div>
      </section>

      {/* ================= TABEL MASTER LOKASI ================= */}
      <section className="card tl-table-card">

        {/* JUDUL TABEL DAN TOMBOL TAMBAH */}
        <div className="card-header flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <h3 className="font-bold text-slate-900">
              Daftar Lokasi BLC
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              Informasi lokasi yang tersedia untuk kegiatan pelatihan.
            </p>
          </div>

          {/* TOMBOL TAMBAH LOKASI */}
          <button
            onClick={bukaModalTambah}
            className="btn btn-primary"
          >
            <Plus size={18} />
            Tambah Lokasi
          </button>
        </div>

        {/* ================= PENCARIAN LOKASI ================= */}
        <div className="card-body border-bottom">
          <div className="position-relative w-100 md:w-400px">
            <Search
              size={18}
              className="position-absolute top-50 start-0 translate-middle-y ms-4 text-muted"
            />

            <input
              type="text"
              value={kataKunci}
              onChange={(event) => setKataKunci(event.target.value)}
              placeholder="Cari nama atau kecamatan..."
              className="form-control form-control-solid ps-10"
            />
          </div>
        </div>

        {/* ================= ISI TABEL LOKASI ================= */}
        <div className="table-responsive">
          <table className="table table-row-bordered table-row-dashed align-middle" style={{ minWidth: 850 }}>
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-5 py-4">No.</th>
                <th className="px-5 py-4">Nama Lokasi</th>
                <th className="px-5 py-4">Alamat</th>
                <th className="px-5 py-4">Kapasitas</th>
                <th className="px-5 py-4">Instruktur</th>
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

                    {/* NAMA LOKASI */}
                    <td className="px-5 py-4">
                      <p className="font-semibold text-slate-800">
                        {item.nama}
                      </p>

                      <p className="mt-1 text-xs text-slate-400">
                        {item.kecamatan}
                      </p>
                    </td>

                    {/* ALAMAT LOKASI */}
                    <td className="px-5 py-4 text-slate-600">
                      {item.alamat}
                    </td>

                    {/* KAPASITAS */}
                    <td className="px-5 py-4 text-slate-600">
                      {item.kapasitas} orang
                    </td>

                    {/* JUMLAH INSTRUKTUR */}
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2 text-slate-600">
                        <Users size={16} className="text-green-700" />
                        {hitungInstruktur(item.nama)} instruktur
                      </div>
                    </td>

                    {/* STATUS LOKASI */}
                    <td className="px-5 py-4">
                      {item.status === "Aktif" ? (
                        <span className="badge badge-light-success">
                          Aktif
                        </span>
                      ) : (
                        <span className="badge badge-light-warning">
                          Tidak Aktif
                        </span>
                      )}
                    </td>

                    {/* TOMBOL AKSI */}
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-center gap-2">

                        {/* TOMBOL DETAIL */}
                        <button
                          onClick={() => bukaDetail(item)}
                          title="Lihat detail"
                          className="btn btn-sm btn-light"
                        >
                          <Eye size={16} />
                        </button>

                        {/* TOMBOL EDIT */}
                        <button
                          onClick={() => bukaModalEdit(item)}
                          title="Edit lokasi"
                          className="btn btn-sm btn-primary"
                        >
                          <Pencil size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center text-slate-400">
                    Lokasi BLC tidak ditemukan.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* ================= FOOTER TABEL ================= */}
        <div className="card-body border-top py-3">
          <p className="text-xs text-slate-400">
            Menampilkan {dataTampil.length} dari {totalLokasi} lokasi BLC
          </p>
        </div>
      </section>

      {/* ================= MODAL TAMBAH / EDIT LOKASI ================= */}
      {modalTerbuka && (
        <div className="modal fade show" role="dialog" aria-modal="true" aria-label="Lokasi BLC">

          {/* KOTAK MODAL */}
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="modal-content">

            {/* HEADER MODAL */}
            <div className="modal-header flex items-center justify-content-between gap-3">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  {modeEdit ? "Edit Lokasi BLC" : "Tambah Lokasi BLC"}
                </h3>

                <p className="mt-1 text-sm text-slate-500">
                  Lengkapi informasi lokasi pelatihan.
                </p>
              </div>

              <button
                onClick={tutupModal}
                aria-label="Tutup modal"
                className="btn btn-sm btn-icon"
              >
                <X size={20} />
              </button>
            </div>

            {/* FORM DATA LOKASI */}
            <form onSubmit={simpanLokasi}>

              <div className="modal-body d-grid gap-4">

                {/* INPUT NAMA LOKASI */}
                <div>
                  <label className="tl-form-label">
                    Nama Lokasi BLC
                  </label>

                  <input
                    type="text"
                    required
                    value={nama}
                    onChange={(event) => setNama(event.target.value)}
                    placeholder="Contoh: BLC Kecamatan E"
                    className="form-control form-control-solid"
                  />
                </div>

                {/* INPUT KECAMATAN */}
                <div>
                  <label className="tl-form-label">
                    Kecamatan
                  </label>

                  <input
                    type="text"
                    required
                    value={kecamatan}
                    onChange={(event) => setKecamatan(event.target.value)}
                    placeholder="Masukkan nama kecamatan"
                    className="form-control form-control-solid"
                  />
                </div>

                {/* INPUT ALAMAT */}
                <div>
                  <label className="tl-form-label">
                    Alamat Lengkap
                  </label>

                  <textarea
                    required
                    rows={3}
                    value={alamat}
                    onChange={(event) => setAlamat(event.target.value)}
                    placeholder="Masukkan alamat lengkap lokasi BLC"
                    className="form-control form-control-solid"
                  />
                </div>

                {/* INPUT KAPASITAS */}
                <div>
                  <label className="tl-form-label">
                    Kapasitas Peserta
                  </label>

                  <input
                    type="number"
                    required
                    min="1"
                    value={kapasitas}
                    onChange={(event) => setKapasitas(event.target.value)}
                    className="form-control form-control-solid"
                  />
                </div>

                {/* PILIH STATUS */}
                <div>
                  <label className="tl-form-label">
                    Status Lokasi
                  </label>

                  <select
                    value={status}
                    onChange={(event) =>
                      setStatus(event.target.value as "Aktif" | "Tidak Aktif")
                    }
                    className="form-select form-select-solid"
                  >
                    <option value="Aktif">Aktif</option>
                    <option value="Tidak Aktif">Tidak Aktif</option>
                  </select>
                </div>

              </div>

              {/* FOOTER MODAL DAN TOMBOL */}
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
                  {modeEdit ? "Simpan Perubahan" : "Simpan Lokasi"}
                </button>
              </div>

            </form>
          </div>
        </div>
        </div>
      )}

      {/* ================= MODAL DETAIL LOKASI ================= */}
      {detailTerbuka && detailLokasi && (
        <div className="modal fade show" role="dialog" aria-modal="true" aria-label="Lokasi BLC">

          {/* KOTAK DETAIL */}
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">

            {/* HEADER DETAIL */}
            <div className="modal-header flex items-center justify-content-between gap-3">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Detail Lokasi BLC
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Informasi lokasi dan instruktur yang bertugas.
                </p>
              </div>

              <button
                onClick={() => setDetailTerbuka(false)}
                aria-label="Tutup detail"
                className="btn btn-sm btn-icon"
              >
                <X size={20} />
              </button>
            </div>

            {/* INFORMASI LOKASI */}
            <div className="modal-body d-grid gap-4">
              <div>
                <p className="text-xs text-slate-400">Nama Lokasi</p>
                <p className="mt-1 font-bold text-slate-900">
                  {detailLokasi.nama}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-400">Alamat</p>
                <p className="mt-1 text-sm text-slate-700">
                  {detailLokasi.alamat}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-slate-400">Kecamatan</p>
                  <p className="mt-1 text-sm font-semibold text-slate-700">
                    {detailLokasi.kecamatan}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-slate-400">Kapasitas</p>
                  <p className="mt-1 text-sm font-semibold text-slate-700">
                    {detailLokasi.kapasitas} orang
                  </p>
                </div>
              </div>

              {/* DAFTAR INSTRUKTUR DI LOKASI */}
              <div className="border-t border-slate-100 pt-4">
                <h4 className="mb-3 flex items-center gap-2 font-bold text-slate-800">
                  <UserCheck size={18} className="text-green-700" />
                  Instruktur yang Bertugas
                </h4>

                {instrukturDetail.length > 0 ? (
                  <div className="space-y-3">
                    {instrukturDetail.map((item) => (
                      <div
                        key={item.nama}
                        className="rounded-xl bg-slate-50 p-3"
                      >
                        <p className="text-sm font-semibold text-slate-800">
                          {item.nama}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          Program: {item.program}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-400">
                    Belum ada instruktur yang ditempatkan di lokasi ini.
                  </p>
                )}
              </div>
            </div>

            {/* FOOTER DETAIL */}
            <div className="modal-footer">
              <button
                onClick={() => setDetailTerbuka(false)}
                className="btn btn-primary"
              >
                Tutup
              </button>
            </div>

          </div>
        </div>
        </div>
      )}

    </div>
  );
}
