"use client";

import { useMemo, useState, useEffect } from "react";
import { Search, Building2, UserCheck, MapPinned, LogOut, XCircle, CheckCircle, Trash, Edit2, Package, Mail, Phone } from "lucide-react";
import { apiGet, apiPatch } from "@/lib/api";
import { useAuth } from "@/app/_shared/hooks useAuth";

type LokasiBlc = {
  id: number;
  nama_blc: string;
  alamat: string | null;
  aktif: boolean;
  jumlah_slot_computer?: number | null;
  jadwal_blc?: string | null;
  kontak?: string | null;
};

type FormLokasiBlc = {
  nama_blc: string;
  alamat?: string | null;
  aktif?: boolean;
  jumlah_slot_computer?: number | null;
  jadwal_blc?: string | null;
  kontak?: string | null;
};

export default function ManajemenLokasiPage() {
  const { user, hasRole } = useAuth();
  const [lokasis, setLokasis] = useState<LokasiBlc[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [modalTerbuka, setModalTerbuka] = useState(false);
  const [modeEdit, setModeEdit] = useState(false);
  const [form, setForm] = useState<FormLokasiBlc>({
    nama_blc: "",
    alamat: "",
    aktif: true,
  });
  const [kataKunci, setKataKunci] = useState("");

  useEffect(() => {
    async function ambilData() {
      setLoading(true);
      try {
        // Ketua tim hanya boleh melihat lokasi miliknya sendiri via cakupan
        const response = await apiGet<{ data: any }>("/tim-blc/cakupan");
        const data = Array.isArray(response.data) ? response.data : [response.data].filter(Boolean);
        setLokasis(data);
        setError(null);
      } catch (err: any) {
        setError("Gagal mengambil data lokasi: " + (err instanceof Error ? err.message : "Unknown error"));
        setLokasis([]);
      } finally {
        setLoading(false);
      }
    }
    ambilData();
  }, []);

  const lokasiTampil = useMemo(() => {
    return lokasis.filter((item) => {
      const pencarian = kataKunci.toLowerCase();
      const namaMatch = item.nama_blc.toLowerCase().includes(pencarian);
      const alamatMatch = (item.alamat ?? "").toLowerCase().includes(pencarian);
      return namaMatch || alamatMatch;
    });
  }, [lokasis, kataKunci]);

  const bukaModal = (item?: LokasiBlc) => {
    setModeEdit(!!item);
    const baru: FormLokasiBlc = {
      nama_blc: item?.nama_blc ?? "",
      alamat: item?.alamat ?? "",
      aktif: item?.aktif ?? true,
    };
    setForm(baru);
    setModalTerbuka(true);
  };

  const tutupModal = () => {
    setModalTerbuka(false);
    setForm({
      nama_blc: "",
      alamat: "",
      aktif: true,
    });
  };

  const simpan = async () => {
    if (!form.nama_blc.trim()) {
      return setError("Nama BLC wajib diisi");
    }

    try {
      if (modeEdit && form.id) {
        await apiPatch(`/lokasi-blc/${form.id}`, {
          alamat: form.alamat || null,
          aktif: form.aktif,
        });
      } else {
        // Untuk ketua tim, POST tidak bisa membuat lokasi baru, hanya edit
        setError("Hanya bisa mengedit lokasi milik ketua tim, tidak bisa menambah lokasi baru");
      }
      tutupModal();
      await ambilData();
    } catch (err: any) {
      setError("Gagal menyimpan: " + (err instanceof Error ? err.message : "Unknown error"));
    }
  };

  const totalAktif = lokasis.filter((l) => l.aktif).length;
  const totalNonaktif = lokasis.filter((l) => !l.aktif).length;

  return (
    <div className="tl-page">
      <section className="card tl-page-header">
        <div className="card-body d-flex align-items-center justify-content-between gap-4">
          <div>
            <p className="text-white-50 fs-8 fw-semibold text-uppercase tracking-wider mb-2">
              Team Leader / Manajemen Lokasi BLC
            </p>
            <h1 className="fs-2 fw-bolder mb-2">Manajemen Lokasi BLC</h1>
            <p className="text-white-50 fs-7 lh-lg mb-0">
              Kelola lokasi BLC milik ketua tim.
            </p>
          </div>
          <span className="tl-header-icon"><Building2 size={29} /></span>
        </section>
      </section>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="card tl-stat-card h-100">
          <div className="card-body flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Total Lokasi</p>
              <h2 className="mt-2 text-3xl font-extrabold text-slate-900">{lokasis.length}</h2>
            </div>
            <div className="tl-stat-icon tl-icon-blue">
              <Building2 size={23} />
            </div>
          </div>
        </div>

        <div className="card tl-stat-card h-100">
          <div className="card-body flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Aktif</p>
              <h2 className="mt-2 text-3xl font-extrabold text-emerald-700">{totalAktif}</h2>
            </div>
            <div className="tl-stat-icon tl-icon-green">
              <CheckCircle size={23} />
            </div>
          </div>
        </div>

        <div className="card tl-stat-card h-100">
          <div className="card-body flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Nonaktif</p>
              <h2 className="mt-2 text-3xl font-extrabold text-orange-600">{totalNonaktif}</h2>
            </div>
            <div className="tl-stat-icon tl-icon-orange">
              <Xcircle size={23} />
            </div>
          </div>
        </div>
      </section>

      <section className="card tl-table-card">
        <div className="card-header flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <h3 className="font-bold text-slate-900">Daftar Lokasi BLC</h3>
            <p className="mt-1 text-sm text-slate-500">Lokasi BLC yang terorganisir.</p>
          </div>
          <button onClick={bukaModal} className="btn btn-primary">
            <Plus size={18} /> Tambah Lokasi
          </button>
        </div>

        <div className="card-body border-bottom">
          <div className="position-relative w-100 md:w-400px">
            <Search size={18} className="position-absolute top-50 start-0 translate-middle-y ms-4 text-muted" />
            <input 
              type="text" 
              value={kataKunci} 
              onChange={(e) => setKataKunci(e.target.value)} 
              placeholder="Cari nama lokasi..." 
              className="form-control form-control-solid ps-10" />
          </div>
        </div>

        <div className="table-responsive">
          <table className="table table-row-bordered table-row-dashed align-middle" style={{ minWidth: 850 }}>
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-5 py-4">No.</th>
                <th className="px-5 py-4">Nama BLC</th>
                <th className="px-5 py-4">Alamat</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4 text-center">Aksi</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {lokasiTampil.length > 0 ? (
                lokasiTampil.map((item, index) => (
                  <tr key={item.id} className="transition hover:bg-slate-50">
                    <td className="px-5 py-4 text-slate-500">{index + 1}</td>
                    <td className="px-5 py-4">
                      <p className="font-semibold text-slate-800">{item.nama_blc}</p>
                    </td>
                    <td className="px-5 py-4">
                      <p className="text-slate-600">{item.alamat || "-"}</p>
                    </td>
                    <td className="px-5 py-4">
                      <span className={item.aktif ? "text-emerald-600" : "text-orange-600"}>
                        {item.aktif ? "Aktif" : "Nonaktif"}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-center">
                      <div className="flex items-center justify-center gap-2">
                        {modeEdit && form.id === item.id ? (
                          <button 
                            onClick={tutupModal} 
                            title="Batal edit" 
                            className="btn btn-sm btn-light"
                          >
                            <X size={16} /> Batal
                          </button>
                        ) : modeEdit ? (
                          <button 
                            onClick={simpan} 
                            title="Simpan perubahan" 
                            className="btn btn-primary"
                          >
                            <Save size={16} /> Simpan
                          </button>
                        ) : (
                          <button 
                            onClick={() => bukaModal(item)} 
                            title="Edit lokasi" 
                            className="btn btn-sm btn-warning"
                          >
                            <Edit2 size={16} /> Edit
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="px-5 py-12 text-center text-slate-400">
                    Tidak ada lokasi BLC ditemukan.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="card-body border-top py-3">
          <p className="text-xs text-slate-400">
            Menampilkan {lokasiTampil.length} dari {lokasis.length} lokasi
          </p>
        </div>
      </section>

      {modalTerbuka && (
        <div className="modal fade show" role="dialog" aria-modal="true" aria-label="Manajemen Lokasi BLC">
          <div className="modal-dialog modal-dialog-centered modal-md">
            <div className="modal-content">
              <div className="modal-header flex items-center justify-content-between gap-3">
                <div>
                  <h3 className="text-lg font-bold text-slate-900">
                    {modeEdit && form.id ? "Edit Lokasi" : "Tambah Lokasi Baru"}
                  </h3>
                  <p className="mt-1 text-sm text-slate-500">
                    {modeEdit ? "Lengkapi informasi pengubahan" : "Lengkapi informasi lokasi baru"}
                  </p>
                </div>
                <button onClick={tutupModal} aria-label="Tutup modal" className="btn btn-sm btn-icon">
                  <X size={20} />
                </button>
              </div>
              <form onSubmit={simpan}>
                <div className="modal-body d-grid gap-4">
                  <div>
                    <label className="tl-form-label">Nama BLC</label>
                    <input 
                      type="text" 
                      required 
                      value={form.nama_blc} 
                      onChange={(e) => setForm({ ...form, nama_blc: e.target.value })} 
                      placeholder="Contoh: BLC Kota, BLC Kabupaten" 
                      className="form-control form-control-solid" />
                  </div>

                  <div>
                    <label className="tl-form-label">Alamat</label>
                    <input 
                      type="text" 
                      value={form.alamat || ""} 
                      onChange={(e) => setForm({ ...form, alamat: e.target.value })} 
                      placeholder="Alamat lengkap BLC" 
                      className="form-control form-control-solid" />
                  </div>

                  <div>
                    <label className="tl-form-label">Status</label>
                    <select 
                      value={form.aktif ? "Aktif" : "Nonaktif"} 
                      onChange={(e) => setForm({ ...form, aktif: e.target.value === "Aktif" })} 
                      className="form-select form-select-solid"
                    >
                      <option value="Aktif">Aktif</option>
                      <option value="Nonaktif">Nonaktif</option>
                    </select>
                  </div>

                  <div>
                    <label className="tl-form-label">Kapasitas Slot Komputer</label>
                    <input 
                      type="number" 
                      value={form.jumlah_slot_computer || ""} 
                      onChange={(e) => setForm({ ...form, jumlah_slot_computer: Number(e.target.value) || null })} 
                      placeholder="Jumlah slot komputer" 
                      className="form-control form-control-solid" />
                    <p className="text-xs text-slate-500">
                      Field opsional. hanya untuk whitelist perubahan data.
                    </p>
                  </div>

                  <div>
                    <label className="tl-form-label">Jadwal BLC</label>
                    <input 
                      type="text" 
                      value={form.jadwal_blc || ""} 
                      onChange={(e) => setForm({ ...form, jadwal_blc: e.target.value })} 
                      placeholder="Contoh: Senin-Jumat 08.00-16.00" 
                      className="form-control form-control-solid" />
                  </div>

                  <div>
                    <label className="tl-form-label">Kontak</label>
                    <input 
                      type="text" 
                      value={form.kontak || ""} 
                      onChange={(e) => setForm({ ...form, kontak: e.target.value })} 
                      placeholder="Contoh: 0811112222" 
                      className="form-control form-control-solid" />
                  </div>
                </div>
                <div className="modal-footer">
                  <button type="button" onClick={tutupModal} className="btn btn-light">Batal</button>
                  <button type="submit" className="btn btn-primary">
                    <Save size={16} />
                    {modeEdit && form.id ? "Perubahan" : "Simpan"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}