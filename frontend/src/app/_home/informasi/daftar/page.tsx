
"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  User,
  Building2,
  CalendarDays,
  MapPin,
  BookOpen,
  Clock,
  CheckCircle2,
  ClipboardList,
} from "lucide-react";

// =====================================================
// TIPE DATA FORMULIR
// =====================================================

type FormPendaftaran = {
  nama: string;
  nik: string;
  tempatLahir: string;
  tanggalLahir: string;
  jenisKelamin: string;
  noHp: string;
  email: string;
  instansi: string;
  pekerjaan: string;
  alamat: string;
  setujuData: boolean;
  setujuJadwal: boolean;
};

// =====================================================
// KOMPONEN HALAMAN PENDAFTARAN
// =====================================================

export default function DaftarPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // -----------------------------------------------------
  // MENGAMBIL DATA JADWAL DARI HALAMAN PILIH TEMPAT
  // -----------------------------------------------------

  const lokasiId = searchParams.get("lokasi_id") || "";
  const lokasi = searchParams.get("lokasi") || "";
  const materiId = searchParams.get("materi_id") || "";
  const materi = searchParams.get("materi") || "";
  const tanggal = searchParams.get("tanggal") || "";
  const jadwalId = searchParams.get("jadwal_id") || "";
  const jam = searchParams.get("jam") || "";

  // -----------------------------------------------------
  // STATE FORMULIR
  // -----------------------------------------------------

  const [form, setForm] = useState<FormPendaftaran>({
    nama: "",
    nik: "",
    tempatLahir: "",
    tanggalLahir: "",
    jenisKelamin: "",
    noHp: "",
    email: "",
    instansi: "",
    pekerjaan: "",
    alamat: "",
    setujuData: false,
    setujuJadwal: false,
  });

  const [pesan, setPesan] = useState("");
  const [loading, setLoading] = useState(false);

  // -----------------------------------------------------
  // CEK APAKAH PESERTA SUDAH MEMILIH JADWAL
  // -----------------------------------------------------

  useEffect(() => {
    if (
      !lokasiId ||
      !lokasi ||
      !materiId ||
      !materi ||
      !tanggal ||
      !jadwalId ||
      !jam
    ) {
      router.replace("/informasi/daftar");
    }
  }, [
    lokasiId,
    lokasi,
    materiId,
    materi,
    tanggal,
    jadwalId,
    jam,
    router,
  ]);

  // -----------------------------------------------------
  // MENGUBAH NILAI INPUT FORM
  // -----------------------------------------------------

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    const { name, value, type } = e.target;

    if (type === "checkbox") {
      const checked = (e.target as HTMLInputElement).checked;

      setForm((prev) => ({
        ...prev,
        [name]: checked,
      }));

      return;
    }

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // -----------------------------------------------------
  // FORMAT TANGGAL PELATIHAN
  // -----------------------------------------------------

  const tanggalPelatihan = tanggal
    ? new Date(`${tanggal}T00:00:00`).toLocaleDateString("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : "-";

  // -----------------------------------------------------
  // PROSES KIRIM FORMULIR
  // -----------------------------------------------------

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setPesan("");

    if (!form.setujuData || !form.setujuJadwal) {
      setPesan("Silakan centang kedua persetujuan terlebih dahulu.");
      return;
    }

    if (form.noHp.replace(/\D/g, "").length < 10) {
      setPesan("Nomor HP/WhatsApp minimal 10 angka.");
      return;
    }

    setLoading(true);

    try {
      // Pengiriman ke API belum diaktifkan.
      // Data belum disimpan ke database.

      setPesan(
        "Formulir berhasil diperiksa. Pengiriman pendaftaran belum diaktifkan karena belum terhubung ke API."
      );
    } finally {
      setLoading(false);
    }
  };

  // -----------------------------------------------------
  // TAMPILAN LOADING JIKA JADWAL BELUM TERSEDIA
  // -----------------------------------------------------

  if (
    !lokasiId ||
    !lokasi ||
    !materiId ||
    !materi ||
    !tanggal ||
    !jadwalId ||
    !jam
  ) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gray-50">
        <p className="text-sm text-gray-500">
          Memeriksa pilihan jadwal...
        </p>
      </main>
    );
  }

  // =====================================================
  // TAMPILAN UTAMA FORMULIR
  // =====================================================

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-10">
      <div className="mx-auto max-w-4xl">

        {/* TOMBOL KEMBALI */}
        <button
          type="button"
          onClick={() => router.push("/informasi/daftar")}
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-gray-600 transition hover:text-blue-600"
        >
          <ArrowLeft size={18} />
          Kembali ke pilihan jadwal
        </button>

        {/* HEADER HALAMAN */}
        <div className="mb-8">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
            <ClipboardList size={25} />
          </div>

          <h1 className="text-2xl font-bold text-gray-900 md:text-3xl">
            Formulir Pendaftaran Pelatihan
          </h1>

          <p className="mt-2 text-sm leading-relaxed text-gray-500">
            Lengkapi data diri Anda untuk mengikuti pelatihan di
            Balai Literasi dan Komunikasi (BLC) Surabaya.
          </p>
        </div>

        <p role="status" className="mb-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          Ini adalah contoh formulir. Jangan masukkan data pribadi; pendaftaran belum terhubung ke sistem dan data tidak disimpan.
        </p>

        <form onSubmit={handleSubmit} className="space-y-6">

          {/* ==========================================
              BAGIAN 1: DATA DIRI PESERTA
          ========================================== */}

          <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm md:p-7">
            <div className="mb-6 flex items-center gap-3 border-b border-gray-100 pb-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                <User size={21} />
              </div>

              <div>
                <h2 className="font-bold text-gray-900">
                  Data Diri Peserta
                </h2>
                <p className="text-xs text-gray-500">
                  Masukkan identitas diri Anda
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

              {/* NAMA LENGKAP */}
              <div className="md:col-span-2">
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
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              {/* NIK */}
              <div className="md:col-span-2">
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  NIK
                  <span className="ml-1 text-xs font-normal text-gray-400">
                    (Opsional)
                  </span>
                </label>

                <input
                  type="text"
                  name="nik"
                  value={form.nik}
                  onChange={handleChange}
                  inputMode="numeric"
                  maxLength={16}
                  placeholder="Masukkan 16 digit NIK"
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              {/* TEMPAT LAHIR */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Tempat Lahir
                </label>

                <input
                  type="text"
                  name="tempatLahir"
                  value={form.tempatLahir}
                  onChange={handleChange}
                  placeholder="Contoh: Surabaya"
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              {/* TANGGAL LAHIR */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Tanggal Lahir
                </label>

                <input
                  type="date"
                  name="tanggalLahir"
                  value={form.tanggalLahir}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              {/* JENIS KELAMIN */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Jenis Kelamin <span className="text-red-500">*</span>
                </label>

                <select
                  name="jenisKelamin"
                  value={form.jenisKelamin}
                  onChange={handleChange}
                  required
                  className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                >
                  <option value="">Pilih jenis kelamin</option>
                  <option value="Laki-laki">Laki-laki</option>
                  <option value="Perempuan">Perempuan</option>
                </select>
              </div>

              {/* NOMOR HP */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Nomor HP / WhatsApp{" "}
                  <span className="text-red-500">*</span>
                </label>

                <input
                  type="tel"
                  name="noHp"
                  value={form.noHp}
                  onChange={handleChange}
                  required
                  inputMode="numeric"
                  placeholder="Contoh: 081234567890"
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              {/* EMAIL */}
              <div className="md:col-span-2">
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Email <span className="text-red-500">*</span>
                </label>

                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  required
                  placeholder="nama@email.com"
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>
            </div>
          </section>

          {/* ==========================================
              BAGIAN 2: DATA INSTANSI
          ========================================== */}

          <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm md:p-7">
            <div className="mb-6 flex items-center gap-3 border-b border-gray-100 pb-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-50 text-purple-600">
                <Building2 size={21} />
              </div>

              <div>
                <h2 className="font-bold text-gray-900">
                  Data Instansi
                </h2>
                <p className="text-xs text-gray-500">
                  Informasi pekerjaan atau asal instansi
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">

              {/* ASAL INSTANSI */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Asal Instansi
                  <span className="ml-1 text-xs font-normal text-gray-400">
                    (Opsional)
                  </span>
                </label>

                <input
                  type="text"
                  name="instansi"
                  value={form.instansi}
                  onChange={handleChange}
                  placeholder="Nama sekolah, kampus, atau instansi"
                  className="w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              {/* PEKERJAAN */}
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Pekerjaan / Status
                </label>

                <select
                  name="pekerjaan"
                  value={form.pekerjaan}
                  onChange={handleChange}
                  className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                >
                  <option value="">Pilih pekerjaan / status</option>
                  <option value="Pelajar">Pelajar</option>
                  <option value="Mahasiswa">Mahasiswa</option>
                  <option value="PNS">PNS</option>
                  <option value="Pegawai Swasta">Pegawai Swasta</option>
                  <option value="Wiraswasta">Wiraswasta</option>
                  <option value="Umum">Umum</option>
                  <option value="Lainnya">Lainnya</option>
                </select>
              </div>

              {/* ALAMAT DOMISILI */}
              <div className="md:col-span-2">
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Alamat Domisili <span className="text-red-500">*</span>
                </label>

                <textarea
                  name="alamat"
                  value={form.alamat}
                  onChange={handleChange}
                  required
                  rows={3}
                  placeholder="Masukkan alamat domisili lengkap"
                  className="w-full resize-none rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>
            </div>
          </section>

          {/* ==========================================
              BAGIAN 3: INFORMASI JADWAL PELATIHAN
          ========================================== */}

          <section className="rounded-2xl border border-blue-100 bg-white p-5 shadow-sm md:p-7">
            <div className="mb-5 flex items-center gap-3 border-b border-gray-100 pb-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                <CalendarDays size={21} />
              </div>

              <div>
                <h2 className="font-bold text-gray-900">
                  Informasi Pelatihan
                </h2>
                <p className="text-xs text-gray-500">
                  Jadwal yang sudah Anda pilih
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

              {/* LOKASI */}
              <div className="rounded-xl bg-gray-50 p-4">
                <div className="mb-2 flex items-center gap-2 text-gray-500">
                  <MapPin size={17} />
                  <span className="text-xs">Lokasi BLC</span>
                </div>

                <p className="font-semibold text-gray-900">
                  {lokasi}
                </p>
              </div>

              {/* MATERI */}
              <div className="rounded-xl bg-gray-50 p-4">
                <div className="mb-2 flex items-center gap-2 text-gray-500">
                  <BookOpen size={17} />
                  <span className="text-xs">Materi Pelatihan</span>
                </div>

                <p className="font-semibold text-gray-900">
                  {materi}
                </p>
              </div>

              {/* TANGGAL */}
              <div className="rounded-xl bg-gray-50 p-4">
                <div className="mb-2 flex items-center gap-2 text-gray-500">
                  <CalendarDays size={17} />
                  <span className="text-xs">Tanggal Pelatihan</span>
                </div>

                <p className="font-semibold text-gray-900">
                  {tanggalPelatihan}
                </p>
              </div>

              {/* JAM */}
              <div className="rounded-xl bg-gray-50 p-4">
                <div className="mb-2 flex items-center gap-2 text-gray-500">
                  <Clock size={17} />
                  <span className="text-xs">Jam Pelatihan</span>
                </div>

                <p className="font-semibold text-gray-900">
                  {jam}
                </p>
              </div>
            </div>

            <p className="mt-4 text-xs text-gray-500">
              Jika ingin mengubah jadwal, silakan kembali ke halaman
              pilihan lokasi dan jadwal pelatihan.
            </p>
          </section>

          {/* ==========================================
              BAGIAN 4: PERSETUJUAN
          ========================================== */}

          <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm md:p-7">
            <h2 className="mb-4 font-bold text-gray-900">
              Persetujuan Peserta
            </h2>

            <div className="space-y-4">
              <label className="flex cursor-pointer items-start gap-3 text-sm text-gray-600">
                <input
                  type="checkbox"
                  name="setujuData"
                  checked={form.setujuData}
                  onChange={handleChange}
                  className="mt-1 h-4 w-4 accent-blue-600"
                />

                <span>
                  Saya menyatakan bahwa seluruh data yang saya isi
                  adalah benar dan dapat dipertanggungjawabkan.
                </span>
              </label>

              <label className="flex cursor-pointer items-start gap-3 text-sm text-gray-600">
                <input
                  type="checkbox"
                  name="setujuJadwal"
                  checked={form.setujuJadwal}
                  onChange={handleChange}
                  className="mt-1 h-4 w-4 accent-blue-600"
                />

                <span>
                  Saya bersedia mengikuti pelatihan sesuai lokasi,
                  materi, tanggal, dan jam yang telah dipilih.
                </span>
              </label>
            </div>
          </section>

          {/* ==========================================
              PESAN VALIDASI
          ========================================== */}

          {pesan && (
            <div
              className={`rounded-xl border p-4 text-sm ${
                pesan.startsWith("Formulir berhasil")
                  ? "border-green-200 bg-green-50 text-green-700"
                  : "border-red-200 bg-red-50 text-red-700"
              }`}
            >
              {pesan}
            </div>
          )}

          {/* ==========================================
              TOMBOL AKSI FORMULIR
          ========================================== */}

          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
            <button
              type="button"
              onClick={() => router.push("/informasi/daftar")}
              className="rounded-lg border border-gray-300 bg-white px-6 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
            >
              Ubah Jadwal
            </button>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-7 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <CheckCircle2 size={18} />
              {loading ? "Memeriksa..." : "Kirim Pendaftaran"}
            </button>
          </div>

          <p className="text-center text-xs text-gray-400">
            Tanda (*) menunjukkan kolom yang wajib diisi.
          </p>
        </form>
      </div>
    </main>
  );
}
