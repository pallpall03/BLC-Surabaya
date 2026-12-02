
"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  MapPin,
  CalendarDays,
  BookOpen,
  Clock3,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
} from "lucide-react";

// ======================================================
// BAGIAN 1: TIPE DATA
// ======================================================

type StatusJadwal = "tersedia" | "penuh" | "ditutup";

type Jadwal = {
  id: number;
  jam: string;
  kapasitas: number;
  terisi: number;
  status: StatusJadwal;
};

// ======================================================
// BAGIAN 2: DATA LOKASI BLC
// ======================================================

const daftarLokasi = [
  { id: 1, nama: "BLC Kecamatan A" },
  { id: 2, nama: "BLC Kecamatan B" },
  { id: 3, nama: "BLC Kecamatan C" },
];

// ======================================================
// BAGIAN 3: DATA MATERI
// ======================================================

const daftarMateri = [
  { id: 1, nama: "Microsoft Word" },
  { id: 2, nama: "Microsoft Excel" },
  { id: 3, nama: "Microsoft PowerPoint" },
  { id: 4, nama: "Desain Grafis" },
  { id: 5, nama: "Pemrograman Web" },
];

// ======================================================
// BAGIAN 4: DAFTAR SESI
// ======================================================

const daftarJam = [
  "08.00 - 10.00",
  "10.00 - 12.00",
  "12.00 - 14.00",
  "14.00 - 16.00",
];

// ======================================================
// BAGIAN 5: DATA CONTOH KUOTA
// Data ini hanya simulasi tampilan frontend.
// ======================================================

const dataKuotaContoh = [
  { terisi: 12, status: "tersedia" as StatusJadwal },
  { terisi: 30, status: "penuh" as StatusJadwal },
  { terisi: 0, status: "ditutup" as StatusJadwal },
  { terisi: 24, status: "tersedia" as StatusJadwal },
];

// ======================================================
// BAGIAN 6: FORMAT TANGGAL
// ======================================================

function formatTanggal(tanggal: string) {
  if (!tanggal) return "-";

  return new Date(tanggal + "T00:00:00").toLocaleDateString(
    "id-ID",
    {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    }
  );
}

// ======================================================
// BAGIAN 7: HALAMAN PILIH JADWAL
// ======================================================

export default function PilihTempatPage() {
  const router = useRouter();

  // ------------------------------------------------------
  // STATE FILTER
  // ------------------------------------------------------

  const [lokasiDipilih, setLokasiDipilih] = useState("1");
  const [tanggalDipilih, setTanggalDipilih] = useState("");
  const [materiDipilih, setMateriDipilih] = useState("1");

  // ------------------------------------------------------
  // STATE JADWAL YANG DIPILIH
  // ------------------------------------------------------

  const [jadwalDipilih, setJadwalDipilih] =
    useState<Jadwal | null>(null);

  // ------------------------------------------------------
  // MEMBUAT EMPAT JADWAL SESUAI FILTER
  // Hanya empat sesi yang ditampilkan.
  // ------------------------------------------------------

  const daftarJadwal = useMemo(() => {
    return daftarJam.map((jam, index) => {
      const kuota = dataKuotaContoh[index];

      return {
        id:
          Number(lokasiDipilih) * 10000 +
          Number(materiDipilih) * 100 +
          index,
        jam,
        kapasitas: 30,
        terisi: kuota.terisi,
        status: kuota.status,
      };
    });
  }, [lokasiDipilih, materiDipilih]);

  // ------------------------------------------------------
  // DATA RINGKASAN KUOTA
  // ------------------------------------------------------

  const kapasitas = jadwalDipilih?.kapasitas ?? 0;
  const terisi = jadwalDipilih?.terisi ?? 0;
  const tersedia = kapasitas - terisi;
  const tanggalMinimum = new Date().toLocaleDateString("en-CA");
  const tanggalValid = Boolean(tanggalDipilih && tanggalDipilih >= tanggalMinimum);

  // ------------------------------------------------------
  // PILIH JADWAL
  // ------------------------------------------------------

  function pilihJadwal(jadwal: Jadwal) {
    if (jadwal.status !== "tersedia") return;

    setJadwalDipilih(jadwal);
  }

  // ------------------------------------------------------
  // TAMPILAN WARNA STATUS JADWAL
  // ------------------------------------------------------

  function warnaJadwal(jadwal: Jadwal) {
    if (jadwalDipilih?.id === jadwal.id) {
      return "border-blue-600 bg-blue-50 ring-2 ring-blue-100";
    }

    if (jadwal.status === "penuh") {
      return "border-red-200 bg-red-50 cursor-not-allowed";
    }

    if (jadwal.status === "ditutup") {
      return "border-gray-200 bg-gray-100 cursor-not-allowed";
    }

    return "border-green-200 bg-white hover:border-green-500 hover:bg-green-50";
  }

  // ------------------------------------------------------
  // LABEL STATUS
  // ------------------------------------------------------

  function labelStatus(jadwal: Jadwal) {
    if (jadwal.status === "penuh") return "Penuh";
    if (jadwal.status === "ditutup") return "Ditutup";
    if (jadwalDipilih?.id === jadwal.id) return "Pilihan Anda";
    return "Tersedia";
  }

  // ------------------------------------------------------
  // WARNA TEKS STATUS
  // ------------------------------------------------------

  function warnaStatus(jadwal: Jadwal) {
    if (jadwal.status === "penuh") return "text-red-600";
    if (jadwal.status === "ditutup") return "text-gray-400";
    if (jadwalDipilih?.id === jadwal.id) return "text-blue-600";
    return "text-green-600";
  }

  // ------------------------------------------------------
  // LANJUT KE PENDAFTARAN
  // ------------------------------------------------------

  function lanjutPendaftaran() {
    if (!jadwalDipilih || !tanggalValid) return;

    const lokasi = daftarLokasi.find(
      (item) => item.id === Number(lokasiDipilih)
    );

    const materi = daftarMateri.find(
      (item) => item.id === Number(materiDipilih)
    );

    if (!lokasi || !materi) return;

    const params = new URLSearchParams({
      tahap: "form",
      lokasi_id: lokasiDipilih,
      lokasi: lokasi.nama,
      materi_id: materiDipilih,
      materi: materi.nama,
      tanggal: tanggalDipilih,
      jadwal_id: String(jadwalDipilih.id),
      jam: jadwalDipilih.jam,
    });

    router.push(`/informasi/daftar?${params.toString()}`);
  }

  // ======================================================
  // BAGIAN 8: TAMPILAN HALAMAN
  // ======================================================

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-8 sm:px-6">
      <div className="mx-auto max-w-4xl">

        {/* BAGIAN HEADER */}

        <div className="mb-6">
          <button
            type="button"
            onClick={() => router.back()}
            className="mb-4 flex items-center gap-2 text-sm text-gray-500 hover:text-blue-600"
          >
            <ArrowLeft size={17} />
            Kembali
          </button>

          <h1 className="text-2xl font-bold text-gray-900">
            Pendaftaran Pelatihan
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Pilih lokasi, tanggal, dan materi pelatihan terlebih dahulu.
          </p>
        </div>

        <p role="status" className="mb-5 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
          Lokasi, jadwal, dan kuota masih berupa contoh. Pendaftaran belum terhubung ke sistem.
        </p>

        {/* BAGIAN FILTER PILIHAN */}

        <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">

          <h2 className="mb-4 font-semibold text-gray-800">
            Informasi Pelatihan
          </h2>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">

            {/* PILIH LOKASI */}

            <div>
              <label className="mb-2 flex items-center gap-2 text-sm font-medium text-gray-700">
                <MapPin size={16} />
                Lokasi BLC
              </label>

              <select
                value={lokasiDipilih}
                onChange={(e) => {
                  setLokasiDipilih(e.target.value);
                  setJadwalDipilih(null);
                }}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500"
              >
                {daftarLokasi.map((lokasi) => (
                  <option key={lokasi.id} value={lokasi.id}>
                    {lokasi.nama}
                  </option>
                ))}
              </select>
            </div>

            {/* PILIH TANGGAL */}

            <div>
              <label className="mb-2 flex items-center gap-2 text-sm font-medium text-gray-700">
                <CalendarDays size={16} />
                Tanggal Pelatihan
              </label>

              <input
                type="date"
                min={tanggalMinimum}
                value={tanggalDipilih}
                onChange={(e) => {
                  setTanggalDipilih(e.target.value);
                  setJadwalDipilih(null);
                }}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500"
              />
            </div>

            {/* PILIH MATERI */}

            <div>
              <label className="mb-2 flex items-center gap-2 text-sm font-medium text-gray-700">
                <BookOpen size={16} />
                Materi Pelatihan
              </label>

              <select
                value={materiDipilih}
                onChange={(e) => {
                  setMateriDipilih(e.target.value);
                  setJadwalDipilih(null);
                }}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500"
              >
                {daftarMateri.map((materi) => (
                  <option key={materi.id} value={materi.id}>
                    {materi.nama}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </section>

        {/* BAGIAN PILIH JAM */}

        <section className="mt-5 rounded-xl border border-gray-200 bg-white p-5 shadow-sm">

          <div className="mb-5">
            <h2 className="font-semibold text-gray-900">
              Pilih Jam Pelatihan
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              {formatTanggal(tanggalDipilih)}
            </p>
          </div>

          {/* KETERANGAN WARNA */}

          <div className="mb-5 flex flex-wrap gap-x-5 gap-y-3 rounded-lg bg-gray-50 p-3 text-xs text-gray-600">

            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-sm bg-green-500" />
              Tersedia
            </div>

            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-sm bg-red-500" />
              Penuh
            </div>

            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-sm bg-gray-300" />
              Ditutup
            </div>

            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-sm bg-blue-600" />
              Pilihan Anda
            </div>
          </div>

          {/* EMPAT KARTU PILIHAN JAM */}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

            {daftarJadwal.map((jadwal) => {
              const dipilih = jadwalDipilih?.id === jadwal.id;

              const sisaKuota =
                jadwal.kapasitas - jadwal.terisi;

              return (
                <button
                  key={jadwal.id}
                  type="button"
                  disabled={jadwal.status !== "tersedia"}
                  onClick={() => pilihJadwal(jadwal)}
                  className={`rounded-lg border p-4 text-left transition ${warnaJadwal(jadwal)}`}
                >
                  <div className="flex items-center justify-between gap-3">

                    <div>
                      <p className="text-base font-bold text-gray-800">
                        {jadwal.jam}
                      </p>

                      <p className={`mt-1 text-sm font-semibold ${warnaStatus(jadwal)}`}>
                        {jadwal.status === "ditutup"
                          ? "Jadwal tidak tersedia"
                          : jadwal.status === "penuh"
                            ? "Kuota sudah penuh"
                            : `Sisa kuota: ${sisaKuota} orang`}
                      </p>

                      {jadwal.status !== "ditutup" && (
                        <p className="mt-1 text-xs text-gray-400">
                          Kapasitas {jadwal.kapasitas} orang
                        </p>
                      )}
                    </div>

                    <div className="text-right">
                      <span className={`text-xs font-semibold ${warnaStatus(jadwal)}`}>
                        {labelStatus(jadwal)}
                      </span>

                      {dipilih && (
                        <CheckCircle2
                          size={20}
                          className="ml-auto mt-2 text-blue-600"
                        />
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* BAGIAN RINGKASAN KUOTA */}

          <div className="mt-6 rounded-lg border border-gray-200 p-4">

            <h3 className="mb-4 text-sm font-semibold text-gray-800">
              Ringkasan Kuota
            </h3>

            {jadwalDipilih ? (
              <div className="grid grid-cols-3 gap-3">

                <div className="rounded-lg bg-gray-50 p-3 text-center">
                  <p className="text-xs text-gray-500">
                    Kapasitas
                  </p>
                  <p className="mt-1 text-xl font-bold text-gray-800">
                    {kapasitas}
                  </p>
                </div>

                <div className="rounded-lg bg-gray-50 p-3 text-center">
                  <p className="text-xs text-gray-500">
                    Terisi
                  </p>
                  <p className="mt-1 text-xl font-bold text-red-500">
                    {terisi}
                  </p>
                </div>

                <div className="rounded-lg bg-gray-50 p-3 text-center">
                  <p className="text-xs text-gray-500">
                    Tersedia
                  </p>
                  <p className="mt-1 text-xl font-bold text-green-600">
                    {tersedia}
                  </p>
                </div>

              </div>
            ) : (
              <p className="rounded-lg bg-gray-50 py-5 text-center text-sm text-gray-500">
                Pilih jam pelatihan untuk melihat rincian kuota.
              </p>
            )}
          </div>

          {/* BAGIAN DETAIL PILIHAN */}

          {jadwalDipilih && (
            <div className="mt-4 rounded-lg border border-blue-200 bg-blue-50 p-4">

              <p className="text-sm font-semibold text-blue-900">
                <CheckCircle2
                  size={17}
                  className="mr-2 inline"
                />
                Jadwal pilihan Anda
              </p>

              <p className="mt-2 text-sm text-blue-800">
                {daftarLokasi.find(
                  (item) => item.id === Number(lokasiDipilih)
                )?.nama}
              </p>

              <p className="text-sm text-blue-800">
                {daftarMateri.find(
                  (item) => item.id === Number(materiDipilih)
                )?.nama}
              </p>

              <p className="text-sm text-blue-800">
                {formatTanggal(tanggalDipilih)}
              </p>

              <p className="text-sm font-semibold text-blue-900">
                {jadwalDipilih.jam} WIB
              </p>
            </div>
          )}

          {/* BAGIAN TOMBOL */}

          <div className="mt-6 flex flex-col-reverse justify-between gap-3 border-t border-gray-100 pt-5 sm:flex-row">

            <button
              type="button"
              onClick={() => router.back()}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-medium text-gray-600 hover:bg-gray-50"
            >
              <ArrowLeft size={16} />
              Kembali
            </button>

            <button
              type="button"
              disabled={!jadwalDipilih || !tanggalValid}
              onClick={lanjutPendaftaran}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-gray-300"
            >
              Lanjutkan Pendaftaran
              <ArrowRight size={17} />
            </button>
          </div>
        </section>
      </div>
    </main>
  );
}
