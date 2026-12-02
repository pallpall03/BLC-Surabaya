"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import {
  CheckCircle2,
  Send,
  MapPin,
  UserRound,
  CalendarDays,
  Clock3,
} from "lucide-react";

import {
  kirimBukuTamu,
  ambilOpsiBukuTamu,
  type FormTamu,
} from "@/app/administrator/buku_tamu/data";

// BAGIAN TIPE DATA OPSI
type OpsiBukuTamu = Awaited<
  ReturnType<typeof ambilOpsiBukuTamu>
>;

// BAGIAN FUNGSI MENAMPILKAN NAMA SESI
function getSesiLabel(sesi: unknown): string {
  if (!sesi || typeof sesi !== "object") {
    return "Sesi kunjungan";
  }

  const data = sesi as Record<string, unknown>;

  const kemungkinanNama = [
    data.nama,
    data.nama_sesi,
    data.label,
    data.jam,
    data.waktu,
    data.jam_mulai && data.jam_selesai
      ? `${data.jam_mulai} - ${data.jam_selesai}`
      : undefined,
    data.waktu_mulai && data.waktu_selesai
      ? `${data.waktu_mulai} - ${data.waktu_selesai}`
      : undefined,
  ];

  const label = kemungkinanNama.find(
    (item) => typeof item === "string" && item.trim() !== ""
  );

  return typeof label === "string" ? label : "Sesi kunjungan";
}

export default function BukuTamuPage() {
  // BAGIAN STATE DATA
  const [opsi, setOpsi] = useState<OpsiBukuTamu | null>(null);
  const [memuatOpsi, setMemuatOpsi] = useState(true);
  const [proses, setProses] = useState(false);
  const [berhasil, setBerhasil] = useState(false);
  const [error, setError] = useState("");

  // BAGIAN STATE FORM
  const [form, setForm] = useState<FormTamu>({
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
  });

  // BAGIAN MENGAMBIL DATA PILIHAN
  useEffect(() => {
    async function muatOpsi() {
      try {
        const hasil = await ambilOpsiBukuTamu();
        setOpsi(hasil);
      } catch (err) {
        console.error("Gagal mengambil opsi buku tamu:", err);
        setError("Data lokasi dan sesi belum dapat dimuat.");
      } finally {
        setMemuatOpsi(false);
      }
    }

    muatOpsi();
  }, []);

  // BAGIAN MENGUBAH INPUT FORM
  function handleChange(
    e: ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) {
    const { name, value } = e.target;

    setForm((sebelumnya) => ({
      ...sebelumnya,
      [name]:
        name === "lokasi_blc_id" || name === "sesi_id"
          ? value
            ? Number(value)
            : undefined
          : value,
    }));
  }

  // BAGIAN MENGIRIM FORM
  async function handleKirim(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setError("");
    setBerhasil(false);

    if (!form.nama.trim()) {
      setError("Nama lengkap wajib diisi.");
      return;
    }

    if (!/^\d{16}$/.test(form.nik.trim())) {
      setError("NIK wajib diisi 16 digit angka.");
      return;
    }

    if (!form.kecamatan.trim()) {
      setError("Kecamatan wajib diisi.");
      return;
    }

    if (!form.kelurahan.trim()) {
      setError("Kelurahan wajib diisi.");
      return;
    }

    if (!form.pesan.trim()) {
      setError("Keperluan kunjungan wajib diisi.");
      return;
    }

    if (form.email && !/^\S+@\S+\.\S+$/.test(form.email)) {
      setError("Format email belum benar.");
      return;
    }

    if (!form.lokasi_blc_id) {
      setError("Silakan pilih lokasi BLC terlebih dahulu.");
      return;
    }

    if (!form.sesi_id) {
      setError("Silakan pilih sesi kunjungan.");
      return;
    }

    setProses(true);

    try {
      await kirimBukuTamu({
        ...form,
        nama: form.nama.trim(),
        nik: form.nik.trim(),
        instansi: form.instansi.trim(),
        email: form.email.trim(),
        telepon: form.telepon.trim(),
        pesan: form.pesan.trim(),
        alamat: form.alamat?.trim(),
        kecamatan: form.kecamatan.trim(),
        kelurahan: form.kelurahan.trim(),
      });

      setBerhasil(true);

      setForm({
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
      });
    } catch (err) {
      console.error("Gagal mengirim buku tamu:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan saat mengirim data kunjungan."
      );
    } finally {
      setProses(false);
    }
  }

  // BAGIAN TAMPILAN HALAMAN
  return (
    <main className="min-h-screen bg-gray-50 py-12">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">

        {/* BAGIAN HEADER HALAMAN */}
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-yellow-400 text-gray-900">
            <UserRound size={32} />
          </div>

          <h1 className="text-3xl font-bold text-gray-900">
            Buku Tamu BLC Surabaya
          </h1>

          <p className="mt-3 text-gray-600">
            Silakan isi formulir berikut untuk mencatat kunjungan
            Anda di BLC Surabaya.
          </p>
        </div>

        {/* BAGIAN NOTIFIKASI BERHASIL */}
        {berhasil && (
          <div className="mb-6 flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-green-800">
            <CheckCircle2 className="mt-0.5 shrink-0" size={22} />

            <div>
              <p className="font-semibold">
                Kunjungan berhasil dicatat!
              </p>

              <p className="mt-1 text-sm">
                Terima kasih telah berkunjung ke BLC Surabaya.
              </p>
            </div>
          </div>
        )}

        {/* BAGIAN NOTIFIKASI ERROR */}
        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* BAGIAN FORM BUKU TAMU */}
        <form
          onSubmit={handleKirim}
          className="space-y-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8"
        >
          {/* BAGIAN IDENTITAS PENGUNJUNG */}
          <div>
            <h2 className="mb-5 flex items-center gap-2 text-lg font-bold text-gray-900">
              <UserRound size={20} />
              Identitas Pengunjung
            </h2>

            <div className="space-y-4">
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Nama Lengkap <span className="text-red-500">*</span>
                </label>

                <input
                  type="text"
                  name="nama"
                  value={form.nama}
                  onChange={handleChange}
                  required
                  placeholder="Masukkan nama lengkap"
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-yellow-400 focus:ring-2 focus:ring-yellow-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  NIK <span className="text-red-500">*</span>
                </label>

                <input
                  type="text"
                  name="nik"
                  inputMode="numeric"
                  maxLength={16}
                  minLength={16}
                  pattern="\d{16}"
                  value={form.nik}
                  onChange={(e) => {
                    const digits = e.target.value.replace(/\D/g, "").slice(0, 16);
                    setForm((sebelumnya) => ({ ...sebelumnya, nik: digits }));
                  }}
                  required
                  placeholder="Masukkan 16 digit NIK"
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-yellow-400 focus:ring-2 focus:ring-yellow-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Instansi / Asal
                </label>

                <input
                  type="text"
                  name="instansi"
                  value={form.instansi}
                  onChange={handleChange}
                  placeholder="Masukkan instansi atau asal"
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-yellow-400 focus:ring-2 focus:ring-yellow-100"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Email
                  </label>

                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="nama@email.com"
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-yellow-400 focus:ring-2 focus:ring-yellow-100"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Nomor Telepon
                  </label>

                  <input
                    type="tel"
                    name="telepon"
                    value={form.telepon}
                    onChange={handleChange}
                    placeholder="08xxxxxxxxxx"
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-yellow-400 focus:ring-2 focus:ring-yellow-100"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Jenis Kelamin
                </label>

                <select
                  name="jenis_kelamin"
                  value={form.jenis_kelamin ?? ""}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 outline-none focus:border-yellow-400 focus:ring-2 focus:ring-yellow-100"
                >
                  <option value="">Pilih jenis kelamin</option>
                  <option value="L">Laki-laki</option>
                  <option value="P">Perempuan</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Tanggal Lahir
                </label>

                <input
                  type="date"
                  name="tanggal_lahir"
                  value={form.tanggal_lahir ?? ""}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-yellow-400 focus:ring-2 focus:ring-yellow-100"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Alamat
                </label>

                <textarea
                  name="alamat"
                  value={form.alamat ?? ""}
                  onChange={handleChange}
                  rows={2}
                  placeholder="Masukkan alamat"
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-yellow-400 focus:ring-2 focus:ring-yellow-100"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Kecamatan <span className="text-red-500">*</span>
                  </label>

                  <input
                    type="text"
                    name="kecamatan"
                    value={form.kecamatan}
                    onChange={handleChange}
                    required
                    placeholder="Masukkan kecamatan"
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-yellow-400 focus:ring-2 focus:ring-yellow-100"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-700">
                    Kelurahan <span className="text-red-500">*</span>
                  </label>

                  <input
                    type="text"
                    name="kelurahan"
                    value={form.kelurahan}
                    onChange={handleChange}
                    required
                    placeholder="Masukkan kelurahan"
                    className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-yellow-400 focus:ring-2 focus:ring-yellow-100"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="border-t border-gray-100" />

          {/* BAGIAN INFORMASI KUNJUNGAN */}
          <div>
            <h2 className="mb-5 flex items-center gap-2 text-lg font-bold text-gray-900">
              <MapPin size={20} />
              Informasi Kunjungan
            </h2>

            <div className="space-y-4">
              {/* PILIH LOKASI BLC */}
              <div>
                <label className="mb-2 flex items-center gap-2 text-sm font-medium text-gray-700">
                  <MapPin size={16} />
                  Lokasi BLC <span className="text-red-500">*</span>
                </label>

                <select
                  name="lokasi_blc_id"
                  value={form.lokasi_blc_id ?? ""}
                  onChange={handleChange}
                  required
                  disabled={memuatOpsi}
                  className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 outline-none focus:border-yellow-400 focus:ring-2 focus:ring-yellow-100"
                >
                  <option value="">
                    {memuatOpsi ? "Memuat lokasi..." : "Pilih lokasi BLC"}
                  </option>

                  {opsi?.blc?.map((lokasi) => (
                    <option key={lokasi.id} value={lokasi.id}>
                      {lokasi.nama}
                    </option>
                  ))}
                </select>
              </div>

              {/* PILIH SESI KUNJUNGAN */}
              <div>
                <label className="mb-2 flex items-center gap-2 text-sm font-medium text-gray-700">
                  <Clock3 size={16} />
                  Sesi Kunjungan <span className="text-red-500">*</span>
                </label>

                <select
                  name="sesi_id"
                  value={form.sesi_id ?? ""}
                  onChange={handleChange}
                  required
                  disabled={memuatOpsi}
                  className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 outline-none focus:border-yellow-400 focus:ring-2 focus:ring-yellow-100"
                >
                  <option value="">
                    {memuatOpsi
                      ? "Memuat sesi..."
                      : "Pilih sesi kunjungan"}
                  </option>

                  {opsi?.sesi?.map((sesi) => (
                    <option key={sesi.id} value={sesi.id}>
                      {getSesiLabel(sesi)}
                    </option>
                  ))}
                </select>
              </div>

              {/* KATEGORI PENGUNJUNG */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Kategori Pengunjung
                </label>

                <select
                  name="kategori"
                  value={form.kategori ?? ""}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 outline-none focus:border-yellow-400 focus:ring-2 focus:ring-yellow-100"
                >
                  <option value="">Pilih kategori</option>
                  {opsi?.kategori?.map((kategori) => (
                    <option key={kategori} value={kategori}>
                      {kategori}
                    </option>
                  ))}
                </select>
              </div>

              {/* KEPERLUAN KUNJUNGAN */}
              <div>
                <label className="mb-2 flex items-center gap-2 text-sm font-medium text-gray-700">
                  <CalendarDays size={16} />
                  Keperluan Kunjungan
                  <span className="text-red-500">*</span>
                </label>

                <textarea
                  name="pesan"
                  value={form.pesan}
                  onChange={handleChange}
                  required
                  rows={3}
                  placeholder="Tuliskan keperluan kunjungan Anda"
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-yellow-400 focus:ring-2 focus:ring-yellow-100"
                />
              </div>
            </div>
          </div>

          {/* BAGIAN TOMBOL KIRIM */}
          <button
            type="submit"
            disabled={proses || memuatOpsi}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-yellow-400 px-5 py-3 font-semibold text-gray-900 transition hover:bg-yellow-500 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {proses ? (
              "Mengirim data..."
            ) : (
              <>
                <Send size={18} />
                Kirim Data Kunjungan
              </>
            )}
          </button>

          <p className="text-center text-xs text-gray-500">
            Data kunjungan akan dicatat pada sistem Buku Tamu BLC Surabaya.
          </p>
        </form>
      </div>
    </main>
  );
}
