
"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  FileImage,
  Pencil,
  Plus,
  Save,
  Trash2,
  X,
  ImagePlus,
  Eye,
  EyeOff,
} from "lucide-react";

import {
  ambilSlider,
  simpanSlider,
  type FotoSlider,
} from "./data";

// ======================================================
// TIPE DATA FORM
// ======================================================

type FormSlider = Omit<FotoSlider, "id">;

// ======================================================
// FORM AWAL
// ======================================================

const formAwal: FormSlider = {
  judul: "",
  deskripsi: "",
  gambar: "",
  urutan: 1,
  aktif: true,
};

// ======================================================
// KOMPRESI FOTO
// ======================================================

function kompresGambar(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onerror = () => {
      reject(new Error("Foto tidak dapat dibaca."));
    };

    reader.onload = () => {
      if (typeof reader.result !== "string") {
        reject(new Error("Format foto tidak valid."));
        return;
      }

      const gambar = new window.Image();

      gambar.onerror = () => {
        reject(new Error("Foto tidak dapat diproses."));
      };

      gambar.onload = () => {
        const batas = 1200;

        const rasio = Math.min(
          1,
          batas / gambar.width,
          batas / gambar.height
        );

        const canvas = document.createElement("canvas");

        canvas.width = Math.round(gambar.width * rasio);
        canvas.height = Math.round(gambar.height * rasio);

        const konteks = canvas.getContext("2d");

        if (!konteks) {
          reject(new Error("Gagal memproses foto."));
          return;
        }

        konteks.drawImage(
          gambar,
          0,
          0,
          canvas.width,
          canvas.height
        );

        resolve(canvas.toDataURL("image/jpeg", 0.68));
      };

      gambar.src = reader.result;
    };

    reader.readAsDataURL(file);
  });
}

// ======================================================
// KOMPONEN HALAMAN ADMIN SLIDER
// ======================================================

export default function HalamanSlider() {
  // ====================================================
  // STATE DATA
  // ====================================================

  const [daftar, setDaftar] = useState<FotoSlider[]>([]);
  const [form, setForm] = useState<FormSlider>(formAwal);

  const [editId, setEditId] = useState<number | null>(null);

  const [galat, setGalat] = useState("");
  const [pesan, setPesan] = useState("");

  const [memprosesGambar, setMemprosesGambar] = useState(false);
  const [siap, setSiap] = useState(false);

  // ====================================================
  // MEMUAT DATA DARI LOCAL STORAGE
  // ====================================================

  useEffect(() => {
    setDaftar(ambilSlider());
    setSiap(true);
  }, []);

  // ====================================================
  // MENGURUTKAN DATA SLIDER
  // ====================================================

  const terurut = useMemo(() => {
    return [...daftar].sort((a, b) => a.urutan - b.urutan);
  }, [daftar]);

  // ====================================================
  // RESET FORM
  // ====================================================

  function resetForm() {
    const urutanBaru =
      Math.max(0, ...daftar.map((slide) => slide.urutan)) + 1;

    setForm({
      ...formAwal,
      urutan: urutanBaru,
    });

    setEditId(null);
    setGalat("");
    setPesan("");

    const inputFoto = document.getElementById(
      "foto-slide"
    ) as HTMLInputElement | null;

    if (inputFoto) {
      inputFoto.value = "";
    }
  }

  // ====================================================
  // MENGUBAH NILAI FORM
  // ====================================================

  function ubahForm<K extends keyof FormSlider>(
    kolom: K,
    nilai: FormSlider[K]
  ) {
    setForm((sebelumnya) => ({
      ...sebelumnya,
      [kolom]: nilai,
    }));
  }

  // ====================================================
  // MEMILIH DAN MEMPROSES FOTO
  // ====================================================

  async function pilihGambar(file: File | undefined) {
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setGalat("File harus berupa gambar.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setGalat("Ukuran foto maksimal 5 MB.");
      return;
    }

    setGalat("");
    setPesan("");
    setMemprosesGambar(true);

    try {
      const hasil = await kompresGambar(file);

      ubahForm("gambar", hasil);
    } catch (error) {
      setGalat(
        error instanceof Error
          ? error.message
          : "Foto gagal diproses."
      );
    } finally {
      setMemprosesGambar(false);
    }
  }

  // ====================================================
  // MENYIMPAN DATA SLIDER
  // ====================================================

  function simpan(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setGalat("");
    setPesan("");

    if (!form.judul.trim()) {
      setGalat("Judul slide wajib diisi.");
      return;
    }

    if (!form.gambar) {
      setGalat("Silakan unggah foto slide terlebih dahulu.");
      return;
    }

    if (!Number.isFinite(form.urutan) || form.urutan < 1) {
      setGalat("Urutan harus berupa angka minimal 1.");
      return;
    }

    const baru: FotoSlider = {
      id: editId ?? Date.now(),
      judul: form.judul.trim(),
      deskripsi: form.deskripsi.trim(),
      gambar: form.gambar,
      urutan: form.urutan,
      aktif: form.aktif,
    };

    let hasil: FotoSlider[];

    if (editId !== null) {
      // MODE EDIT: GANTI DATA BERDASARKAN ID
      hasil = daftar.map((slide) =>
        slide.id === editId ? baru : slide
      );
    } else {
      // MODE TAMBAH: MASUKKAN DATA BARU
      hasil = [...daftar, baru];
    }

    try {
      simpanSlider(hasil);

      setDaftar(hasil);

      setPesan(
        editId !== null
          ? "Perubahan slide berhasil disimpan."
          : "Slide baru berhasil ditambahkan."
      );

      resetForm();
    } catch (error) {
      setGalat(
        error instanceof Error
          ? error.message
          : "Data slide gagal disimpan."
      );
    }
  }

  // ====================================================
  // EDIT SLIDE
  // ====================================================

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

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }

  // ====================================================
  // HAPUS SLIDE
  // ====================================================

  function hapus(slide: FotoSlider) {
    const konfirmasi = window.confirm(
      `Apakah kamu yakin ingin menghapus slide "${slide.judul}"?`
    );

    if (!konfirmasi) return;

    const hasil = daftar.filter(
      (item) => item.id !== slide.id
    );

    try {
      simpanSlider(hasil);

      setDaftar(hasil);

      if (editId === slide.id) {
        setForm({
          ...formAwal,
          urutan:
            Math.max(
              0,
              ...hasil.map((item) => item.urutan)
            ) + 1,
        });

        setEditId(null);
      }

      setPesan(`Slide "${slide.judul}" berhasil dihapus.`);
      setGalat("");
    } catch (error) {
      setGalat(
        error instanceof Error
          ? error.message
          : "Slide gagal dihapus."
      );
    }
  }

  // ====================================================
  // TAMPILAN HALAMAN
  // ====================================================

  if (!siap) {
    return (
      <div className="p-6 text-sm text-slate-500">
        Memuat data slider...
      </div>
    );
  }

  return (
    <div className="space-y-6 p-4 md:p-6">

      {/* ==============================================
          HEADER HALAMAN
      ============================================== */}

      <header>
        <p className="text-sm text-slate-500">
          Data Website / Foto Slider
        </p>

        <h1 className="mt-2 text-2xl font-bold text-slate-800">
          Slider Beranda
        </h1>

        <p className="mt-1 text-sm text-slate-500">
          Kelola foto yang akan ditampilkan pada bagian
          banner landing page BLC Surabaya.
        </p>
      </header>

      {/* ==============================================
          PESAN BERHASIL DAN ERROR
      ============================================== */}

      {pesan && (
        <div
          role="status"
          className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700"
        >
          {pesan}
        </div>
      )}

      {galat && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {galat}
        </div>
      )}

      {/* ==============================================
          FORM DAN DAFTAR SLIDE
      ============================================== */}

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">

        {/* ============================================
            FORM TAMBAH DAN EDIT SLIDE
        ============================================ */}

        <form
          onSubmit={simpan}
          className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
        >

          {/* JUDUL FORM */}

          <div className="flex items-center justify-between gap-3">
            <h2 className="font-semibold text-slate-800">
              {editId !== null ? "Edit Slide" : "Tambah Slide"}
            </h2>

            {editId !== null && (
              <button
                type="button"
                onClick={resetForm}
                className="flex items-center gap-1 rounded-lg px-3 py-2 text-sm text-slate-500 hover:bg-slate-100"
              >
                <X size={16} />
                Batal
              </button>
            )}
          </div>

          {/* INPUT JUDUL */}

          <div>
            <label
              htmlFor="judul-slide"
              className="block text-sm font-medium text-slate-700"
            >
              Judul Slide
            </label>

            <input
              id="judul-slide"
              type="text"
              value={form.judul}
              onChange={(e) =>
                ubahForm("judul", e.target.value)
              }
              maxLength={100}
              placeholder="Contoh: Belajar Digital Bersama BLC"
              className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2.5 outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
            />
          </div>

          {/* INPUT DESKRIPSI */}

          <div>
            <label
              htmlFor="deskripsi-slide"
              className="block text-sm font-medium text-slate-700"
            >
              Deskripsi
            </label>

            <textarea
              id="deskripsi-slide"
              value={form.deskripsi}
              onChange={(e) =>
                ubahForm("deskripsi", e.target.value)
              }
              maxLength={240}
              rows={3}
              placeholder="Tuliskan deskripsi singkat slide..."
              className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2.5 outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
            />
          </div>

          {/* UPLOAD FOTO */}

          <div>
            <label
              htmlFor="foto-slide"
              className="block text-sm font-medium text-slate-700"
            >
              Foto Slider
            </label>

            <label
              htmlFor="foto-slide"
              className="mt-2 flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-orange-200 bg-orange-50/50 p-6 text-center transition hover:border-orange-400 hover:bg-orange-50"
            >
              <ImagePlus
                size={32}
                className="mb-2 text-orange-500"
              />

              <span className="text-sm font-semibold text-slate-700">
                Klik untuk memilih foto
              </span>

              <span className="mt-1 text-xs text-slate-500">
                Format gambar, maksimal 5 MB
              </span>
            </label>

            <input
              id="foto-slide"
              type="file"
              accept="image/*"
              disabled={memprosesGambar}
              onChange={(e) => {
                void pilihGambar(e.target.files?.[0]);
                e.target.value = "";
              }}
              className="sr-only"
            />

            {memprosesGambar && (
              <p className="mt-2 text-sm text-orange-600">
                Sedang memproses foto...
              </p>
            )}

            {/* PREVIEW FOTO */}

            {form.gambar && (
              <div className="mt-4 space-y-2">
                <p className="text-xs font-semibold text-slate-500">
                  Preview Foto
                </p>

                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={form.gambar}
                  alt="Preview slide"
                  className="h-44 w-full rounded-xl border border-slate-200 object-cover"
                />

                <button
                  type="button"
                  onClick={() => ubahForm("gambar", "")}
                  className="text-sm font-medium text-red-600 hover:underline"
                >
                  Hapus foto dari formulir
                </button>
              </div>
            )}
          </div>

          {/* URUTAN DAN STATUS */}

          <div className="grid gap-4 sm:grid-cols-2">

            <div>
              <label
                htmlFor="urutan-slide"
                className="block text-sm font-medium text-slate-700"
              >
                Urutan Slide
              </label>

              <input
                id="urutan-slide"
                type="number"
                min={1}
                value={form.urutan}
                onChange={(e) =>
                  ubahForm(
                    "urutan",
                    Number(e.target.value)
                  )
                }
                className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-2.5 outline-none focus:border-orange-400"
              />
            </div>

            <label className="flex items-center gap-3 self-end rounded-xl border border-slate-200 p-3">
              <input
                type="checkbox"
                checked={form.aktif}
                onChange={(e) =>
                  ubahForm("aktif", e.target.checked)
                }
                className="h-4 w-4 accent-orange-600"
              />

              <span className="text-sm font-medium text-slate-700">
                Tampilkan di Beranda
              </span>
            </label>

          </div>

          {/* TOMBOL SIMPAN */}

          <button
            type="submit"
            disabled={memprosesGambar}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-orange-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {editId !== null ? (
              <>
                <Save size={17} />
                Simpan Perubahan
              </>
            ) : (
              <>
                <Plus size={17} />
                Tambah Slide
              </>
            )}
          </button>

        </form>

        {/* ============================================
            DAFTAR SLIDE
        ============================================ */}

        <section className="space-y-4">

          {/* HEADER DAFTAR */}

          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-semibold text-slate-800">
              Daftar Slide
            </h2>

            <span className="rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-700">
              {daftar.filter((slide) => slide.aktif).length} aktif dari {daftar.length} slide
            </span>
          </div>

          {/* KARTU SLIDE */}

          {terurut.map((slide) => (
            <article
              key={slide.id}
              className={`flex flex-col gap-4 rounded-2xl border bg-white p-4 shadow-sm transition sm:flex-row ${
                editId === slide.id
                  ? "border-orange-400 ring-2 ring-orange-100"
                  : "border-slate-200"
              }`}
            >

              {/* FOTO SLIDE */}

              {slide.gambar ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={slide.gambar}
                  alt={slide.judul}
                  className="h-36 w-full shrink-0 rounded-xl object-cover sm:h-24 sm:w-32"
                />
              ) : (
                <div className="flex h-36 w-full shrink-0 items-center justify-center rounded-xl bg-orange-50 text-orange-500 sm:h-24 sm:w-32">
                  <FileImage size={32} />
                </div>
              )}

              {/* INFORMASI SLIDE */}

              <div className="min-w-0 flex-1">

                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-semibold text-slate-800">
                    {slide.judul}
                  </h3>

                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                      slide.aktif
                        ? "bg-green-50 text-green-700"
                        : "bg-slate-100 text-slate-500"
                    }`}
                  >
                    {slide.aktif ? "Aktif" : "Nonaktif"}
                  </span>
                </div>

                <p className="mt-2 line-clamp-2 text-sm text-slate-500">
                  {slide.deskripsi || "Tidak ada deskripsi."}
                </p>

                <p className="mt-2 text-xs text-slate-400">
                  Urutan: {slide.urutan}
                </p>

              </div>

              {/* TOMBOL AKSI EDIT DAN HAPUS */}

              <div className="flex shrink-0 items-center gap-2 sm:flex-col sm:items-stretch">

                <button
                  type="button"
                  onClick={() => ubah(slide)}
                  title="Edit slide"
                  className="flex items-center justify-center gap-2 rounded-lg bg-orange-50 px-3 py-2 text-sm font-medium text-orange-700 transition hover:bg-orange-100"
                >
                  <Pencil size={16} />
                  <span className="sm:hidden">Edit</span>
                </button>

                <button
                  type="button"
                  onClick={() => hapus(slide)}
                  title="Hapus slide"
                  className="flex items-center justify-center gap-2 rounded-lg bg-red-50 px-3 py-2 text-sm font-medium text-red-600 transition hover:bg-red-100"
                >
                  <Trash2 size={16} />
                  <span className="sm:hidden">Hapus</span>
                </button>

              </div>

            </article>
          ))}

          {/* KONDISI KOSONG */}

          {terurut.length === 0 && (
            <div className="rounded-2xl border-2 border-dashed border-slate-200 bg-white p-10 text-center">
              <FileImage
                size={42}
                className="mx-auto text-slate-300"
              />

              <h3 className="mt-3 font-semibold text-slate-700">
                Belum Ada Slide
              </h3>

              <p className="mt-1 text-sm text-slate-500">
                Silakan tambahkan foto pertama melalui formulir.
              </p>
            </div>
          )}

        </section>
      </div>
    </div>
  );
}
