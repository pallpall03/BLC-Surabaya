"use client";

import { useCallback, useEffect, useState } from "react";
import {
  MapPin,
  Building2,
  Users,
  UserCheck,
  Save,
  Lock,
  CheckCircle,
  AlertCircle,
} from "lucide-react";
import { apiGet, apiPatch } from "@/lib/api";

// ================= TIPE DATA =================
type Mentah = Record<string, unknown>;

type Lokasi = {
  id: number;
  namaBlc: string;
  area: string;
  wilayah: string;
  aktif: boolean;
  alamat: string;
  jumlahSlotComputer: string;
  jadwalBlc: string;
};

type Anggota = {
  id: number;
  nama: string;
  email: string;
  telepon: string;
  aktif: boolean;
};

type FormOperasional = {
  alamat: string;
  jumlahSlotComputer: string;
  jadwalBlc: string;
};

// ================= NORMALISASI RESPONS =================
// Respons backend bisa berbentuk {data: ...} dan field bisa snake_case atau camelCase.
function adalahObjek(nilai: unknown): nilai is Mentah {
  return typeof nilai === "object" && nilai !== null && !Array.isArray(nilai);
}

function ambilData(respons: unknown): unknown {
  return adalahObjek(respons) && "data" in respons ? respons.data : respons;
}

function pilih(objek: Mentah, ...kunci: string[]): unknown {
  for (const k of kunci) {
    if (objek[k] !== undefined && objek[k] !== null) return objek[k];
  }
  return undefined;
}

function teks(nilai: unknown): string {
  return typeof nilai === "string" ? nilai : typeof nilai === "number" ? String(nilai) : "";
}

function angka(nilai: unknown): number | null {
  if (typeof nilai === "number" && Number.isFinite(nilai)) return nilai;
  if (typeof nilai === "string" && nilai.trim() !== "" && Number.isFinite(Number(nilai))) {
    return Number(nilai);
  }
  return null;
}

function normalisasiLokasi(respons: unknown): Lokasi | null {
  const data = ambilData(respons);
  if (!adalahObjek(data)) return null;

  const id = angka(pilih(data, "id"));
  if (id === null) return null;

  return {
    id,
    namaBlc: teks(pilih(data, "nama_blc", "namaBlc")),
    area: teks(pilih(data, "area")),
    wilayah: teks(pilih(data, "wilayah_surabaya", "wilayahSurabaya")),
    aktif: pilih(data, "aktif") !== false,
    alamat: teks(pilih(data, "alamat")),
    jumlahSlotComputer: teks(pilih(data, "jumlah_slot_computer", "jumlahSlotComputer")),
    jadwalBlc: teks(pilih(data, "jadwal_blc", "jadwalBlc")),
  };
}

function normalisasiAnggota(respons: unknown): Anggota[] {
  const data = ambilData(respons);
  if (!Array.isArray(data)) return [];

  const hasil: Anggota[] = [];
  for (const item of data) {
    if (!adalahObjek(item)) continue;
    const id = angka(pilih(item, "id"));
    if (id === null) continue;

    const role = teks(pilih(item, "role")).toLowerCase();
    if (role !== "" && role !== "instruktur") continue;

    hasil.push({
      id,
      nama: teks(pilih(item, "nama_lengkap", "namaLengkap")),
      email: teks(pilih(item, "email")),
      telepon: teks(pilih(item, "phone", "telepon")),
      aktif: pilih(item, "is_delete", "isDelete") !== true,
    });
  }
  return hasil;
}

function pesanError(err: unknown, cadangan: string): string {
  return err instanceof Error && err.message ? err.message : cadangan;
}

function bentukForm(lokasi: Lokasi): FormOperasional {
  return {
    alamat: lokasi.alamat,
    jumlahSlotComputer: lokasi.jumlahSlotComputer,
    jadwalBlc: lokasi.jadwalBlc,
  };
}

// ================= HALAMAN MANAJEMEN LOKASI (KETUA TIM) =================
export default function ManajemenLokasiPage() {
  const [lokasi, setLokasi] = useState<Lokasi | null>(null);
  const [anggota, setAnggota] = useState<Anggota[]>([]);
  const [form, setForm] = useState<FormOperasional>({
    alamat: "",
    jumlahSlotComputer: "",
    jadwalBlc: "",
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sukses, setSukses] = useState("");
  const [menyimpan, setMenyimpan] = useState(false);

  // Ambil BLC milik ketua tim (cakupan), lalu detail lokasi dan anggotanya.
  const ambilSemua = useCallback(async () => {
    const resCakupan = await apiGet<unknown>("/tim-blc/cakupan");
    const dataCakupan = ambilData(resCakupan);
    const lokasiId = adalahObjek(dataCakupan)
      ? angka(pilih(dataCakupan, "lokasi_blc_id", "lokasiBlcId"))
      : null;

    if (lokasiId === null) {
      throw new Error("Akun ketua tim belum terhubung ke BLC");
    }

    const [resLokasi, resTim] = await Promise.all([
      apiGet<unknown>(`/lokasi-blc/${lokasiId}`),
      apiGet<unknown>("/tim-blc/admin"),
    ]);

    const detail = normalisasiLokasi(resLokasi);
    if (detail === null) {
      throw new Error("Data lokasi BLC tidak ditemukan.");
    }

    return { lokasi: detail, anggota: normalisasiAnggota(resTim) };
  }, []);

  useEffect(() => {
    let dibatalkan = false;

    ambilSemua()
      .then((hasil) => {
        if (dibatalkan) return;
        setLokasi(hasil.lokasi);
        setAnggota(hasil.anggota);
        setForm(bentukForm(hasil.lokasi));
        setError("");
      })
      .catch((err: unknown) => {
        if (!dibatalkan) setError(pesanError(err, "Gagal memuat data lokasi BLC."));
      })
      .finally(() => {
        if (!dibatalkan) setLoading(false);
      });

    return () => {
      dibatalkan = true;
    };
  }, [ambilSemua]);

  const jumlahAktif = anggota.filter((item) => item.aktif).length;

  const simpan = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!lokasi) return;

    setError("");
    setSukses("");

    const slotTeks = form.jumlahSlotComputer.trim();
    let slot: number | null = null;
    if (slotTeks !== "") {
      slot = Number(slotTeks);
      if (!Number.isInteger(slot) || slot < 0) {
        setError("Jumlah slot komputer harus berupa bilangan bulat 0 atau lebih.");
        return;
      }
    }

    setMenyimpan(true);
    try {
      // Hanya field operasional yang diizinkan backend untuk ketua tim.
      await apiPatch(`/lokasi-blc/${lokasi.id}`, {
        alamat: form.alamat.trim() === "" ? null : form.alamat.trim(),
        jumlah_slot_computer: slot,
        jadwal_blc: form.jadwalBlc.trim() === "" ? null : form.jadwalBlc.trim(),
      });

      const hasil = await ambilSemua();
      setLokasi(hasil.lokasi);
      setAnggota(hasil.anggota);
      setForm(bentukForm(hasil.lokasi));
      setSukses("Data operasional BLC berhasil disimpan.");
    } catch (err: unknown) {
      setError(pesanError(err, "Gagal menyimpan data lokasi BLC."));
    } finally {
      setMenyimpan(false);
    }
  };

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
              {lokasi
                ? `Kelola data operasional ${lokasi.namaBlc} dan pantau instrukturnya.`
                : "Kelola data operasional BLC Anda dan pantau instrukturnya."}
            </p>
          </div>
          <span className="tl-header-icon">
            <MapPin size={29} />
          </span>
        </div>
      </section>

      {error !== "" && (
        <div className="alert alert-danger d-flex align-items-center gap-2" role="alert">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}
      {sukses !== "" && (
        <div className="alert alert-success d-flex align-items-center gap-2" role="status">
          <CheckCircle size={18} />
          <span>{sukses}</span>
        </div>
      )}

      {loading && (
        <section className="card tl-table-card">
          <div className="card-body py-12 text-center text-sm text-slate-400">Memuat data...</div>
        </section>
      )}

      {!loading && lokasi && (
        <>
          {/* ================= KARTU RINGKASAN ================= */}
          <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="card tl-stat-card h-100">
              <div className="card-body flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500">BLC Anda</p>
                  <h2 className="mt-2 text-xl font-extrabold text-slate-900">{lokasi.namaBlc}</h2>
                </div>
                <div className="tl-stat-icon tl-icon-green">
                  <Building2 size={23} />
                </div>
              </div>
            </div>

            <div className="card tl-stat-card h-100">
              <div className="card-body flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500">Total Instruktur</p>
                  <h2 className="mt-2 text-3xl font-extrabold text-slate-900">{anggota.length}</h2>
                </div>
                <div className="tl-stat-icon tl-icon-green">
                  <Users size={23} />
                </div>
              </div>
            </div>

            <div className="card tl-stat-card h-100">
              <div className="card-body flex items-center justify-between">
                <div>
                  <p className="text-sm text-slate-500">Instruktur Aktif</p>
                  <h2 className="mt-2 text-3xl font-extrabold text-emerald-700">{jumlahAktif}</h2>
                </div>
                <div className="tl-stat-icon tl-icon-green">
                  <UserCheck size={23} />
                </div>
              </div>
            </div>
          </section>

          {/* ================= DETAIL BLC ================= */}
          <section className="card tl-table-card">
            <div className="card-header">
              <div>
                <h3 className="font-bold text-slate-900">Detail BLC</h3>
                <p className="mt-1 text-sm text-slate-500">
                  Hanya alamat, jumlah slot komputer, dan jadwal yang dapat Anda ubah.
                </p>
              </div>
            </div>

            <form onSubmit={simpan}>
              <div className="card-body d-grid gap-4">
                {/* FIELD HANYA-BACA */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="tl-form-label">
                      <Lock size={13} className="me-1" />
                      Nama BLC
                    </label>
                    <input
                      type="text"
                      readOnly
                      value={lokasi.namaBlc}
                      className="form-control form-control-solid"
                    />
                  </div>

                  <div>
                    <label className="tl-form-label">
                      <Lock size={13} className="me-1" />
                      Status
                    </label>
                    <input
                      type="text"
                      readOnly
                      value={lokasi.aktif ? "Aktif" : "Tidak Aktif"}
                      className="form-control form-control-solid"
                    />
                  </div>

                  <div>
                    <label className="tl-form-label">
                      <Lock size={13} className="me-1" />
                      Area
                    </label>
                    <input
                      type="text"
                      readOnly
                      value={lokasi.area !== "" ? lokasi.area : "-"}
                      className="form-control form-control-solid"
                    />
                  </div>

                  <div>
                    <label className="tl-form-label">
                      <Lock size={13} className="me-1" />
                      Wilayah
                    </label>
                    <input
                      type="text"
                      readOnly
                      value={lokasi.wilayah !== "" ? lokasi.wilayah : "-"}
                      className="form-control form-control-solid"
                    />
                  </div>
                </div>

                {/* FIELD OPERASIONAL */}
                <div>
                  <label className="tl-form-label">Alamat</label>
                  <textarea
                    rows={3}
                    value={form.alamat}
                    onChange={(event) => setForm({ ...form, alamat: event.target.value })}
                    placeholder="Alamat lengkap BLC"
                    className="form-control form-control-solid"
                  />
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label className="tl-form-label">Jumlah Slot Komputer</label>
                    <input
                      type="number"
                      min={0}
                      step={1}
                      value={form.jumlahSlotComputer}
                      onChange={(event) =>
                        setForm({ ...form, jumlahSlotComputer: event.target.value })
                      }
                      placeholder="Contoh: 30"
                      className="form-control form-control-solid"
                    />
                  </div>

                  <div>
                    <label className="tl-form-label">Jadwal BLC</label>
                    <input
                      type="text"
                      value={form.jadwalBlc}
                      onChange={(event) => setForm({ ...form, jadwalBlc: event.target.value })}
                      placeholder="Contoh: Senin - Jumat, 08.00 - 16.00"
                      className="form-control form-control-solid"
                    />
                  </div>
                </div>
              </div>

              <div className="card-body border-top d-flex justify-content-end gap-2">
                <button
                  type="button"
                  onClick={() => setForm(bentukForm(lokasi))}
                  disabled={menyimpan}
                  className="btn btn-light"
                >
                  Reset
                </button>
                <button type="submit" disabled={menyimpan} className="btn btn-primary">
                  <Save size={16} />
                  {menyimpan ? "Menyimpan..." : "Simpan Perubahan"}
                </button>
              </div>
            </form>
          </section>

          {/* ================= DAFTAR ANGGOTA BLC ================= */}
          <section className="card tl-table-card">
            <div className="card-header">
              <div>
                <h3 className="font-bold text-slate-900">Instruktur di BLC Ini</h3>
                <p className="mt-1 text-sm text-slate-500">
                  Pengelolaan anggota dilakukan di menu Manajemen Tim.
                </p>
              </div>
            </div>

            <div className="table-responsive">
              <table
                className="table table-row-bordered table-row-dashed align-middle"
                style={{ minWidth: 700 }}
              >
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-5 py-4">No.</th>
                    <th className="px-5 py-4">Nama Instruktur</th>
                    <th className="px-5 py-4">Telepon</th>
                    <th className="px-5 py-4">Status</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {anggota.length > 0 ? (
                    anggota.map((item, index) => (
                      <tr key={item.id} className="transition hover:bg-slate-50">
                        <td className="px-5 py-4 text-slate-500">{index + 1}</td>
                        <td className="px-5 py-4">
                          <p className="font-semibold text-slate-800">{item.nama}</p>
                          <p className="mt-1 text-xs text-slate-400">
                            {item.email !== "" ? item.email : "Email belum diisi"}
                          </p>
                        </td>
                        <td className="px-5 py-4 text-slate-600">
                          {item.telepon !== "" ? item.telepon : "-"}
                        </td>
                        <td className="px-5 py-4">
                          {item.aktif ? (
                            <span className="badge badge-light-success">Aktif</span>
                          ) : (
                            <span className="badge badge-light-warning">Nonaktif</span>
                          )}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={4} className="px-5 py-12 text-center text-sm text-slate-400">
                        Belum ada instruktur di BLC ini.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
}