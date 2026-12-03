"use client";

import { useEffect, useMemo, useState } from "react";
import AdminModalPortal from "../components/AdminModalPortal";
import { useAdminAction } from "../components/AdminActionDialog";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Image,
  ImagePlus,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
  Upload,
  CheckCircle2,
  XCircle,
  RefreshCw,
  GripVertical,
} from "lucide-react";
import {
  FotoSlider,
  FormFotoSlider,
  ambilFotoSlider,
  simpanFotoSlider,
  hapusFotoSlider,
  ubahStatusFotoSlider,
  uploadGambarSlider,
} from "./data";

const MAKS_UKURAN = 5 * 1024 * 1024; // 5MB

function formatTanggal(iso?: string | null): string {
  if (!iso) return "-";
  try {
    const d = new Date(iso);
    if (isNaN(d.getTime())) return iso;
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const dd = String(d.getDate()).padStart(2, "0");
    const hh = String(d.getHours()).padStart(2, "0");
    const ii = String(d.getMinutes()).padStart(2, "0");
    const ss = String(d.getSeconds()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd} ${hh}:${ii}:${ss}`;
  } catch {
    return iso;
  }
}

function getGambarUrl(gambar?: string | null): string | null {
  if (!gambar) return null;
  if (gambar.startsWith("data:") || gambar.startsWith("http://") || gambar.startsWith("https://")) {
    return gambar;
  }
  return null;
}

export default function FotoSliderAdminPage() {
  const { mintaAksi, dialogAksi } = useAdminAction();
  const [daftar, setDaftar] = useState<FotoSlider[]>([]);
  const [memuat, setMemuat] = useState(true);
  const [cari, setCari] = useState("");
  const [filterStatus, setFilterStatus] = useState<"semua" | "aktif" | "nonaktif">("semua");
  const [halaman, setHalaman] = useState(1);
  const [perHalaman, setPerHalaman] = useState(10);

  // State Modal Form
  const [modalTerbuka, setModalTerbuka] = useState(false);
  const [idUbah, setIdUbah] = useState<number | null>(null);
  const [judul, setJudul] = useState("");
  const [deskripsi, setDeskripsi] = useState("");
  const [gambar, setGambar] = useState<string>("");
  const [fileGambar, setFileGambar] = useState<File | null>(null);
  const [urutan, setUrutan] = useState(0);
  const [aktif, setAktif] = useState(true);

  const [galat, setGalat] = useState("");
  const [menyimpan, setMenyimpan] = useState(false);

  async function muatData() {
    setMemuat(true);
    try {
      const data = await ambilFotoSlider();
      setDaftar(data);
    } catch (e) {
      console.error("Gagal inisialisasi data:", e);
    } finally {
      setMemuat(false);
    }
  }

  useEffect(() => {
    muatData();
  }, []);

  // Filter & Search
  const terfilter = useMemo(() => {
    return daftar.filter((item) => {
      // Filter status
      if (filterStatus === "aktif" && !item.aktif) return false;
      if (filterStatus === "nonaktif" && item.aktif) return false;

      // Filter cari
      if (cari.trim()) {
        const query = cari.toLowerCase();
        const judulCocok = (item.judul ?? "").toLowerCase().includes(query);
        const deskripsiCocok = (item.deskripsi ?? "").toLowerCase().includes(query);
        return judulCocok || deskripsiCocok;
      }
      return true;
    });
  }, [daftar, filterStatus, cari]);

  // Pagination
  const totalHalaman = Math.max(1, Math.ceil(terfilter.length / perHalaman));
  const tampil = useMemo(() => {
    const awal = (halaman - 1) * perHalaman;
    return terfilter.slice(awal, awal + perHalaman);
  }, [terfilter, halaman, perHalaman]);

  const jumlahAktif = daftar.filter((x) => x.aktif).length;
  const jumlahNonaktif = daftar.length - jumlahAktif;

  function bukaTambah() {
    setIdUbah(null);
    setJudul("");
    setDeskripsi("");
    setGambar("");
    setFileGambar(null);
    setUrutan(daftar.length + 1);
    setAktif(true);
    setGalat("");
    setModalTerbuka(true);
  }

  function bukaUbah(item: FotoSlider) {
    setIdUbah(item.id);
    setJudul(item.judul ?? "");
    setDeskripsi(item.deskripsi ?? "");
    setGambar(item.gambar ?? "");
    setFileGambar(null);
    setUrutan(item.urutan);
    setAktif(item.aktif);
    setGalat("");
    setModalTerbuka(true);
  }

  function handlePilihGambar(f: File | null) {
    if (!f) return;
    if (!f.type.startsWith("image/")) {
      setGalat("File harus berformat gambar (JPEG, PNG, GIF, WebP).");
      return;
    }
    if (f.size > MAKS_UKURAN) {
      setGalat("Ukuran foto maksimal 5 MB.");
      return;
    }
    setFileGambar(f);
    setGambar(URL.createObjectURL(f));
    setGalat("");
  }

  async function handleSimpan(e: React.FormEvent) {
    e.preventDefault();
    if (!judul.trim()) {
      setGalat("Judul wajib diisi.");
      return;
    }
    if (!idUbah && !fileGambar && !gambar.startsWith("http")) {
      setGalat("Gambar wajib diisi untuk data baru.");
      return;
    }

    setMenyimpan(true);
    setGalat("");

    try {
      let gambarFinal = gambar;
      
      // Upload file baru ke server jika ada
      if (fileGambar) {
        const uploadResult = await uploadGambarSlider(fileGambar);
        gambarFinal = uploadResult.url;
      }

      const formPayload: FormFotoSlider = {
        judul: judul.trim(),
        deskripsi: deskripsi.trim() || null,
        gambar: gambarFinal,
        urutan: Number(urutan ?? 0),
        aktif,
      };

      const res = await simpanFotoSlider(formPayload, idUbah ?? undefined);
      if (res.success) {
        setModalTerbuka(false);
        await muatData();
      }
    } catch (err: any) {
      setGalat(err.message || "Gagal menyimpan data.");
    } finally {
      setMenyimpan(false);
    }
  }

  function handleHapus(item: FotoSlider) {
    const nama = item.judul ?? "(tanpa judul)";
    mintaAksi({
      judul: "Hapus slider?",
      deskripsi: `Slider "${nama}" akan dihapus.`,
      tombol: "Ya, Hapus",
      judulBerhasil: "Slider berhasil dihapus",
      jalankan: async () => {
        if (!(await hapusFotoSlider(item.id))) throw new Error("Gagal menghapus slider.");
        setDaftar((prev) => prev.filter((x) => x.id !== item.id));
        return { pesan: `Slider "${nama}" telah dihapus.` };
      },
    });
  }

  async function handleToggleStatus(id: number, statusBaru: boolean) {
    try {
      const ok = await ubahStatusFotoSlider(id, statusBaru);
      if (ok) {
        setDaftar((prev) => prev.map((x) => (x.id === id ? { ...x, aktif: statusBaru } : x)));
      }
    } catch (err: any) {
      alert(err.message || "Gagal mengubah status slider");
    }
  }

  return (
    <div className="space-y-6">
      {/* HEADER & BREADCRUMB */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold text-slate-800">
            <ImagePlus className="text-emerald-600" size={28} />
            Foto Slider
          </h1>
          <p className="text-sm text-slate-500">
            Kelola slider gambar untuk halaman beranda website
          </p>
        </div>

        <button
          onClick={bukaTambah}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700"
        >
          <Plus size={18} />
          Tambah Slider
        </button>
      </div>

      {/* STATISTIK RINGKAS */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">Total Slider</p>
          <p className="mt-1 text-2xl font-bold text-slate-800">{daftar.length}</p>
        </div>
        <div className="rounded-2xl border border-emerald-100 bg-emerald-50/60 p-4 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-emerald-600">Aktif</p>
          <p className="mt-1 text-2xl font-bold text-emerald-700">{jumlahAktif}</p>
        </div>
        <div className="rounded-2xl border border-rose-100 bg-rose-50/60 p-4 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wider text-rose-600">Nonaktif</p>
          <p className="mt-1 text-2xl font-bold text-rose-700">{jumlahNonaktif}</p>
        </div>
      </div>

      {/* CARD TABEL UTAMA */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {/* TOOLBAR: Entries & Search */}
        <div className="flex flex-col gap-4 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <span className="text-sm text-slate-600">Show</span>
            <select
              value={perHalaman}
              onChange={(e) => {
                setPerHalaman(Number(e.target.value));
                setHalaman(1);
              }}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-sm outline-none focus:border-emerald-500"
            >
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
            </select>
            <span className="text-sm text-slate-600">entries</span>

            {/* Filter Tabs */}
            <div className="ml-4 hidden sm:flex items-center gap-1 rounded-lg bg-slate-100 p-1 text-xs font-medium">
              <button
                type="button"
                onClick={() => { setFilterStatus("semua"); setHalaman(1); }}
                className={`rounded-md px-2.5 py-1 transition ${
                  filterStatus === "semua" ? "bg-white text-slate-800 shadow-sm" : "text-slate-500 hover:text-slate-800"
                }`}
              >
                Semua
              </button>
              <button
                type="button"
                onClick={() => { setFilterStatus("aktif"); setHalaman(1); }}
                className={`rounded-md px-2.5 py-1 transition ${
                  filterStatus === "aktif" ? "bg-emerald-600 text-white shadow-sm" : "text-slate-500 hover:text-slate-800"
                }`}
              >
                Aktif
              </button>
              <button
                type="button"
                onClick={() => { setFilterStatus("nonaktif"); setHalaman(1); }}
                className={`rounded-md px-2.5 py-1 transition ${
                  filterStatus === "nonaktif" ? "bg-rose-600 text-white shadow-sm" : "text-slate-500 hover:text-slate-800"
                }`}
              >
                Nonaktif
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative w-full sm:w-64">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search: judul / deskripsi..."
                value={cari}
                onChange={(e) => {
                  setCari(e.target.value);
                  setHalaman(1);
                }}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 py-2 text-sm outline-none focus:border-emerald-500 focus:bg-white"
              />
            </div>

            <button
              onClick={muatData}
              title="Segarkan data"
              className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
            >
              <RefreshCw size={16} className={memuat ? "animate-spin" : ""} />
            </button>
          </div>
        </div>

        {/* TABEL DATA */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-slate-700">
            <thead className="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="w-16 px-4 py-3.5 text-center">No</th>
                <th className="w-24 px-4 py-3.5 text-center">Gambar</th>
                <th className="px-6 py-3.5">Judul</th>
                <th className="px-6 py-3.5 hidden md:table-cell">Deskripsi</th>
                <th className="w-20 px-4 py-3.5 text-center">Urutan</th>
                <th className="w-28 px-4 py-3.5 text-center">Status</th>
                <th className="px-6 py-3.5 text-xs font-mono">Modified at</th>
                <th className="w-36 px-4 py-3.5 text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {memuat ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400">
                    Memuat data slider...
                  </td>
                </tr>
              ) : tampil.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400">
                    Tidak ada data slider yang ditemukan.
                  </td>
                </tr>
              ) : (
                tampil.map((item, index) => {
                  const nomor = (halaman - 1) * perHalaman + index + 1;

                  return (
                    <tr key={item.id} className="transition hover:bg-slate-50/80">
                      {/* NO */}
                      <td className="px-4 py-4 text-center font-medium text-slate-500">
                        {nomor}
                      </td>

                      {/* GAMBAR */}
                      <td className="px-4 py-2 text-center">
                        {getGambarUrl(item.gambar) ? (
                          <img
                            src={getGambarUrl(item.gambar)!}
                            alt={item.judul ?? "Slider"}
                            className="h-14 w-auto mx-auto rounded-lg object-cover border border-slate-200 shadow-sm"
                          />
                        ) : (
                          <div className="flex h-14 mx-auto items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50 text-slate-400">
                            <Image size={20} />
                          </div>
                        )}
                      </td>

                      {/* JUDUL */}
                      <td className="px-6 py-4">
                        <p className="font-semibold text-slate-800">
                          {item.judul ?? <span className="text-slate-400 italic">(tanpa judul)</span>}
                        </p>
                      </td>

                      {/* DESKRIPSI */}
                      <td className="px-6 py-4 hidden md:table-cell">
                        <p className="text-slate-600 truncate max-w-xs">
                          {item.deskripsi ?? <span className="text-slate-300 italic">-</span>}
                        </p>
                      </td>

                      {/* URUTAN */}
                      <td className="px-4 py-4 text-center font-mono font-medium text-slate-700">
                        {item.urutan}
                      </td>

                      {/* STATUS */}
                      <td className="px-4 py-4 text-center">
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(item.id, !item.aktif)}
                          title="Klik untuk mengubah status"
                          className="cursor-pointer transition-transform hover:scale-105 active:scale-95"
                        >
                          {item.aktif ? (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
                              <CheckCircle2 size={12} />
                              AKTIF
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-3 py-1 text-xs font-semibold text-rose-700">
                              <XCircle size={12} />
                              NON-AKTIF
                            </span>
                          )}
                        </button>
                      </td>

                      {/* MODIFIED AT */}
                      <td className="px-6 py-4 text-xs font-mono text-slate-500">
                        {formatTanggal(item.updated_at || item.created_at)}
                      </td>

                      {/* ACTION: [ubah] [hapus] */}
                      <td className="px-4 py-4 text-center">
                        <div className="inline-flex items-center justify-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => bukaUbah(item)}
                            title="Ubah data slider"
                            className="inline-flex items-center gap-1 rounded-lg bg-amber-500 px-2.5 py-1 text-xs font-medium text-white shadow-sm transition hover:bg-amber-600"
                          >
                            <Pencil size={12} />
                            ubah
                          </button>
                          <button
                            type="button"
                            onClick={() => handleHapus(item)}
                            title="Hapus data slider"
                            className="inline-flex items-center gap-1 rounded-lg bg-rose-600 px-2.5 py-1 text-xs font-medium text-white shadow-sm transition hover:bg-rose-700"
                          >
                            <Trash2 size={12} />
                            hapus
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* FOOTER & PAGINATION */}
        <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-100 p-4 text-xs text-slate-500 sm:flex-row sm:text-sm">
          <div>
            Showing{" "}
            {terfilter.length === 0 ? 0 : (halaman - 1) * perHalaman + 1} to{" "}
            {Math.min(halaman * perHalaman, terfilter.length)} of {terfilter.length}{" "}
            entries
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={halaman <= 1}
              onClick={() => setHalaman((p) => Math.max(1, p - 1))}
              className="rounded-lg border border-slate-200 px-3 py-1.5 font-medium transition hover:bg-slate-50 disabled:opacity-40"
            >
              Previous
            </button>

            {Array.from({ length: totalHalaman }, (_, i) => i + 1).map((nomor) => (
              <button
                key={nomor}
                type="button"
                onClick={() => setHalaman(nomor)}
                className={`rounded-lg px-3 py-1.5 font-medium transition ${
                  halaman === nomor
                    ? "bg-emerald-600 text-white shadow-sm"
                    : "border border-slate-200 text-slate-600 hover:bg-slate-50"
                }`}
              >
                {nomor}
              </button>
            ))}

            <button
              type="button"
              disabled={halaman >= totalHalaman}
              onClick={() => setHalaman((p) => Math.min(totalHalaman, p + 1))}
              className="rounded-lg border border-slate-200 px-3 py-1.5 font-medium transition hover:bg-slate-50 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* MODAL FORM */}
      {modalTerbuka && (
        <AdminModalPortal>
        <div className="fixed inset-0 z-[1055] flex items-center justify-center overflow-y-auto bg-black/50 p-4 backdrop-blur-sm">
          <div role="dialog" aria-modal="true" aria-labelledby="slider-modal-title" className="relative my-auto flex max-h-[calc(100dvh-2rem)] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
            {/* Header Modal */}
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4 bg-slate-50">
              <h2 id="slider-modal-title" className="text-lg font-bold text-slate-800">
                {idUbah ? "Ubah Data Slider" : "Tambah Data Slider"}
              </h2>
              <button
                type="button"
                onClick={() => setModalTerbuka(false)}
                aria-label="Tutup form slider"
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-200 hover:text-slate-600"
              >
                <X size={18} />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSimpan} className="min-h-0 overflow-y-auto p-6 space-y-5">
              {galat && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
                  {galat}
                </div>
              )}

              {/* 1. JUDUL */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                  Judul <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: Selamat Datang di BLC Surabaya"
                  value={judul}
                  onChange={(e) => setJudul(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                />
              </div>

              {/* 2. DESKRIPSI */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                  Deskripsi
                </label>
                <textarea
                  placeholder="Deskripsi singkat untuk slider (opsional)"
                  value={deskripsi}
                  onChange={(e) => setDeskripsi(e.target.value)}
                  rows={3}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100 resize-none"
                />
              </div>

              {/* 3. GAMBAR SLIDER */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                  Gambar Slider <span className="text-rose-500">{idUbah ? "" : "*"}</span>
                </label>
                <div className="flex items-center gap-4">
                  {getGambarUrl(gambar) ? (
                    <img
                      src={getGambarUrl(gambar)!}
                      alt="Preview Gambar"
                      className="h-24 w-auto flex-shrink-0 rounded-xl object-cover border border-slate-200 shadow-sm"
                    />
                  ) : (
                    <div className="flex h-24 w-40 flex-shrink-0 items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 text-slate-400">
                      <ImagePlus size={24} />
                    </div>
                  )}

                  <div className="flex-1">
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/gif,image/webp"
                      onChange={(e) => handlePilihGambar(e.target.files?.[0] ?? null)}
                      className="block w-full text-xs text-slate-500 file:mr-3 file:rounded-lg file:border-0 file:bg-emerald-50 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-emerald-700 hover:file:bg-emerald-100"
                    />
                    <p className="mt-1 text-xs text-slate-400">Maks. 5 MB (format JPG, PNG, GIF, WebP)</p>
                    {idUbah && gambar && !fileGambar && (
                      <p className="mt-1 text-xs text-slate-500">Biarkan kosong untuk mempertahankan gambar saat ini</p>
                    )}
                  </div>
                </div>
              </div>

              {/* 4. URUTAN */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                  Urutan Tampil
                </label>
                <input
                  type="number"
                  min="0"
                  value={urutan}
                  onChange={(e) => setUrutan(Number(e.target.value) || 0)}
                  className="w-full sm:w-1/3 rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                />
                <p className="mt-1 text-xs text-slate-400">Angka lebih kecil = tampil lebih dulu</p>
              </div>

              {/* 5. STATUS AKTIF */}
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                  Status
                </label>
                <select
                  value={aktif ? "ya" : "tidak"}
                  onChange={(e) => setAktif(e.target.value === "ya")}
                  className="w-full sm:w-1/2 rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                >
                  <option value="ya">Aktif (Tampil di website)</option>
                  <option value="tidak">Nonaktif (Sembunyikan)</option>
                </select>
              </div>

              {/* FOOTER MODAL */}
              <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => setModalTerbuka(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={menyimpan}
                  className="rounded-xl bg-emerald-600 px-5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-emerald-700 disabled:opacity-50"
                >
                  {menyimpan ? "Menyimpan..." : "Simpan Data"}
                </button>
              </div>
            </form>
          </div>
        </div>
        </AdminModalPortal>
      )}
      {dialogAksi}
    </div>
  );
}