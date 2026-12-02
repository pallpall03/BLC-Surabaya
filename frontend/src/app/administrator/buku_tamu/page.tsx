"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import * as XLSX from "xlsx";
import {
  Search,
  Eye,
  Pencil,
  Trash2,
  X,
  Users,
  CalendarDays,
  MapPin,
  Clock3,
  ChevronLeft,
  ChevronRight,
  Filter,
  FileSpreadsheet,
  Plus,
  RefreshCw,
  AlertTriangle,
  CheckCircle2,
  XCircle,
} from "lucide-react";
import {
  ambilBukuTamuAdmin,
  ambilOpsiBukuTamu,
  hapusBukuTamuAdmin,
  kirimBukuTamu,
  toggleAktifBukuTamu,
  ubahBukuTamuAdmin,
  type BukuTamuAdmin,
  type FormTamu,
} from "./data";
import type { PengunjungOpsi } from "@/lib/api";

const formatTanggal = (tanggal?: string | null) => {
  if (!tanggal) return "-";
  const parsed = new Date(`${tanggal.slice(0, 10)}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return tanggal;
  return parsed.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
};

const formatJenisKelamin = (jk?: string | null) => {
  if (jk === "L") return "Laki-laki";
  if (jk === "P") return "Perempuan";
  return jk || "-";
};

const FORM_KOSONG: FormTamu = {
  nama: "",
  nik: "",
  instansi: "",
  email: "",
  telepon: "",
  pesan: "",
  lokasi_blc_id: undefined,
  sesi_id: undefined,
  jenis_kelamin: "",
  tanggal_lahir: "",
  alamat: "",
  kecamatan: "",
  kelurahan: "",
  kategori: "",
  tanggal_kunjungan: "",
  is_aktif: true,
};

export default function BukuTamuPage() {
  const [data, setData] = useState<BukuTamuAdmin[]>([]);
  const [opsi, setOpsi] = useState<PengunjungOpsi>({
    blc: [],
    sesi: [],
    kategori: [],
  });
  const [memuat, setMemuat] = useState(true);
  const [dariCache, setDariCache] = useState(false);
  const [galat, setGalat] = useState("");
  const [notifikasi, setNotifikasi] = useState("");

  const [kataKunci, setKataKunci] = useState("");
  const [filterTanggal, setFilterTanggal] = useState("");
  const [filterLokasi, setFilterLokasi] = useState("Semua Lokasi");
  const [filterSesi, setFilterSesi] = useState("Semua Sesi");
  const [filterStatus, setFilterStatus] = useState("Semua Status");
  const [halaman, setHalaman] = useState(1);

  const [dataDipilih, setDataDipilih] = useState<BukuTamuAdmin | null>(null);
  const [konfirmasiHapus, setKonfirmasiHapus] = useState<number | null>(null);
  const [sedangHapus, setSedangHapus] = useState(false);
  const [toggleId, setToggleId] = useState<number | null>(null);

  const [modalFormBuka, setModalFormBuka] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [form, setForm] = useState<FormTamu>(FORM_KOSONG);
  const [galatForm, setGalatForm] = useState("");
  const [simpanForm, setSimpanForm] = useState(false);

  const jumlahPerHalaman = 10;

  const muatData = useCallback(async () => {
    setMemuat(true);
    setGalat("");
    try {
      const [hasilAdmin, hasilOpsi] = await Promise.all([
        ambilBukuTamuAdmin(),
        ambilOpsiBukuTamu().catch(() => ({ blc: [], sesi: [], kategori: [] })),
      ]);
      setData(hasilAdmin.data);
      setDariCache(hasilAdmin.dariCache);
      setOpsi(hasilOpsi);
    } catch (err) {
      setGalat(
        err instanceof Error
          ? err.message
          : "Gagal memuat data buku tamu dari server."
      );
    } finally {
      setMemuat(false);
    }
  }, []);

  useEffect(() => {
    void muatData();
  }, [muatData]);

  const tampilkanNotifikasi = (pesan: string) => {
    setNotifikasi(pesan);
    setTimeout(() => setNotifikasi(""), 3500);
  };

  const labelSesi = useCallback(
    (sesiAngka: number | null, sesiId?: number | null) => {
      const ketemu = opsi.sesi.find(
        (s) => (sesiId && s.id === sesiId) || (sesiAngka && s.sesi === sesiAngka)
      );
      if (ketemu) return `Sesi ${ketemu.sesi} (${ketemu.jam})`;
      if (sesiAngka !== null && sesiAngka !== undefined) return `Sesi ${sesiAngka}`;
      return "-";
    },
    [opsi.sesi]
  );

  const daftarLokasi = useMemo(
    () =>
      [
        ...new Set(
          data
            .map((item) => item.blc)
            .filter((v): v is string => Boolean(v && v.trim()))
        ),
      ].sort(),
    [data]
  );

  const daftarSesi = useMemo(
    () =>
      [
        ...new Set(
          data
            .map((item) => item.sesi)
            .filter((v): v is number => v !== null && v !== undefined)
        ),
      ].sort((a, b) => a - b),
    [data]
  );

  const hasil = useMemo(() => {
    const keyword = kataKunci.toLowerCase().trim();

    return data.filter((item) => {
      const cocokKataKunci =
        !keyword ||
        item.nama.toLowerCase().includes(keyword) ||
        (item.nik ?? "").includes(keyword) ||
        (item.telepon ?? "").includes(keyword) ||
        (item.email ?? "").toLowerCase().includes(keyword) ||
        (item.kecamatan ?? "").toLowerCase().includes(keyword) ||
        (item.kelurahan ?? "").toLowerCase().includes(keyword) ||
        item.pesan.toLowerCase().includes(keyword);

      const cocokTanggal = !filterTanggal || item.tanggal === filterTanggal;
      const cocokLokasi =
        filterLokasi === "Semua Lokasi" || item.blc === filterLokasi;
      const cocokSesi =
        filterSesi === "Semua Sesi" || String(item.sesi ?? "") === filterSesi;
      const cocokStatus =
        filterStatus === "Semua Status" ||
        (filterStatus === "Aktif" && item.is_aktif) ||
        (filterStatus === "Nonaktif" && !item.is_aktif);

      return (
        cocokKataKunci &&
        cocokTanggal &&
        cocokLokasi &&
        cocokSesi &&
        cocokStatus
      );
    });
  }, [data, kataKunci, filterTanggal, filterLokasi, filterSesi, filterStatus]);

  const totalHalaman = Math.max(1, Math.ceil(hasil.length / jumlahPerHalaman));
  const dataHalaman = hasil.slice(
    (halaman - 1) * jumlahPerHalaman,
    halaman * jumlahPerHalaman
  );

  const tanggalHariIni = new Date().toLocaleDateString("en-CA");
  const jumlahHariIni = data.filter(
    (item) => item.tanggal === tanggalHariIni
  ).length;
  const jumlahLokasi = new Set(
    data.map((item) => item.blc).filter((v): v is string => Boolean(v))
  ).size;

  function bukaModalTambah() {
    setEditId(null);
    setForm({
      ...FORM_KOSONG,
      tanggal_kunjungan: tanggalHariIni,
      lokasi_blc_id: opsi.blc[0]?.id,
      sesi_id: opsi.sesi[0]?.id,
      is_aktif: true,
    });
    setGalatForm("");
    setModalFormBuka(true);
  }

  function bukaModalEdit(item: BukuTamuAdmin) {
    setEditId(item.id);
    setForm({
      nama: item.nama ?? "",
      nik: item.nik ?? "",
      instansi: item.instansi ?? "",
      email: item.email ?? "",
      telepon: item.telepon ?? "",
      pesan: item.pesan ?? "",
      lokasi_blc_id: item.lokasi_blc_id ?? undefined,
      sesi_id: item.sesi_id ?? undefined,
      jenis_kelamin:
        item.jenis_kelamin === "L" || item.jenis_kelamin === "P"
          ? item.jenis_kelamin
          : "",
      tanggal_lahir: item.tanggal_lahir ?? "",
      alamat: item.alamat ?? "",
      kecamatan: item.kecamatan ?? "",
      kelurahan: item.kelurahan ?? "",
      kategori: item.kategori ?? "",
      tanggal_kunjungan: item.tanggal ?? tanggalHariIni,
      is_aktif: item.is_aktif,
    });
    setGalatForm("");
    setModalFormBuka(true);
  }

  async function handleSimpanForm(e: FormEvent) {
    e.preventDefault();
    setGalatForm("");

    if (!form.nama.trim()) {
      setGalatForm("Nama lengkap wajib diisi.");
      return;
    }
    if (!/^\d{16}$/.test(form.nik.trim())) {
      setGalatForm("NIK wajib diisi 16 digit angka.");
      return;
    }
    if (!form.kecamatan.trim()) {
      setGalatForm("Kecamatan wajib diisi.");
      return;
    }
    if (!form.kelurahan.trim()) {
      setGalatForm("Kelurahan wajib diisi.");
      return;
    }
    if (!form.lokasi_blc_id) {
      setGalatForm("Lokasi BLC wajib dipilih.");
      return;
    }
    if (!form.sesi_id) {
      setGalatForm("Sesi kunjungan wajib dipilih.");
      return;
    }
    if (!form.pesan.trim()) {
      setGalatForm("Keperluan / pesan wajib diisi.");
      return;
    }
    if (form.email.trim() && !/^\S+@\S+\.\S+$/.test(form.email.trim())) {
      setGalatForm("Format email tidak valid.");
      return;
    }

    setSimpanForm(true);
    try {
      const payload: FormTamu = {
        ...form,
        nama: form.nama.trim(),
        nik: form.nik.trim(),
        instansi: form.instansi.trim(),
        email: form.email.trim(),
        telepon: form.telepon.trim(),
        pesan: form.pesan.trim(),
        alamat: form.alamat?.trim() ?? "",
        kecamatan: form.kecamatan.trim(),
        kelurahan: form.kelurahan.trim(),
      };

      if (editId !== null) {
        await ubahBukuTamuAdmin(editId, payload);
        tampilkanNotifikasi("Data pengunjung berhasil diperbarui.");
      } else {
        await kirimBukuTamu(payload);
        tampilkanNotifikasi("Data pengunjung berhasil ditambahkan.");
      }
      setModalFormBuka(false);
      await muatData();
    } catch (err) {
      setGalatForm(
        err instanceof Error ? err.message : "Gagal menyimpan data pengunjung."
      );
    } finally {
      setSimpanForm(false);
    }
  }

  async function handleToggleAktif(item: BukuTamuAdmin) {
    setToggleId(item.id);
    setGalat("");
    try {
      const updated = await toggleAktifBukuTamu(item.id, !item.is_aktif);
      setData((prev) =>
        prev.map((row) => (row.id === item.id ? updated : row))
      );
      if (dataDipilih?.id === item.id) {
        setDataDipilih(updated);
      }
      tampilkanNotifikasi(
        `Status ${item.nama} diubah menjadi ${updated.is_aktif ? "Aktif" : "Nonaktif"}.`
      );
    } catch (err) {
      setGalat(
        err instanceof Error ? err.message : "Gagal mengubah status aktif."
      );
    } finally {
      setToggleId(null);
    }
  }

  async function hapusPengunjung(id: number) {
    setSedangHapus(true);
    setGalat("");
    try {
      await hapusBukuTamuAdmin(id);
      setData((sebelumnya) => sebelumnya.filter((item) => item.id !== id));
      setKonfirmasiHapus(null);
      if (dataHalaman.length === 1 && halaman > 1) {
        setHalaman((sebelumnya) => sebelumnya - 1);
      }
      tampilkanNotifikasi("Data pengunjung berhasil dihapus.");
    } catch (err) {
      setGalat(
        err instanceof Error ? err.message : "Gagal menghapus data pengunjung."
      );
    } finally {
      setSedangHapus(false);
    }
  }

  function exportExcel() {
    const dataExcel = hasil.map((item, index) => ({
      No: index + 1,
      Tanggal: formatTanggal(item.tanggal),
      Nama: item.nama,
      NIK: item.nik || "-",
      "Tanggal Lahir": formatTanggal(item.tanggal_lahir),
      "Jenis Kelamin": formatJenisKelamin(item.jenis_kelamin),
      Alamat: item.alamat || "-",
      Kecamatan: item.kecamatan || "-",
      Kelurahan: item.kelurahan || "-",
      Telepon: item.telepon || "-",
      Email: item.email || "-",
      "Asal Instansi/Pekerjaan": item.instansi || "-",
      Kategori: item.kategori || "-",
      "Lokasi BLC": item.blc || "-",
      Sesi: labelSesi(item.sesi, item.sesi_id),
      Keperluan: item.pesan,
      Status: item.is_aktif ? "Aktif" : "Nonaktif",
    }));

    const worksheet = XLSX.utils.json_to_sheet(dataExcel);
    worksheet["!cols"] = [
      { wch: 6 },
      { wch: 18 },
      { wch: 24 },
      { wch: 20 },
      { wch: 18 },
      { wch: 16 },
      { wch: 30 },
      { wch: 18 },
      { wch: 18 },
      { wch: 18 },
      { wch: 28 },
      { wch: 26 },
      { wch: 18 },
      { wch: 25 },
      { wch: 18 },
      { wch: 35 },
      { wch: 12 },
    ];

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Data Buku Tamu");
    XLSX.writeFile(workbook, "Data-Buku-Tamu.xlsx");
  }

  function resetFilter() {
    setKataKunci("");
    setFilterTanggal("");
    setFilterLokasi("Semua Lokasi");
    setFilterSesi("Semua Sesi");
    setFilterStatus("Semua Status");
    setHalaman(1);
  }

  return (
    <div className="min-h-screen space-y-6 bg-gray-50 p-4 md:p-6">
      {/* Header halaman */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Buku Tamu</h1>
          <p className="mt-1 text-sm text-gray-500">
            Kelola dan pantau data pengunjung BLC Surabaya.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void muatData()}
            disabled={memuat}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 text-sm font-semibold text-gray-700 shadow-sm transition hover:bg-gray-50 disabled:opacity-60"
          >
            <RefreshCw size={16} className={memuat ? "animate-spin" : ""} />
            Muat Ulang
          </button>

          <button
            type="button"
            onClick={bukaModalTambah}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
          >
            <Plus size={18} />
            Tambah Pengunjung
          </button>

          <button
            type="button"
            onClick={exportExcel}
            disabled={hasil.length === 0}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-green-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-green-700 disabled:opacity-50"
          >
            <FileSpreadsheet size={18} />
            Export Excel
          </button>
        </div>
      </div>

      {/* Peringatan cache / galat / notifikasi */}
      {dariCache && (
        <div className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          <AlertTriangle size={18} className="shrink-0" />
          <span>
            Gagal terhubung ke server. Menampilkan data cadangan dari cache
            lokal browser.
          </span>
        </div>
      )}

      {galat && (
        <div className="flex items-center justify-between gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          <span>{galat}</span>
          <button
            type="button"
            onClick={() => setGalat("")}
            className="text-red-500 hover:text-red-700"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {notifikasi && (
        <div className="flex items-center gap-2 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">
          <CheckCircle2 size={18} className="shrink-0" />
          <span>{notifikasi}</span>
        </div>
      )}

      {/* Kartu ringkasan */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">
                Total Pengunjung
              </p>
              <p className="mt-2 text-3xl font-bold text-gray-900">
                {data.length}
              </p>
            </div>
            <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
              <Users size={24} />
            </div>
          </div>
          <p className="mt-3 text-xs text-gray-400">Seluruh data buku tamu</p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">
                Pengunjung Hari Ini
              </p>
              <p className="mt-2 text-3xl font-bold text-gray-900">
                {jumlahHariIni}
              </p>
            </div>
            <div className="rounded-xl bg-green-50 p-3 text-green-600">
              <CalendarDays size={24} />
            </div>
          </div>
          <p className="mt-3 text-xs text-gray-400">
            Berdasarkan tanggal kunjungan hari ini
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm sm:col-span-2 xl:col-span-1">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Lokasi BLC</p>
              <p className="mt-2 text-3xl font-bold text-gray-900">
                {jumlahLokasi}
              </p>
            </div>
            <div className="rounded-xl bg-purple-50 p-3 text-purple-600">
              <MapPin size={24} />
            </div>
          </div>
          <p className="mt-3 text-xs text-gray-400">
            Lokasi yang memiliki data pengunjung
          </p>
        </div>
      </div>

      {/* Tabel dan filter */}
      <section className="card overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
        <div className="border-b border-gray-200 p-5">
          <div className="flex flex-col gap-1">
            <h2 className="text-lg font-semibold text-gray-900">
              Data Pengunjung
            </h2>
            <p className="text-sm text-gray-500">
              Lihat, cari, filter, tambah, ubah, dan kelola data pengunjung.
            </p>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-5">
            <div className="relative">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                type="text"
                value={kataKunci}
                onChange={(e) => {
                  setKataKunci(e.target.value);
                  setHalaman(1);
                }}
                placeholder="Cari nama, NIK, kecamatan..."
                className="w-full rounded-lg border border-gray-300 py-2.5 pl-10 pr-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div className="relative">
              <CalendarDays
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                type="date"
                value={filterTanggal}
                onChange={(e) => {
                  setFilterTanggal(e.target.value);
                  setHalaman(1);
                }}
                className="w-full rounded-lg border border-gray-300 py-2.5 pl-10 pr-3 text-sm text-gray-600 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <select
              value={filterLokasi}
              onChange={(e) => {
                setFilterLokasi(e.target.value);
                setHalaman(1);
              }}
              className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm text-gray-600 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            >
              <option value="Semua Lokasi">Semua Lokasi</option>
              {daftarLokasi.map((lokasi) => (
                <option key={lokasi} value={lokasi}>
                  {lokasi}
                </option>
              ))}
            </select>

            <select
              value={filterSesi}
              onChange={(e) => {
                setFilterSesi(e.target.value);
                setHalaman(1);
              }}
              className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm text-gray-600 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            >
              <option value="Semua Sesi">Semua Sesi</option>
              {daftarSesi.map((sesi) => (
                <option key={sesi} value={String(sesi)}>
                  {labelSesi(sesi)}
                </option>
              ))}
            </select>

            <select
              value={filterStatus}
              onChange={(e) => {
                setFilterStatus(e.target.value);
                setHalaman(1);
              }}
              className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm text-gray-600 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            >
              <option value="Semua Status">Semua Status</option>
              <option value="Aktif">Aktif (Tampil Publik)</option>
              <option value="Nonaktif">Nonaktif (Disembunyikan)</option>
            </select>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <p className="inline-flex items-center gap-1.5 text-xs text-gray-500">
              <Filter size={14} />
              Ditemukan {hasil.length} data pengunjung
            </p>
            <button
              type="button"
              onClick={resetFilter}
              className="text-xs font-medium text-blue-600 hover:text-blue-800"
            >
              Reset filter
            </button>
          </div>
        </div>

        {/* Tabel */}
        <div className="overflow-x-auto">
          <table className="table table-row-dashed align-middle w-full min-w-[1000px] border-collapse text-left text-sm">
            <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
              <tr>
                <th className="px-5 py-4 font-semibold">No.</th>
                <th className="px-5 py-4 font-semibold">Tanggal</th>
                <th className="px-5 py-4 font-semibold">Nama Pengunjung</th>
                <th className="px-5 py-4 font-semibold">Lokasi BLC</th>
                <th className="px-5 py-4 font-semibold">Sesi</th>
                <th className="px-5 py-4 font-semibold">Keperluan</th>
                <th className="px-5 py-4 text-center font-semibold">Status</th>
                <th className="px-5 py-4 text-center font-semibold">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {memuat ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-5 py-12 text-center text-sm text-gray-500"
                  >
                    Memuat data pengunjung...
                  </td>
                </tr>
              ) : dataHalaman.length > 0 ? (
                dataHalaman.map((item, index) => (
                  <tr key={item.id} className="transition hover:bg-gray-50">
                    <td className="px-5 py-4 text-gray-500">
                      {(halaman - 1) * jumlahPerHalaman + index + 1}
                    </td>
                    <td className="whitespace-nowrap px-5 py-4 text-gray-600">
                      {formatTanggal(item.tanggal)}
                    </td>
                    <td className="px-5 py-4">
                      <p className="font-semibold text-gray-900">
                        {item.nama}
                      </p>
                      <p className="mt-0.5 text-xs text-gray-500">
                        NIK: {item.nik || "-"}
                      </p>
                      {item.email && (
                        <p className="mt-0.5 text-xs text-gray-400">
                          {item.email}
                        </p>
                      )}
                    </td>
                    <td className="px-5 py-4 text-gray-600">
                      {item.blc || "-"}
                    </td>
                    <td className="px-5 py-4">
                      <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-1 text-xs font-medium text-blue-700">
                        <Clock3 size={13} />
                        {labelSesi(item.sesi, item.sesi_id)}
                      </span>
                    </td>
                    <td className="max-w-[220px] px-5 py-4 text-gray-600">
                      <span className="line-clamp-2">{item.pesan}</span>
                    </td>
                    <td className="px-5 py-4 text-center">
                      <button
                        type="button"
                        disabled={toggleId === item.id}
                        onClick={() => void handleToggleAktif(item)}
                        title="Klik untuk ubah status tampil di publik"
                        className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold transition disabled:opacity-50 ${
                          item.is_aktif
                            ? "bg-green-50 text-green-700 hover:bg-green-100"
                            : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                        }`}
                      >
                        {item.is_aktif ? (
                          <CheckCircle2 size={13} />
                        ) : (
                          <XCircle size={13} />
                        )}
                        {item.is_aktif ? "Aktif" : "Nonaktif"}
                      </button>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setDataDipilih(item)}
                          title="Lihat detail"
                          className="rounded-lg border border-blue-200 p-2 text-blue-600 transition hover:bg-blue-50"
                        >
                          <Eye size={16} />
                        </button>
                        <button
                          type="button"
                          onClick={() => bukaModalEdit(item)}
                          title="Edit data"
                          className="rounded-lg border border-amber-200 p-2 text-amber-600 transition hover:bg-amber-50"
                        >
                          <Pencil size={16} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setKonfirmasiHapus(item.id)}
                          title="Hapus data"
                          className="rounded-lg border border-red-200 p-2 text-red-600 transition hover:bg-red-50"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={8}
                    className="px-5 py-12 text-center text-sm text-gray-500"
                  >
                    Tidak ada data pengunjung yang sesuai dengan filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex flex-col gap-3 border-t border-gray-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-gray-500">
            Menampilkan{" "}
            <span className="font-semibold text-gray-700">
              {hasil.length === 0 ? 0 : (halaman - 1) * jumlahPerHalaman + 1}
              {" - "}
              {Math.min(halaman * jumlahPerHalaman, hasil.length)}
            </span>{" "}
            dari{" "}
            <span className="font-semibold text-gray-700">{hasil.length}</span>{" "}
            data
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={halaman <= 1}
              onClick={() => setHalaman((p) => Math.max(1, p - 1))}
              className="rounded-lg border border-gray-300 p-2 text-gray-600 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Halaman sebelumnya"
            >
              <ChevronLeft size={17} />
            </button>
            <span className="min-w-20 text-center text-sm text-gray-600">
              Halaman {halaman} / {totalHalaman}
            </span>
            <button
              type="button"
              disabled={halaman >= totalHalaman}
              onClick={() => setHalaman((p) => Math.min(totalHalaman, p + 1))}
              className="rounded-lg border border-gray-300 p-2 text-gray-600 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Halaman berikutnya"
            >
              <ChevronRight size={17} />
            </button>
          </div>
        </div>
      </section>

      {/* Modal detail pengunjung */}
      {dataDipilih && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setDataDipilih(null);
          }}
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-xl">
            <div className="sticky top-0 flex items-center justify-between border-b border-gray-200 bg-white px-6 py-4">
              <div>
                <h3 className="text-lg font-bold text-gray-900">
                  Detail Pengunjung
                </h3>
                <p className="mt-1 text-xs text-gray-500">
                  Informasi lengkap data buku tamu
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDataDipilih(null)}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
                aria-label="Tutup detail"
              >
                <X size={20} />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-x-8 gap-y-5 p-6 sm:grid-cols-2">
              {[
                ["Nama Lengkap", dataDipilih.nama],
                ["NIK", dataDipilih.nik],
                ["Tanggal Lahir", formatTanggal(dataDipilih.tanggal_lahir)],
                ["Jenis Kelamin", formatJenisKelamin(dataDipilih.jenis_kelamin)],
                ["Nomor Telepon", dataDipilih.telepon],
                ["Email", dataDipilih.email],
                ["Asal Instansi/Pekerjaan", dataDipilih.instansi],
                ["Kategori Pengunjung", dataDipilih.kategori],
                ["Tanggal Kunjungan", formatTanggal(dataDipilih.tanggal)],
                ["Lokasi BLC", dataDipilih.blc],
                [
                  "Sesi Kunjungan",
                  labelSesi(dataDipilih.sesi, dataDipilih.sesi_id),
                ],
                ["Status", dataDipilih.is_aktif ? "Aktif" : "Nonaktif"],
                ["Kecamatan", dataDipilih.kecamatan],
                ["Kelurahan", dataDipilih.kelurahan],
                ["Alamat", dataDipilih.alamat],
                ["Keperluan / Pesan", dataDipilih.pesan],
              ].map(([label, value]) => (
                <div key={label}>
                  <p className="text-xs font-medium uppercase tracking-wide text-gray-400">
                    {label}
                  </p>
                  <p className="mt-1 break-words text-sm font-medium text-gray-800">
                    {value || "-"}
                  </p>
                </div>
              ))}
            </div>

            <div className="flex justify-end gap-2 border-t border-gray-200 px-6 py-4">
              <button
                type="button"
                onClick={() => {
                  const target = dataDipilih;
                  setDataDipilih(null);
                  bukaModalEdit(target);
                }}
                className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-2 text-sm font-semibold text-amber-700 hover:bg-amber-100"
              >
                Edit Data
              </button>
              <button
                type="button"
                onClick={() => setDataDipilih(null)}
                className="rounded-lg bg-gray-100 px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-200"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal tambah / edit pengunjung */}
      {modalFormBuka && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setModalFormBuka(false);
          }}
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-xl">
            <div className="sticky top-0 flex items-center justify-between border-b border-gray-200 bg-white px-6 py-4">
              <div>
                <h3 className="text-lg font-bold text-gray-900">
                  {editId !== null
                    ? "Edit Data Pengunjung"
                    : "Tambah Data Pengunjung"}
                </h3>
                <p className="mt-1 text-xs text-gray-500">
                  Isi data kunjungan secara manual dari panel admin.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalFormBuka(false)}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
                aria-label="Tutup form"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSimpanForm} className="space-y-4 p-6">
              {galatForm && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700">
                  {galatForm}
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-gray-700">
                    Nama Lengkap <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={form.nama}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, nama: e.target.value }))
                    }
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-gray-700">
                    NIK (16 Digit) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    inputMode="numeric"
                    maxLength={16}
                    value={form.nik}
                    onChange={(e) => {
                      const digits = e.target.value
                        .replace(/\D/g, "")
                        .slice(0, 16);
                      setForm((prev) => ({ ...prev, nik: digits }));
                    }}
                    placeholder="16 digit angka"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-gray-700">
                    Tanggal Kunjungan
                  </label>
                  <input
                    type="date"
                    value={form.tanggal_kunjungan ?? ""}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        tanggal_kunjungan: e.target.value,
                      }))
                    }
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-gray-700">
                    Jenis Kelamin
                  </label>
                  <select
                    value={form.jenis_kelamin ?? ""}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        jenis_kelamin: e.target.value as "L" | "P" | "",
                      }))
                    }
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  >
                    <option value="">Pilih jenis kelamin</option>
                    <option value="L">Laki-laki</option>
                    <option value="P">Perempuan</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-gray-700">
                    Tanggal Lahir
                  </label>
                  <input
                    type="date"
                    value={form.tanggal_lahir ?? ""}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        tanggal_lahir: e.target.value,
                      }))
                    }
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-gray-700">
                    Telepon
                  </label>
                  <input
                    type="tel"
                    value={form.telepon}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, telepon: e.target.value }))
                    }
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-gray-700">
                    Email
                  </label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, email: e.target.value }))
                    }
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-gray-700">
                    Asal Instansi / Pekerjaan
                  </label>
                  <input
                    type="text"
                    value={form.instansi}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        instansi: e.target.value,
                      }))
                    }
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-gray-700">
                    Kategori Pengunjung
                  </label>
                  <select
                    value={form.kategori ?? ""}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        kategori: e.target.value,
                      }))
                    }
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  >
                    <option value="">Pilih kategori</option>
                    {opsi.kategori.map((k) => (
                      <option key={k} value={k}>
                        {k}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-gray-700">
                    Lokasi BLC <span className="text-red-500">*</span>
                  </label>
                  <select
                    required
                    value={form.lokasi_blc_id ?? ""}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        lokasi_blc_id: e.target.value
                          ? Number(e.target.value)
                          : undefined,
                      }))
                    }
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  >
                    <option value="">Pilih lokasi BLC</option>
                    {opsi.blc.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.nama}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-gray-700">
                    Sesi Kunjungan <span className="text-red-500">*</span>
                  </label>
                  <select
                    required
                    value={form.sesi_id ?? ""}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        sesi_id: e.target.value
                          ? Number(e.target.value)
                          : undefined,
                      }))
                    }
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  >
                    <option value="">Pilih sesi</option>
                    {opsi.sesi.map((s) => (
                      <option key={s.id} value={s.id}>
                        Sesi {s.sesi} ({s.jam})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-gray-700">
                    Kecamatan <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={form.kecamatan}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        kecamatan: e.target.value,
                      }))
                    }
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-gray-700">
                    Kelurahan <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={form.kelurahan}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        kelurahan: e.target.value,
                      }))
                    }
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-gray-700">
                  Alamat
                </label>
                <textarea
                  rows={2}
                  value={form.alamat ?? ""}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, alamat: e.target.value }))
                  }
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-gray-700">
                  Keperluan / Pesan <span className="text-red-500">*</span>
                </label>
                <textarea
                  rows={3}
                  required
                  value={form.pesan}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, pesan: e.target.value }))
                  }
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-gray-700">
                <input
                  type="checkbox"
                  checked={form.is_aktif ?? true}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, is_aktif: e.target.checked }))
                  }
                  className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <span>Aktif (tampilkan di daftar buku tamu publik)</span>
              </label>

              <div className="flex justify-end gap-3 border-t border-gray-200 pt-4">
                <button
                  type="button"
                  onClick={() => setModalFormBuka(false)}
                  className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={simpanForm}
                  className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                >
                  {simpanForm
                    ? "Menyimpan..."
                    : editId !== null
                      ? "Simpan Perubahan"
                      : "Tambah Pengunjung"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal konfirmasi hapus */}
      {konfirmasiHapus !== null && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
              <Trash2 size={22} />
            </div>
            <h3 className="mt-4 text-center text-lg font-bold text-gray-900">
              Hapus Data Pengunjung?
            </h3>
            <p className="mt-2 text-center text-sm text-gray-500">
              Data pengunjung akan dihapus dari daftar buku tamu.
            </p>
            <div className="mt-6 flex gap-3">
              <button
                type="button"
                disabled={sedangHapus}
                onClick={() => setKonfirmasiHapus(null)}
                className="flex-1 rounded-lg border border-gray-300 px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-60"
              >
                Batal
              </button>
              <button
                type="button"
                disabled={sedangHapus}
                onClick={() => void hapusPengunjung(konfirmasiHapus)}
                className="flex-1 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60"
              >
                {sedangHapus ? "Menghapus..." : "Ya, Hapus"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
