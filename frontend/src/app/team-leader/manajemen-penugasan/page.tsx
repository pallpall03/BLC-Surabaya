
"use client";

import { useMemo, useState } from "react";
import {
  ArrowRightLeft,
  ClipboardList,
  Search,
  Plus,
  X,
  History,
} from "lucide-react";

// DATA PENUGASAN SEMENTARA (FRONTEND)
type Penugasan = {
  id: number;
  nama: string;
  lokasi: string;
  program: string;
  tanggal: string;
  jam: string;
  status: "Aktif" | "Belum Ditugaskan";
};

type Riwayat = {
  id: number;
  nama: string;
  dari: string;
  ke: string;
  tanggal: string;
};

const daftarLokasi = [
  "BLC A",
  "BLC B",
  "BLC C",
  "BLC D",
];

const daftarProgram = [
  "Pelatihan Komputer",
  "Desain Grafis",
  "Digital Marketing",
  "Pemrograman Web",
];

const dataAwal: Penugasan[] = [
  {
    id: 1,
    nama: "Andi Saputra",
    lokasi: "BLC A",
    program: "Pemrograman Web",
    tanggal: "2026-11-20",
    jam: "08:00",
    status: "Aktif",
  },
  {
    id: 2,
    nama: "Budi Santoso",
    lokasi: "BLC B",
    program: "Desain Grafis",
    tanggal: "2026-11-21",
    jam: "09:00",
    status: "Aktif",
  },
  {
    id: 3,
    nama: "Citra Amelia",
    lokasi: "",
    program: "",
    tanggal: "",
    jam: "",
    status: "Belum Ditugaskan",
  },
  {
    id: 4,
    nama: "Dewi Anggraini",
    lokasi: "BLC C",
    program: "Digital Marketing",
    tanggal: "2026-11-22",
    jam: "10:00",
    status: "Aktif",
  },
];

// HALAMAN MANAJEMEN PENUGASAN
export default function ManajemenPenugasanPage() {
  const [data, setData] = useState<Penugasan[]>(dataAwal);
  const [riwayat, setRiwayat] = useState<Riwayat[]>([]);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("Semua");

  // MODAL PENUGASAN
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const [form, setForm] = useState({
    lokasi: "",
    program: "",
    tanggal: "",
    jam: "",
  });

  // FILTER DATA
  const dataTampil = useMemo(() => {
    return data.filter((item) => {
      const cocokSearch = item.nama
        .toLowerCase()
        .includes(search.toLowerCase());

      const cocokStatus =
        filterStatus === "Semua" ||
        item.status === filterStatus;

      return cocokSearch && cocokStatus;
    });
  }, [data, search, filterStatus]);

  // STATISTIK PENUGASAN
  const total = data.length;
  const sudahDitugaskan = data.filter(
    (item) => item.status === "Aktif"
  ).length;
  const belumDitugaskan = total - sudahDitugaskan;

  // BUKA MODAL TAMBAH / UBAH PENUGASAN
  const bukaModal = (item: Penugasan) => {
    setSelectedId(item.id);
    setForm({
      lokasi: item.lokasi,
      program: item.program,
      tanggal: item.tanggal,
      jam: item.jam,
    });
    setModalOpen(true);
  };

  // SIMPAN PENUGASAN ATAU PERPINDAHAN LOKASI
  const simpanPenugasan = () => {
    if (
      !selectedId ||
      !form.lokasi ||
      !form.program ||
      !form.tanggal ||
      !form.jam
    ) {
      alert("Lengkapi semua data penugasan terlebih dahulu.");
      return;
    }

    const anggota = data.find(
      (item) => item.id === selectedId
    );

    if (!anggota) return;

    // CATAT RIWAYAT JIKA LOKASI BERUBAH
    if (
      anggota.lokasi &&
      anggota.lokasi !== form.lokasi
    ) {
      setRiwayat((prev) => [
        {
          id: Date.now(),
          nama: anggota.nama,
          dari: anggota.lokasi,
          ke: form.lokasi,
          tanggal: new Date().toLocaleDateString("id-ID"),
        },
        ...prev,
      ]);
    }

    // PERBARUI DATA PENUGASAN
    setData((prev) =>
      prev.map((item) =>
        item.id === selectedId
          ? {
              ...item,
              lokasi: form.lokasi,
              program: form.program,
              tanggal: form.tanggal,
              jam: form.jam,
              status: "Aktif",
            }
          : item
      )
    );

    setModalOpen(false);
    setSelectedId(null);
  };

  // TAMPILAN HALAMAN
  return (
    <div className="space-y-6">

      {/* HEADER HALAMAN */}
      <div>
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <span>Team Leader</span>
          <span>/</span>
          <span>Manajemen Penugasan</span>
        </div>

        <h1 className="mt-2 text-2xl font-bold text-gray-900">
          Manajemen Penugasan
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          Atur penempatan anggota Tim BLC dan perpindahan lokasi tugas.
        </p>
      </div>

      {/* KARTU STATISTIK */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border bg-white p-5">
          <p className="text-sm text-gray-500">Total Anggota</p>
          <h2 className="mt-2 text-2xl font-bold">{total}</h2>
        </div>

        <div className="rounded-xl border bg-white p-5">
          <p className="text-sm text-gray-500">Sudah Ditugaskan</p>
          <h2 className="mt-2 text-2xl font-bold text-green-600">
            {sudahDitugaskan}
          </h2>
        </div>

        <div className="rounded-xl border bg-white p-5">
          <p className="text-sm text-gray-500">Belum Ditugaskan</p>
          <h2 className="mt-2 text-2xl font-bold text-orange-500">
            {belumDitugaskan}
          </h2>
        </div>
      </div>

      {/* TABEL DATA PENUGASAN */}
      <div className="rounded-xl border bg-white">
        <div className="flex flex-col gap-3 border-b p-5 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="font-semibold text-gray-900">
              Daftar Penugasan Tim BLC
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Lihat dan atur lokasi penugasan setiap anggota.
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row">
            <div className="relative">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari nama anggota..."
                className="w-full rounded-lg border py-2 pl-9 pr-3 text-sm outline-none focus:border-blue-500 sm:w-56"
              />
            </div>

            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="rounded-lg border px-3 py-2 text-sm outline-none"
            >
              <option value="Semua">Semua Status</option>
              <option value="Aktif">Sudah Ditugaskan</option>
              <option value="Belum Ditugaskan">Belum Ditugaskan</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-gray-600">
              <tr>
                <th className="px-5 py-4">No.</th>
                <th className="px-5 py-4">Nama Anggota</th>
                <th className="px-5 py-4">Lokasi BLC</th>
                <th className="px-5 py-4">Program</th>
                <th className="px-5 py-4">Tanggal</th>
                <th className="px-5 py-4">Jam</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4">Aksi</th>
              </tr>
            </thead>

            <tbody className="divide-y">
              {dataTampil.map((item, index) => (
                <tr key={item.id} className="hover:bg-gray-50">
                  <td className="px-5 py-4">{index + 1}</td>
                  <td className="px-5 py-4 font-medium text-gray-900">
                    {item.nama}
                  </td>
                  <td className="px-5 py-4">
                    {item.lokasi || "-"}
                  </td>
                  <td className="px-5 py-4">
                    {item.program || "-"}
                  </td>
                  <td className="px-5 py-4">
                    {item.tanggal || "-"}
                  </td>
                  <td className="px-5 py-4">
                    {item.jam || "-"}
                  </td>
                  <td className="px-5 py-4">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-medium ${
                        item.status === "Aktif"
                          ? "bg-green-100 text-green-700"
                          : "bg-orange-100 text-orange-700"
                      }`}
                    >
                      {item.status === "Aktif"
                        ? "Sudah Ditugaskan"
                        : "Belum Ditugaskan"}
                    </span>
                  </td>
                  <td className="px-5 py-4">
                    <button
                      onClick={() => bukaModal(item)}
                      className="inline-flex items-center gap-2 rounded-lg bg-blue-50 px-3 py-2 text-xs font-medium text-blue-700 hover:bg-blue-100"
                    >
                      <ArrowRightLeft size={14} />
                      {item.lokasi ? "Ubah / Pindah" : "Tugaskan"}
                    </button>
                  </td>
                </tr>
              ))}

              {dataTampil.length === 0 && (
                <tr>
                  <td
                    colSpan={8}
                    className="px-5 py-10 text-center text-gray-500"
                  >
                    Data anggota tidak ditemukan.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* RIWAYAT PERPINDAHAN */}
      <div className="rounded-xl border bg-white">
        <div className="flex items-center gap-2 border-b p-5">
          <History size={19} className="text-gray-500" />
          <div>
            <h2 className="font-semibold text-gray-900">
              Riwayat Perpindahan Anggota
            </h2>
            <p className="text-sm text-gray-500">
              Catatan perubahan lokasi penugasan.
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-gray-600">
              <tr>
                <th className="px-5 py-4">Nama Anggota</th>
                <th className="px-5 py-4">Lokasi Asal</th>
                <th className="px-5 py-4">Lokasi Tujuan</th>
                <th className="px-5 py-4">Tanggal Perpindahan</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {riwayat.map((item) => (
                <tr key={item.id}>
                  <td className="px-5 py-4 font-medium">{item.nama}</td>
                  <td className="px-5 py-4">{item.dari}</td>
                  <td className="px-5 py-4">
                    <span className="inline-flex items-center gap-2">
                      <ArrowRightLeft size={14} />
                      {item.ke}
                    </span>
                  </td>
                  <td className="px-5 py-4">{item.tanggal}</td>
                </tr>
              ))}

              {riwayat.length === 0 && (
                <tr>
                  <td
                    colSpan={4}
                    className="px-5 py-8 text-center text-gray-500"
                  >
                    Belum ada riwayat perpindahan anggota.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL ATUR PENUGASAN */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-lg rounded-xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b p-5">
              <div>
                <h2 className="font-semibold text-gray-900">
                  Atur Penugasan Anggota
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Tentukan lokasi dan jadwal tugas anggota.
                </p>
              </div>

              <button
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
              >
                <X size={19} />
              </button>
            </div>

            <div className="space-y-4 p-5">
              <div>
                <label className="mb-1 block text-sm font-medium">
                  Lokasi BLC
                </label>
                <select
                  value={form.lokasi}
                  onChange={(e) =>
                    setForm({ ...form, lokasi: e.target.value })
                  }
                  className="w-full rounded-lg border p-3 text-sm"
                >
                  <option value="">Pilih lokasi BLC</option>
                  {daftarLokasi.map((lokasi) => (
                    <option key={lokasi} value={lokasi}>
                      {lokasi}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">
                  Program Pelatihan
                </label>
                <select
                  value={form.program}
                  onChange={(e) =>
                    setForm({ ...form, program: e.target.value })
                  }
                  className="w-full rounded-lg border p-3 text-sm"
                >
                  <option value="">Pilih program</option>
                  {daftarProgram.map((program) => (
                    <option key={program} value={program}>
                      {program}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">
                  Tanggal Penugasan
                </label>
                <input
                  type="date"
                  value={form.tanggal}
                  onChange={(e) =>
                    setForm({ ...form, tanggal: e.target.value })
                  }
                  className="w-full rounded-lg border p-3 text-sm"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium">
                  Jam Penugasan
                </label>
                <input
                  type="time"
                  value={form.jam}
                  onChange={(e) =>
                    setForm({ ...form, jam: e.target.value })
                  }
                  className="w-full rounded-lg border p-3 text-sm"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 border-t p-5">
              <button
                onClick={() => setModalOpen(false)}
                className="rounded-lg border px-4 py-2 text-sm"
              >
                Batal
              </button>
              <button
                onClick={simpanPenugasan}
                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
              >
                Simpan Penugasan
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
