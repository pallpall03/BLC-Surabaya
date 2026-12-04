"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search,
  Plus,
  Users,
  UserCheck,
  UserMinus,
  X,
  Filter,
  LogOut,
  Power,
  CheckCircle,
  AlertCircle,
} from "lucide-react";
import { apiGet, apiPatch, apiPost } from "@/lib/api";

// ================= TIPE DATA =================
type Mentah = Record<string, unknown>;

type Anggota = {
  id: number;
  nama: string;
  email: string;
  telepon: string;
  aktif: boolean;
};

type Belum = {
  id: number;
  nama: string;
  gender: string;
};

type Cakupan = {
  lokasiBlcId: number | null;
  namaBlc: string | null;
};

type FilterStatus = "semua" | "aktif" | "nonaktif";
type AksiKonfirmasi = "lepas" | "nonaktif" | "aktif";

type Konfirmasi = {
  aksi: AksiKonfirmasi;
  anggota: Anggota;
};

// ================= NORMALISASI RESPONS =================
// Respons backend bisa berbentuk {data: [...]} dan field bisa snake_case atau camelCase.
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

function normalisasiBelum(respons: unknown): Belum[] {
  const data = ambilData(respons);
  if (!Array.isArray(data)) return [];

  const hasil: Belum[] = [];
  for (const item of data) {
    if (!adalahObjek(item)) continue;
    const id = angka(pilih(item, "id"));
    if (id === null) continue;
    hasil.push({
      id,
      nama: teks(pilih(item, "nama_lengkap", "namaLengkap")),
      gender: teks(pilih(item, "gender")),
    });
  }
  return hasil;
}

function normalisasiCakupan(respons: unknown): Cakupan {
  const data = ambilData(respons);
  if (!adalahObjek(data)) return { lokasiBlcId: null, namaBlc: null };

  return {
    lokasiBlcId: angka(pilih(data, "lokasi_blc_id", "lokasiBlcId")),
    namaBlc: teks(pilih(data, "nama_blc", "namaBlc")) || null,
  };
}

function pesanError(err: unknown, cadangan: string): string {
  return err instanceof Error && err.message ? err.message : cadangan;
}

// ================= HALAMAN MANAJEMEN TIM (KETUA TIM) =================
export default function ManajemenTimPage() {
  const [anggota, setAnggota] = useState<Anggota[]>([]);
  const [belum, setBelum] = useState<Belum[]>([]);
  const [mengambilId, setMengambilId] = useState<number | null>(null);
  const [cakupan, setCakupan] = useState<Cakupan>({ lokasiBlcId: null, namaBlc: null });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sukses, setSukses] = useState("");

  const [kataKunci, setKataKunci] = useState("");
  const [filterStatus, setFilterStatus] = useState<FilterStatus>("semua");

  // Modal tambah anggota
  const [modalTambah, setModalTambah] = useState(false);
  const [namaBaru, setNamaBaru] = useState("");
  const [emailBaru, setEmailBaru] = useState("");
  const [teleponBaru, setTeleponBaru] = useState("");
  const [errorTambah, setErrorTambah] = useState("");
  const [menyimpan, setMenyimpan] = useState(false);

  // Modal konfirmasi (lepas / nonaktifkan / aktifkan)
  const [konfirmasi, setKonfirmasi] = useState<Konfirmasi | null>(null);
  const [errorKonfirmasi, setErrorKonfirmasi] = useState("");
  const [memproses, setMemproses] = useState(false);

  const ambilSemua = useCallback(async () => {
    const [resCakupan, resTim, resBelum] = await Promise.all([
      apiGet<unknown>("/tim-blc/cakupan"),
      apiGet<unknown>("/tim-blc/admin"),
      // Daftar "belum ditempatkan" pelengkap: bila gagal, halaman utama tetap tampil.
      apiGet<unknown>("/tim-blc/belum-ditempatkan").catch(() => null),
    ]);
    return {
      cakupan: normalisasiCakupan(resCakupan),
      anggota: normalisasiAnggota(resTim),
      belum: normalisasiBelum(resBelum),
    };
  }, []);

  // Muat ulang setelah aksi (dipanggil dari event handler, bukan dari effect).
  const muatData = useCallback(async () => {
    try {
      const hasil = await ambilSemua();
      setCakupan(hasil.cakupan);
      setAnggota(hasil.anggota);
      setBelum(hasil.belum);
      setError("");
    } catch (err: unknown) {
      setError(pesanError(err, "Gagal memuat data tim BLC."));
    }
  }, [ambilSemua]);

  useEffect(() => {
    let dibatalkan = false;

    ambilSemua()
      .then((hasil) => {
        if (dibatalkan) return;
        setCakupan(hasil.cakupan);
        setAnggota(hasil.anggota);
        setBelum(hasil.belum);
        setError("");
      })
      .catch((err: unknown) => {
        if (!dibatalkan) setError(pesanError(err, "Gagal memuat data tim BLC."));
      })
      .finally(() => {
        if (!dibatalkan) setLoading(false);
      });

    return () => {
      dibatalkan = true;
    };
  }, [ambilSemua]);

  // ================= STATISTIK =================
  const total = anggota.length;
  const jumlahAktif = anggota.filter((item) => item.aktif).length;
  const jumlahNonaktif = total - jumlahAktif;

  // ================= PENCARIAN DAN FILTER =================
  const dataTampil = useMemo(() => {
    const kunci = kataKunci.trim().toLowerCase();

    return anggota.filter((item) => {
      const cocokCari =
        kunci === "" ||
        item.nama.toLowerCase().includes(kunci) ||
        item.telepon.toLowerCase().includes(kunci) ||
        item.email.toLowerCase().includes(kunci);

      const cocokStatus =
        filterStatus === "semua" ||
        (filterStatus === "aktif" ? item.aktif : !item.aktif);

      return cocokCari && cocokStatus;
    });
  }, [anggota, kataKunci, filterStatus]);

  // ================= TAMBAH ANGGOTA =================
  const bukaModalTambah = () => {
    setNamaBaru("");
    setEmailBaru("");
    setTeleponBaru("");
    setErrorTambah("");
    setModalTambah(true);
  };

  const tutupModalTambah = () => {
    if (menyimpan) return;
    setModalTambah(false);
  };

  const simpanAnggota = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorTambah("");
    setSukses("");

    const nama = namaBaru.trim();
    const email = emailBaru.trim();
    if (nama === "" || email === "") {
      setErrorTambah("Nama dan email wajib diisi.");
      return;
    }

    setMenyimpan(true);
    try {
      await apiPost("/tim-blc", {
        nama_lengkap: nama,
        email,
        phone: teleponBaru.trim() === "" ? null : teleponBaru.trim(),
      });
      setModalTambah(false);
      setSukses("Anggota berhasil ditambahkan.");
      await muatData();
    } catch (err: unknown) {
      setErrorTambah(pesanError(err, "Gagal menambahkan anggota."));
    } finally {
      setMenyimpan(false);
    }
  };

  // ================= KONFIRMASI AKSI =================
  const bukaKonfirmasi = (aksi: AksiKonfirmasi, item: Anggota) => {
    setErrorKonfirmasi("");
    setKonfirmasi({ aksi, anggota: item });
  };

  const tutupKonfirmasi = () => {
    if (memproses) return;
    setKonfirmasi(null);
  };

  const jalankanAksi = async () => {
    if (!konfirmasi) return;

    const { aksi, anggota: target } = konfirmasi;
    const isi =
      aksi === "lepas"
        ? { lokasi_blc_id: null }
        : { is_delete: aksi === "nonaktif" };
    const pesanSukses =
      aksi === "lepas"
        ? `${target.nama} berhasil dilepas dari BLC.`
        : aksi === "nonaktif"
          ? `${target.nama} berhasil dinonaktifkan.`
          : `${target.nama} berhasil diaktifkan.`;

    setMemproses(true);
    setErrorKonfirmasi("");
    setSukses("");
    try {
      await apiPatch(`/tim-blc/${target.id}`, isi);
      setKonfirmasi(null);
      setSukses(pesanSukses);
      await muatData();
    } catch (err: unknown) {
      // Pesan dari backend (misalnya 422 kelas aktif) ditampilkan apa adanya.
      setErrorKonfirmasi(pesanError(err, "Aksi gagal diproses."));
    } finally {
      setMemproses(false);
    }
  };

  // Ambil instruktur yang belum ditempatkan ke BLC milik sendiri.
  const ambilInstruktur = async (target: Belum) => {
    setMengambilId(target.id);
    setError("");
    setSukses("");
    try {
      await apiPost(`/tim-blc/${target.id}/ambil`, {});
      setSukses(`${target.nama} berhasil ditambahkan ke BLC Anda.`);
    } catch (err: unknown) {
      // 409: sudah diambil ketua lain. Pesan backend ditampilkan apa adanya.
      setError(pesanError(err, "Gagal mengambil instruktur."));
    } finally {
      setMengambilId(null);
      await muatData();
    }
  };

  const judulKonfirmasi = (aksi: AksiKonfirmasi): string =>
    aksi === "lepas"
      ? "Lepas dari BLC"
      : aksi === "nonaktif"
        ? "Nonaktifkan Anggota"
        : "Aktifkan Anggota";

  const isiKonfirmasi = (aksi: AksiKonfirmasi, nama: string): string =>
    aksi === "lepas"
      ? `${nama} akan dilepas dari BLC Anda dan berstatus "Belum ditempatkan". Anggota ini tidak akan tampil lagi di daftar Anda.`
      : aksi === "nonaktif"
        ? `${nama} akan dinonaktifkan. Anggota tetap tercatat di BLC Anda dan bisa diaktifkan kembali.`
        : `${nama} akan diaktifkan kembali.`;

  return (
    <div className="tl-page">
      <section className="card tl-page-header">
        <div className="card-body d-flex align-items-center justify-content-between gap-4">
          <div>
            <p className="text-white-50 fs-8 fw-semibold text-uppercase tracking-wider mb-2">
              Team Leader / Manajemen Tim
            </p>
            <h1 className="fs-2 fw-bolder mb-2">Master Manajemen Tim BLC</h1>
            <p className="text-white-50 fs-7 lh-lg mb-0">
              {cakupan.namaBlc
                ? `Kelola instruktur di ${cakupan.namaBlc}.`
                : "Kelola instruktur di BLC Anda."}
            </p>
          </div>
          <span className="tl-header-icon">
            <Users size={29} />
          </span>
        </div>
      </section>

      {/* ================= PESAN ================= */}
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

      {/* ================= KARTU STATISTIK ================= */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="card tl-stat-card h-100">
          <div className="card-body flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Total Anggota</p>
              <h2 className="mt-2 text-3xl font-extrabold text-slate-900">{total}</h2>
            </div>
            <div className="tl-stat-icon tl-icon-green">
              <Users size={23} />
            </div>
          </div>
        </div>

        <div className="card tl-stat-card h-100">
          <div className="card-body flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Aktif</p>
              <h2 className="mt-2 text-3xl font-extrabold text-emerald-700">{jumlahAktif}</h2>
            </div>
            <div className="tl-stat-icon tl-icon-green">
              <UserCheck size={23} />
            </div>
          </div>
        </div>

        <div className="card tl-stat-card h-100">
          <div className="card-body flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Nonaktif</p>
              <h2 className="mt-2 text-3xl font-extrabold text-orange-600">{jumlahNonaktif}</h2>
            </div>
            <div className="tl-stat-icon tl-icon-orange">
              <UserMinus size={23} />
            </div>
          </div>
        </div>
      </section>

      {/* ================= TABEL ANGGOTA ================= */}
      <section className="card tl-table-card">
        <div className="card-header flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <h3 className="font-bold text-slate-900">Data Instruktur BLC</h3>
            <p className="mt-1 text-sm text-slate-500">
              Daftar instruktur yang bertugas di BLC Anda.
            </p>
          </div>

          <button
            type="button"
            onClick={bukaModalTambah}
            disabled={loading || cakupan.lokasiBlcId === null}
            className="btn btn-primary"
          >
            <Plus size={18} />
            Tambah Anggota
          </button>
        </div>

        <div className="card-body flex flex-col gap-3 border-bottom md:flex-row md:items-center md:justify-between">
          <div className="position-relative w-100 md:w-400px">
            <Search
              size={18}
              className="position-absolute top-50 start-0 translate-middle-y ms-4 text-muted"
            />
            <input
              type="text"
              value={kataKunci}
              onChange={(event) => setKataKunci(event.target.value)}
              placeholder="Cari nama, telepon, atau email..."
              className="form-control form-control-solid ps-10"
            />
          </div>

          <div className="flex items-center gap-2">
            <Filter size={17} className="text-slate-400" />
            <select
              value={filterStatus}
              onChange={(event) => setFilterStatus(event.target.value as FilterStatus)}
              className="form-select form-select-solid w-auto"
            >
              <option value="semua">Semua Status</option>
              <option value="aktif">Aktif</option>
              <option value="nonaktif">Nonaktif</option>
            </select>
          </div>
        </div>

        <div className="table-responsive">
          <table
            className="table table-row-bordered table-row-dashed align-middle"
            style={{ minWidth: 900 }}
          >
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-5 py-4">No.</th>
                <th className="px-5 py-4">Nama Instruktur</th>
                <th className="px-5 py-4">Telepon</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4 text-center">Aksi</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-5 py-12 text-center text-sm text-slate-400">
                    Memuat data...
                  </td>
                </tr>
              ) : dataTampil.length > 0 ? (
                dataTampil.map((item, index) => (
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

                    <td className="px-5 py-4">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => bukaKonfirmasi("lepas", item)}
                          className="btn btn-sm btn-light"
                        >
                          <LogOut size={14} />
                          Lepas dari BLC
                        </button>

                        {item.aktif ? (
                          <button
                            type="button"
                            onClick={() => bukaKonfirmasi("nonaktif", item)}
                            className="btn btn-sm btn-light-warning"
                          >
                            <Power size={14} />
                            Nonaktifkan
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => bukaKonfirmasi("aktif", item)}
                            className="btn btn-sm btn-light-success"
                          >
                            <Power size={14} />
                            Aktifkan
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="px-5 py-12 text-center text-sm text-slate-400">
                    Data instruktur tidak ditemukan.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="card-body border-top py-3">
          <p className="text-xs text-slate-400">
            Menampilkan {dataTampil.length} dari {total} instruktur
          </p>
        </div>
      </section>

      {/* ================= INSTRUKTUR BELUM DITEMPATKAN ================= */}
      <section className="card tl-table-card">
        <div className="card-header">
          <h3 className="font-bold text-slate-900">Instruktur Belum Ditempatkan</h3>
          <p className="mt-1 text-sm text-slate-500">
            Instruktur aktif yang belum punya BLC (misalnya baru dilepas dari BLC lain). Ambil
            untuk menempatkannya di BLC Anda.
          </p>
        </div>
        <div className="card-body">
          {belum.length === 0 ? (
            <p className="mb-0 text-sm text-slate-500">Tidak ada instruktur yang belum ditempatkan.</p>
          ) : (
            <ul className="list-unstyled mb-0 d-grid gap-3">
              {belum.map((item) => (
                <li key={item.id} className="d-flex align-items-center justify-content-between gap-3">
                  <span className="font-semibold text-slate-900">{item.nama || `Instruktur #${item.id}`}</span>
                  <button
                    type="button"
                    onClick={() => ambilInstruktur(item)}
                    disabled={mengambilId !== null || cakupan.lokasiBlcId === null}
                    className="btn btn-sm btn-primary"
                  >
                    <Plus size={16} />
                    {mengambilId === item.id ? "Mengambil..." : "Ambil ke BLC saya"}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* ================= MODAL TAMBAH ANGGOTA ================= */}
      {modalTambah && (
        <div
          className="modal fade show"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-tambah-anggota-title"
        >
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="modal-content">
              <div className="modal-header flex items-center justify-content-between gap-3">
                <div>
                  <h3 id="modal-tambah-anggota-title" className="text-lg font-bold text-slate-900">
                    Tambah Anggota Tim
                  </h3>
                  <p className="mt-1 text-sm text-slate-500">
                    Instruktur baru otomatis ditempatkan di BLC Anda.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={tutupModalTambah}
                  className="btn btn-sm btn-icon"
                  aria-label="Tutup modal"
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={simpanAnggota}>
                <div className="modal-body d-grid gap-4">
                  {errorTambah !== "" && (
                    <div className="alert alert-danger mb-0" role="alert">
                      {errorTambah}
                    </div>
                  )}

                  <div>
                    <label className="tl-form-label">
                      Nama Lengkap <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={namaBaru}
                      onChange={(event) => setNamaBaru(event.target.value)}
                      placeholder="Masukkan nama lengkap"
                      className="form-control form-control-solid"
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label className="tl-form-label">
                        Email <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="email"
                        required
                        value={emailBaru}
                        onChange={(event) => setEmailBaru(event.target.value)}
                        placeholder="contoh@email.com"
                        className="form-control form-control-solid"
                      />
                    </div>

                    <div>
                      <label className="tl-form-label">Nomor Telepon</label>
                      <input
                        type="tel"
                        value={teleponBaru}
                        onChange={(event) => setTeleponBaru(event.target.value)}
                        placeholder="08xxxxxxxxxx"
                        className="form-control form-control-solid"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="tl-form-label">BLC</label>
                    <input
                      type="text"
                      readOnly
                      value={cakupan.namaBlc ?? "-"}
                      className="form-control form-control-solid"
                    />
                    <p className="mt-1 text-xs text-slate-400">
                      Lokasi ditetapkan otomatis dan tidak bisa diubah.
                    </p>
                  </div>
                </div>

                <div className="modal-footer">
                  <button
                    type="button"
                    onClick={tutupModalTambah}
                    disabled={menyimpan}
                    className="btn btn-light"
                  >
                    Batal
                  </button>
                  <button type="submit" disabled={menyimpan} className="btn btn-primary">
                    <Plus size={16} />
                    {menyimpan ? "Menyimpan..." : "Simpan Anggota"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL KONFIRMASI ================= */}
      {konfirmasi && (
        <div
          className="modal fade show"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-konfirmasi-title"
        >
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content">
              <div className="modal-header flex items-center justify-content-between gap-3">
                <h3 id="modal-konfirmasi-title" className="text-lg font-bold text-slate-900">
                  {judulKonfirmasi(konfirmasi.aksi)}
                </h3>
                <button
                  type="button"
                  onClick={tutupKonfirmasi}
                  className="btn btn-sm btn-icon"
                  aria-label="Tutup modal"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="modal-body d-grid gap-3">
                <p className="mb-0 text-sm text-slate-600">
                  {isiKonfirmasi(konfirmasi.aksi, konfirmasi.anggota.nama)}
                </p>

                {errorKonfirmasi !== "" && (
                  <div className="alert alert-danger mb-0" role="alert">
                    {errorKonfirmasi}
                  </div>
                )}
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  onClick={tutupKonfirmasi}
                  disabled={memproses}
                  className="btn btn-light"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={() => void jalankanAksi()}
                  disabled={memproses}
                  className="btn btn-primary"
                >
                  {memproses ? "Memproses..." : "Ya, lanjutkan"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}