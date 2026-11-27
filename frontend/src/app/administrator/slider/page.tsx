"use client";

import { useEffect, useMemo, useState } from "react";
import { FileImage, Pencil, Plus, Save, Trash2, X } from "lucide-react";
import { ambilSlider, simpanSlider, type FotoSlider } from "./data";

type FormSlider = Omit<FotoSlider, "id">;

const formAwal: FormSlider = {
  judul: "",
  deskripsi: "",
  gambar: "",
  urutan: 1,
  aktif: true,
};

function kompresGambar(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Gambar tidak dapat dibaca."));
    reader.onload = () => {
      if (typeof reader.result !== "string") {
        reject(new Error("Format gambar tidak valid."));
        return;
      }

      const gambar = new Image();
      gambar.onerror = () => reject(new Error("Gambar tidak dapat diproses."));
      gambar.onload = () => {
        const batas = 1400;
        const rasio = Math.min(1, batas / gambar.width, batas / gambar.height);
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(gambar.width * rasio);
        canvas.height = Math.round(gambar.height * rasio);
        const konteks = canvas.getContext("2d");
        if (!konteks) {
          reject(new Error("Gambar tidak dapat diproses."));
          return;
        }

        konteks.drawImage(gambar, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.78));
      };
      gambar.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

export default function HalamanSlider() {
  const [daftar, setDaftar] = useState<FotoSlider[]>([]);
  const [form, setForm] = useState<FormSlider>(formAwal);
  const [editId, setEditId] = useState<number | null>(null);
  const [galat, setGalat] = useState("");
  const [pesan, setPesan] = useState("");
  const [memprosesGambar, setMemprosesGambar] = useState(false);

  useEffect(() => {
    let batal = false;
    Promise.resolve().then(() => {
      if (!batal) setDaftar(ambilSlider());
    });
    return () => {
      batal = true;
    };
  }, []);

  const terurut = useMemo(
    () => [...daftar].sort((a, b) => a.urutan - b.urutan),
    [daftar]
  );

  function resetForm() {
    setForm({ ...formAwal, urutan: Math.max(0, ...daftar.map((slide) => slide.urutan)) + 1 });
    setEditId(null);
    setGalat("");
    setPesan("");
  }

  function ubahForm<K extends keyof FormSlider>(kolom: K, nilai: FormSlider[K]) {
    setForm((sebelumnya) => ({ ...sebelumnya, [kolom]: nilai }));
  }

  async function pilihGambar(file: File | undefined) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setGalat("File harus berupa gambar.");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setGalat("Ukuran gambar maksimal 5 MB.");
      return;
    }

    setGalat("");
    setMemprosesGambar(true);
    try {
      ubahForm("gambar", await kompresGambar(file));
    } catch (error) {
      setGalat(error instanceof Error ? error.message : "Gambar tidak dapat diproses.");
    } finally {
      setMemprosesGambar(false);
    }
  }

  function simpan(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!form.judul.trim() || !form.deskripsi.trim()) {
      setGalat("Judul dan deskripsi slide wajib diisi.");
      return;
    }

    const baru: FotoSlider = {
      ...form,
      judul: form.judul.trim(),
      deskripsi: form.deskripsi.trim(),
      id: editId ?? Date.now(),
    };
    const hasil = editId
      ? daftar.map((slide) => (slide.id === editId ? baru : slide))
      : [...daftar, baru];

    try {
      simpanSlider(hasil);
      setDaftar(hasil);
      setPesan("Slide berhasil disimpan.");
      setGalat("");
      setForm({ ...formAwal, urutan: Math.max(0, ...hasil.map((slide) => slide.urutan)) + 1 });
      setEditId(null);
    } catch (error) {
      setGalat(error instanceof Error ? error.message : "Slide gagal disimpan.");
    }
  }

  function ubah(slide: FotoSlider) {
    setForm({
      judul: slide.judul,
      deskripsi: slide.deskripsi,
      gambar: slide.gambar,
      urutan: slide.urutan,
      aktif: slide.aktif,
    });
    setEditId(slide.id);
    setGalat("");
    setPesan("");
  }

  function hapus(slide: FotoSlider) {
    if (!window.confirm(`Hapus slide "${slide.judul}"?`)) return;
    const hasil = daftar.filter((item) => item.id !== slide.id);
    try {
      simpanSlider(hasil);
      setDaftar(hasil);
      if (editId === slide.id) resetForm();
      setPesan("Slide berhasil dihapus.");
      setGalat("");
    } catch (error) {
      setGalat(error instanceof Error ? error.message : "Slide gagal dihapus.");
    }
  }

  return (
    <div className="space-y-6 p-4 md:p-6">
      <header>
        <p className="text-sm text-slate-500">Data Website / Foto Slider</p>
        <h1 className="mt-2 text-2xl font-bold text-slate-800">Slider Beranda</h1>
        <p className="mt-1 text-sm text-slate-500">
          Atur slide yang tampil di area dekoratif pada landing page.
        </p>
      </header>

      {pesan && <p role="status" className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">{pesan}</p>}
      {galat && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{galat}</p>}

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
        <form onSubmit={simpan} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-semibold text-slate-800">{editId ? "Ubah Slide" : "Tambah Slide"}</h2>
            {editId && (
              <button type="button" onClick={resetForm} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100" aria-label="Batal mengubah slide">
                <X size={18} />
              </button>
            )}
          </div>

          <label className="block text-sm font-medium text-slate-700">
            Judul
            <input
              value={form.judul}
              onChange={(e) => ubahForm("judul", e.target.value)}
              maxLength={100}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 font-normal outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
            />
          </label>

          <label className="block text-sm font-medium text-slate-700">
            Deskripsi
            <textarea
              value={form.deskripsi}
              onChange={(e) => ubahForm("deskripsi", e.target.value)}
              maxLength={240}
              rows={3}
              className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 font-normal outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
            />
          </label>

          <div>
            <label className="block text-sm font-medium text-slate-700" htmlFor="foto-slide">Gambar (opsional)</label>
            <input
              id="foto-slide"
              type="file"
              accept="image/*"
              disabled={memprosesGambar}
              onChange={(e) => void pilihGambar(e.target.files?.[0])}
              className="mt-1 block w-full text-sm text-slate-500 file:mr-3 file:rounded-lg file:border-0 file:bg-orange-50 file:px-3 file:py-2 file:font-medium file:text-orange-700"
            />
            {memprosesGambar && <p className="mt-2 text-xs text-slate-500">Memproses gambar...</p>}
            {form.gambar && (
              <div className="mt-3 flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={form.gambar} alt="Pratinjau gambar slide" className="h-16 w-24 rounded-lg object-cover" />
                <button type="button" onClick={() => ubahForm("gambar", "")} className="text-sm font-medium text-red-600 hover:underline">
                  Hapus gambar
                </button>
              </div>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm font-medium text-slate-700">
              Urutan
              <input
                type="number"
                min={1}
                value={form.urutan}
                onChange={(e) => ubahForm("urutan", Number(e.target.value))}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2.5 font-normal outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
              />
            </label>
            <label className="flex items-center gap-2 self-end pb-3 text-sm text-slate-700">
              <input type="checkbox" checked={form.aktif} onChange={(e) => ubahForm("aktif", e.target.checked)} className="accent-orange-600" />
              Tampilkan di landing page
            </label>
          </div>

          <button
            type="submit"
            disabled={memprosesGambar}
            className="inline-flex items-center gap-2 rounded-xl bg-orange-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-700 disabled:opacity-60"
          >
            {editId ? <Save size={16} /> : <Plus size={16} />}
            {editId ? "Simpan Perubahan" : "Tambah Slide"}
          </button>
        </form>

        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-slate-800">Daftar Slide</h2>
            <span className="text-sm text-slate-500">{daftar.filter((slide) => slide.aktif).length} aktif dari {daftar.length}</span>
          </div>
          {terurut.map((slide) => (
            <article key={slide.id} className="flex gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              {slide.gambar ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={slide.gambar} alt="" className="h-20 w-28 shrink-0 rounded-xl object-cover" />
              ) : (
                <div className="flex h-20 w-28 shrink-0 items-center justify-center rounded-xl bg-orange-100 text-orange-600">
                  <FileImage size={24} />
                </div>
              )}
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-semibold text-slate-800">{slide.judul}</h3>
                  <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${slide.aktif ? "bg-green-50 text-green-700" : "bg-slate-100 text-slate-500"}`}>
                    {slide.aktif ? "Aktif" : "Nonaktif"}
                  </span>
                </div>
                <p className="mt-1 line-clamp-2 text-sm text-slate-500">{slide.deskripsi}</p>
                <p className="mt-1 text-xs text-slate-400">Urutan {slide.urutan}</p>
              </div>
              <div className="flex shrink-0 flex-col gap-2">
                <button type="button" onClick={() => ubah(slide)} className="rounded-lg p-2 text-orange-600 hover:bg-orange-50" aria-label={`Ubah ${slide.judul}`}>
                  <Pencil size={16} />
                </button>
                <button type="button" onClick={() => hapus(slide)} className="rounded-lg p-2 text-red-600 hover:bg-red-50" aria-label={`Hapus ${slide.judul}`}>
                  <Trash2 size={16} />
                </button>
              </div>
            </article>
          ))}
          {terurut.length === 0 && (
            <div className="rounded-2xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">
              Belum ada slide. Tambahkan slide pertama dari formulir.
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
