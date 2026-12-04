"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  Clock3,
  Loader2,
  MapPin,
  User,
  UserRound,
} from "lucide-react";
import { AuthError, daftar as daftarAkun, simpanUserTampilan } from "@/lib/auth";
import {
  ambilKelasTerbuka,
  ambilSesiAkun,
  daftarKelas,
  formatTanggal,
  formatWaktu,
  PendaftaranError,
  type KelasTerbuka,
  type SesiAkun,
} from "@/lib/pendaftaran";

// Formulir pendaftaran peserta ke satu kelas.
// - Belum punya akun: akun peserta dibuat dulu (POST /auth/register), lalu mendaftar ke kelas.
// - Sudah login sebagai peserta: data akun terisi otomatis, cukup melengkapi data diri.
// Peserta lalu muncul di Daftar Peserta instruktur dengan status "menunggu" sampai divalidasi.

const inputClass =
  "w-full rounded-lg border border-gray-300 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100";
const labelClass = "mb-2 block text-sm font-medium text-gray-700";

type Form = {
  name: string;
  nik: string;
  email: string;
  password: string;
  password_confirmation: string;
  gender: "" | "L" | "P";
  phone: string;
  tanggal_lahir: string;
  alamat: string;
  domisili: "surabaya" | "luar";
  kecamatan: string;
  kelurahan: string;
  kecamatan_lain: string;
  kelurahan_lain: string;
  setuju: boolean;
};

// Sama dengan aturan backend: 10-15 angka, boleh diawali "+" (maksimal 15 angka tanpa "+").
function bersihkanTelepon(nilai: string): string {
  const plus = nilai.trimStart().startsWith("+") ? "+" : "";
  return plus + nilai.replace(/\D/g, "").slice(0, 15);
}

const formAwal: Form = {
  name: "",
  nik: "",
  email: "",
  password: "",
  password_confirmation: "",
  gender: "",
  phone: "",
  tanggal_lahir: "",
  alamat: "",
  domisili: "surabaya",
  kecamatan: "",
  kelurahan: "",
  kecamatan_lain: "",
  kelurahan_lain: "",
  setuju: false,
};

export default function DaftarPage() {
  const router = useRouter();
  const kelasId = Number(useSearchParams().get("kelas_id") ?? "");

  const [kelas, setKelas] = useState<KelasTerbuka | null>(null);
  const [akun, setAkun] = useState<SesiAkun | null>(null);
  const [siap, setSiap] = useState(false);
  const [galatMuat, setGalatMuat] = useState("");

  const [form, setForm] = useState<Form>(formAwal);
  const [kirim, setKirim] = useState(false);
  const [pesan, setPesan] = useState("");
  const [perluMasuk, setPerluMasuk] = useState(false);
  const [berhasil, setBerhasil] = useState<{ pesan: string; langsungMasuk: boolean } | null>(null);

  useEffect(() => {
    if (!Number.isInteger(kelasId) || kelasId <= 0) {
      setGalatMuat("Kelas tidak terbaca dari alamat halaman. Silakan pilih kelas lagi.");
      setSiap(true);
      return;
    }

    let batal = false;
    void (async () => {
      try {
        // Gagal membaca sesi akun tidak boleh memblokir form: anggap belum login.
        const [kelasRes, sesi] = await Promise.all([ambilKelasTerbuka(), ambilSesiAkun().catch(() => null)]);
        if (batal) return;

        const dipilih = kelasRes.data.find((k) => k.id === kelasId) ?? null;
        if (dipilih === null) {
          setGalatMuat(`Kelas dengan ID ${kelasId} tidak ditemukan di daftar kelas yang dibuka, atau pendaftarannya sudah ditutup.`);
          return;
        }
        setKelas(dipilih);
        setAkun(sesi);
      } catch (e) {
        if (!batal) setGalatMuat(e instanceof Error ? e.message : "Gagal memuat data kelas.");
      } finally {
        if (!batal) setSiap(true);
      }
    })();

    return () => {
      batal = true;
    };
  }, [kelasId, router]);
  
  const ubah = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, type, value } = e.target;
    const nilai =
      type === "checkbox"
        ? (e.target as HTMLInputElement).checked
        : name === "nik"
          ? value.replace(/\D/g, "").slice(0, 16)
          : name === "phone"
            ? bersihkanTelepon(value)
            : value;
    setForm((f) => ({ ...f, [name]: nilai }));
  };

  const kirimForm = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setPesan("");
    setPerluMasuk(false);

    if (!form.setuju) {
      setPesan("Silakan centang persetujuan data terlebih dahulu.");
      return;
    }
    if (form.phone.replace(/\D/g, "").length < 10) {
      setPesan("Nomor HP/WhatsApp harus 10-15 angka.");
      return;
    }
    if (form.gender === "") {
      setPesan("Pilih jenis kelamin.");
      return;
    }
    if (kelas === null) return;

    setKirim(true);
    try {
      let sesi = akun;

      // Belum punya akun: buat akun peserta dulu. Setelah berhasil, pengguna otomatis login.
      if (sesi === null) {
        try {
          const hasil = await daftarAkun({
            name: form.name.trim(),
            nik: form.nik,
            email: form.email.trim(),
            password: form.password,
            password_confirmation: form.password_confirmation,
          });
          simpanUserTampilan(hasil.user);
          sesi = hasil.user as SesiAkun;
          setAkun(sesi);
        } catch (galat) {
          const teks = galat instanceof AuthError ? galat.message : "Koneksi ke server gagal.";
          setPesan(teks);
          setPerluMasuk(/terdaftar/i.test(teks));
          return;
        }
      }

      const hasil = await daftarKelas({
        kelas_id: kelas.id,
        gender: form.gender,
        phone: form.phone,
        tanggal_lahir: form.tanggal_lahir,
        alamat: form.alamat.trim(),
        is_surabaya: form.domisili === "surabaya",
        ...(form.domisili === "surabaya"
          ? { kecamatan: form.kecamatan.trim(), kelurahan: form.kelurahan.trim() }
          : { kecamatan_lain: form.kecamatan_lain.trim(), kelurahan_lain: form.kelurahan_lain.trim() }),
      });

      setBerhasil({ pesan: hasil.message, langsungMasuk: hasil.data.status === "diterima" });
    } catch (galat) {
      setPesan(galat instanceof PendaftaranError || galat instanceof Error ? galat.message : "Pendaftaran gagal.");
    } finally {
      setKirim(false);
    }
  };

  if (!siap) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gray-50">
        <p role="status" className="flex items-center gap-3 text-sm text-gray-500">
          <Loader2 className="animate-spin" size={18} /> Memeriksa pilihan kelas...
        </p>
      </main>
    );
  }

  if (galatMuat || kelas === null) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-gray-50 px-4 text-center">
        <p role="alert" className="text-sm text-red-700">{galatMuat || "Kelas tidak ditemukan."}</p>
        <Link href="/informasi/pilih-tempat" className="text-sm font-semibold text-blue-600 underline">
          Kembali ke pilihan kelas
        </Link>
      </main>
    );
  }

  if (berhasil) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gray-50 px-4 py-10">
        <div className="w-full max-w-lg rounded-2xl border border-green-200 bg-white p-8 text-center shadow-sm">
          <CheckCircle2 size={48} className="mx-auto text-green-600" />
          <h1 className="mt-4 text-xl font-bold text-gray-900">
            {berhasil.langsungMasuk ? "Anda sudah masuk kelas" : "Pendaftaran terkirim"}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-gray-600">{berhasil.pesan}</p>
          <p className="mt-1 text-sm text-gray-500">
            Kelas: <b>{kelas.nama_kelas}</b> — {kelas.lokasi}
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Link
              href="/peserta/pendaftaran"
              className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
            >
              Lihat status pendaftaran
            </Link>
            <Link
              href="/informasi/pilih-tempat"
              className="rounded-xl border border-gray-300 px-5 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50"
            >
              Daftar kelas lain
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const bukanPeserta = akun !== null && akun.role?.slug !== "peserta";

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-10">
      <div className="mx-auto max-w-4xl">
        <button
          type="button"
          onClick={() => router.push("/informasi/pilih-tempat")}
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-gray-600 transition hover:text-blue-600"
        >
          <ArrowLeft size={18} /> Kembali ke pilihan kelas
        </button>

        <div className="mb-8">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
            <ClipboardList size={25} />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 md:text-3xl">Formulir Pendaftaran Peserta</h1>
          <p className="mt-2 text-sm leading-relaxed text-gray-500">
            Lengkapi data diri Anda. Setelah dikirim, instruktur akan memvalidasi data Anda sebelum Anda masuk ke kelas.
          </p>
        </div>

        {/* RINGKASAN KELAS */}
        <section className="mb-6 rounded-2xl border border-blue-100 bg-blue-50 p-5">
          <h2 className="font-bold text-gray-900">{kelas.nama_kelas}</h2>
          <dl className="mt-3 grid grid-cols-1 gap-2 text-sm text-gray-700 sm:grid-cols-2">
            <div className="flex items-center gap-2"><BookOpen size={16} className="text-blue-600" /><dd>{kelas.materi}</dd></div>
            <div className="flex items-center gap-2"><UserRound size={16} className="text-blue-600" /><dd>Instruktur: {kelas.instruktur}</dd></div>
            <div className="flex items-start gap-2 sm:col-span-2">
              <MapPin size={16} className="mt-0.5 shrink-0 text-blue-600" />
              <dd>{kelas.lokasi}{kelas.alamat ? ` — ${kelas.alamat}` : ""}</dd>
            </div>
          </dl>
          <ul className="mt-3 space-y-1 text-xs text-gray-600">
            {kelas.jadwal.map((j) => (
              <li key={`${j.tanggal}-${j.waktu}`} className="flex items-center gap-2">
                <CalendarDays size={13} /> {formatTanggal(j.tanggal)}
                <Clock3 size={13} /> {formatWaktu(j.waktu)}
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs font-semibold text-blue-700">
            Sisa {kelas.sisa} dari {kelas.kapasitas} kursi
          </p>
        </section>

        {bukanPeserta && (
          <p role="alert" className="mb-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
            Anda masuk sebagai {akun?.role?.name ?? "pengguna lain"}. Pendaftaran peserta hanya untuk akun peserta;
            keluar dulu atau gunakan akun peserta.
          </p>
        )}

        {pesan && (
          <p role="alert" className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {pesan}
            {perluMasuk && (
              <>
                {" "}
                <Link href="/login" className="font-semibold underline">Masuk dengan akun Anda</Link>
              </>
            )}
          </p>
        )}

        <form onSubmit={kirimForm} className="space-y-6">
          {/* AKUN */}
          <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm md:p-7">
            <div className="mb-6 flex items-center gap-3 border-b border-gray-100 pb-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-600"><User size={21} /></div>
              <div>
                <h2 className="font-bold text-gray-900">{akun ? "Akun Peserta" : "Buat Akun Peserta"}</h2>
                <p className="text-xs text-gray-500">
                  {akun ? "Data diambil dari akun Anda." : "Akun dipakai untuk masuk dan memantau status pendaftaran."}
                </p>
              </div>
            </div>

            {akun ? (
              <dl className="grid grid-cols-1 gap-4 text-sm md:grid-cols-3">
                <div><dt className="text-xs text-gray-500">Nama</dt><dd className="font-semibold text-gray-900">{akun.name}</dd></div>
                <div><dt className="text-xs text-gray-500">NIK</dt><dd className="font-semibold text-gray-900">{akun.nik ?? "-"}</dd></div>
                <div><dt className="text-xs text-gray-500">Email</dt><dd className="font-semibold text-gray-900">{akun.email ?? "-"}</dd></div>
              </dl>
            ) : (
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <div className="md:col-span-2">
                  <label htmlFor="name" className={labelClass}>Nama Lengkap <span className="text-red-500">*</span></label>
                  <input id="name" name="name" value={form.name} onChange={ubah} required autoComplete="name" className={inputClass} />
                </div>
                <div>
                  <label htmlFor="nik" className={labelClass}>NIK (16 digit) <span className="text-red-500">*</span></label>
                  <input id="nik" name="nik" value={form.nik} onChange={ubah} required inputMode="numeric" pattern="[0-9]{16}" title="NIK harus 16 digit angka" autoComplete="off" className={inputClass} />
                </div>
                <div>
                  <label htmlFor="email" className={labelClass}>Email <span className="text-red-500">*</span></label>
                  <input id="email" type="email" name="email" value={form.email} onChange={ubah} required autoComplete="email" className={inputClass} />
                </div>
                <div>
                  <label htmlFor="password" className={labelClass}>Password (8–12 karakter) <span className="text-red-500">*</span></label>
                  <input id="password" type="password" name="password" value={form.password} onChange={ubah} required minLength={8} maxLength={12} autoComplete="new-password" className={inputClass} />
                </div>
                <div>
                  <label htmlFor="password_confirmation" className={labelClass}>Konfirmasi Password <span className="text-red-500">*</span></label>
                  <input id="password_confirmation" type="password" name="password_confirmation" value={form.password_confirmation} onChange={ubah} required maxLength={12} autoComplete="new-password" className={inputClass} />
                </div>
                <p className="text-xs text-gray-500 md:col-span-2">
                  Sudah punya akun? <Link href="/login" className="font-semibold text-blue-600 underline">Masuk dulu</Link>, lalu kembali ke halaman ini.
                </p>
              </div>
            )}
          </section>

          {/* DATA DIRI */}
          <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm md:p-7">
            <div className="mb-6 flex items-center gap-3 border-b border-gray-100 pb-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-50 text-purple-600"><ClipboardList size={21} /></div>
              <div>
                <h2 className="font-bold text-gray-900">Data Diri Peserta</h2>
                <p className="text-xs text-gray-500">Data ini akan diperiksa instruktur saat validasi.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              <div>
                <label htmlFor="gender" className={labelClass}>Jenis Kelamin <span className="text-red-500">*</span></label>
                <select id="gender" name="gender" value={form.gender} onChange={ubah} required className={`${inputClass} bg-white`}>
                  <option value="">Pilih jenis kelamin</option>
                  <option value="L">Laki-laki</option>
                  <option value="P">Perempuan</option>
                </select>
              </div>
              <div>
                <label htmlFor="tanggal_lahir" className={labelClass}>Tanggal Lahir <span className="text-red-500">*</span></label>
                <input id="tanggal_lahir" type="date" name="tanggal_lahir" value={form.tanggal_lahir} onChange={ubah} required max={new Date().toLocaleDateString("en-CA")} className={inputClass} />
              </div>
              <div className="md:col-span-2">
                <label htmlFor="phone" className={labelClass}>Nomor HP / WhatsApp <span className="text-red-500">*</span></label>
                <input id="phone" type="tel" name="phone" value={form.phone} onChange={ubah} required inputMode="tel" placeholder="Contoh: 081234567890" minLength={10} maxLength={16} className={inputClass} />
              </div>
              <div className="md:col-span-2">
                <label htmlFor="alamat" className={labelClass}>Alamat <span className="text-red-500">*</span></label>
                <textarea id="alamat" name="alamat" value={form.alamat} onChange={ubah} required rows={3} maxLength={500} className={inputClass} />
              </div>
              <div className="md:col-span-2">
                <label htmlFor="domisili" className={labelClass}>Domisili</label>
                <select id="domisili" name="domisili" value={form.domisili} onChange={ubah} className={`${inputClass} bg-white`}>
                  <option value="surabaya">Surabaya</option>
                  <option value="luar">Luar Surabaya</option>
                </select>
              </div>
              {form.domisili === "surabaya" ? (
                <>
                  <div>
                    <label htmlFor="kecamatan" className={labelClass}>Kecamatan</label>
                    <input id="kecamatan" name="kecamatan" value={form.kecamatan} onChange={ubah} className={inputClass} />
                  </div>
                  <div>
                    <label htmlFor="kelurahan" className={labelClass}>Kelurahan</label>
                    <input id="kelurahan" name="kelurahan" value={form.kelurahan} onChange={ubah} className={inputClass} />
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <label htmlFor="kecamatan_lain" className={labelClass}>Kecamatan / Kota asal</label>
                    <input id="kecamatan_lain" name="kecamatan_lain" value={form.kecamatan_lain} onChange={ubah} className={inputClass} />
                  </div>
                  <div>
                    <label htmlFor="kelurahan_lain" className={labelClass}>Kelurahan / Desa asal</label>
                    <input id="kelurahan_lain" name="kelurahan_lain" value={form.kelurahan_lain} onChange={ubah} className={inputClass} />
                  </div>
                </>
              )}
            </div>
          </section>

          <label className="flex items-start gap-3 rounded-2xl border border-gray-200 bg-white p-5 text-sm text-gray-700 shadow-sm">
            <input type="checkbox" name="setuju" checked={form.setuju} onChange={ubah} className="mt-1" />
            <span>
              Saya menyatakan data yang diisi benar dan bersedia mengikuti jadwal kelas
              <b> {kelas.nama_kelas}</b> di {kelas.lokasi}.
            </span>
          </label>

          <button
            type="submit"
            disabled={kirim || bukanPeserta}
            className={`flex w-full items-center justify-center gap-2 rounded-xl px-5 py-4 text-sm font-semibold transition ${
              kirim || bukanPeserta ? "cursor-not-allowed bg-gray-200 text-gray-500" : "bg-blue-600 text-white hover:bg-blue-700"
            }`}
          >
            {kirim && <Loader2 className="animate-spin" size={18} />}
            {kirim ? "Mengirim..." : "Kirim Pendaftaran"}
          </button>
        </form>
      </div>
    </main>
  );
}
