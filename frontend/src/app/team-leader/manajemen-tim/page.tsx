"use client";

import { useMemo, useState, useEffect } from "react";
import { Search, Plus, Users, Pencil, Save, Building2, UserCheck, MapPinned, X, CheckCircle, MapPin, LogOut } from "lucide-react";
import { apiGet, apiPatch } from "@/lib/api";
import { useAuth } from "@/app/_shared/hooks useAuth";

type TimBlc = {
  id: number;
  nama_lengkap: string;
  role: string;
  gender?: string | null;
  email?: string | null;
  phone?: string | null;
  avatar?: string | null;
  lokasi_blc_id?: number | null;
  nama_lokasi?: string | null;
  username?: string | null;
  is_delete: boolean;
  created_at?: string;
  updated_at?: string;
};

type FormTimBlc = {
  nama_lengkap: string;
  role?: string;
  gender?: string | null;
  email?: string | null;
  phone?: string | null;
  avatar?: string | null;
  is_delete: boolean;
};

export default function ManajemenTimPage() {
  const { user, hasRole } = useAuth();
  const [timBlc, setTimBlc] = useState<TimBlc[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [modalTerbuka, setModalTerbuka] = useState(false);
  const [modeEdit, setModeEdit] = useState(false);
  const [form, setForm] = useState<FormTimBlc>({
    nama_lengkap: "",
    role: "instruktur",
    gender: null,
    email: "",
    phone: "",
    avatar: "",
    is_delete: false,
  });
  const [kataKunci, setKataKunci] = useState("");
  const [filterStatus, setFilterStatus] = useState("semua");

  useEffect(() => {
    async function ambilData() {
      setLoading(true);
      try {
        const response = await apiGet<{ data: any }>("/tim-blc/cakupan");
        const data = Array.isArray(response.data) ? response.data : [response.data].filter(Boolean);
        setTimBlc(data);
        setError(null);
      } catch (err: any) {
        setError("Gagal mengambil data tim: " + (err instanceof Error ? err.message : "Unknown error"));
        setTimBlc([]);
      } finally {
        setLoading(false);
      }
    }
    ambilData();
  }, []);

  const timTampil = useMemo(() => {
    return timBlc.filter((item) => {
      const pencarian = kataKunci.toLowerCase();
      const namaMatch = item.nama_lengkap.toLowerCase().includes(pencarian);
      const emailMatch = (item.email ?? "").toLowerCase().includes(pencarian);
      const phoneMatch = (item.phone ?? "").toLowerCase().includes(pencarian);

      if (filterStatus === "semua") return namaMatch || emailMatch || phoneMatch;
      if (filterStatus === "aktif") return !item.is_delete && (namaMatch || emailMatch || phoneMatch);
      if (filterStatus === "nonaktif") return item.is_delete && (namaMatch || emailMatch || phoneMatch);
      return namaMatch || emailMatch || phoneMatch;
    });
  }, [timBlc, kataKunci, filterStatus]);

  const bukaModal = (item?: TimBlc) => {
    setModeEdit(!!item);
    const baru: FormTimBlc = {
      nama_lengkap: item?.nama_lengkap ?? "",
      role: "instruktur",
      gender: item?.gender ?? null,
      email: item?.email ?? "",
      phone: item?.phone ?? "",
      avatar: item?.avatar ?? "",
      is_delete: item?.is_delete ?? false,
    };
    setForm(baru);
    setModalTerbuka(true);
  };

  const tutupModal = () => {
    setModalTerbuka(false);
    setForm({
      nama_lengkap: "",
      role: "instruktur",
      gender: null,
      email: "",
      phone: "",
      avatar: "",
      is_delete: false,
    });
  };

  const simpan = async () => {
    if (!form.nama_lengkap.trim()) {
      return setError("Nama lengkap wajib diisi");
    }

    try {
      if (modeEdit && form.id) {
        await apiPatch(`/tim-blc/${form.id}`, {
          nama_lengkap: form.nama_lengkap,
          role: "instruktur",
          gender: form.gender,
          email: form.email || null,
          phone: form.phone || null,
          avatar: form.avatar || null,
          is_delete: form.is_delete,
        });
      } else {
        setError("Method POST tidak tersedia di halaman ini");
      }
      tutupModal();
      await ambilData();
    } catch (err: any) {
      setError("Gagal menyimpan: " + (err instanceof Error ? err.message : "Unknown error"));
    }
  };

  const hapus = async (id: number) => {
    if (!hasRole('superadmin')) {
      return setError("Hanya superadmin yang bisa menghapus data");
    }
    // TODO: panggil API delete
    setError("Dihapus");
    tutupModal();
    await ambilData();
  };

  const totalAktif = timBlc.filter((t) => !t.is_delete).length;
  const totalNonaktif = timBlc.filter((t) => t.is_delete).length;

  return (
    <div className="tl-page">
      <section className="card tl-page-header">
        <div className="card-body d-flex align-items-center justify-content-between gap-4">
          <div>
            <p className="text-white-50 fs-8 fw-semibold text-uppercase tracking-wider mb-2">
              Team Leader / Manajemen Tim
            </p>
            <h1 className="fs-2 fw-bolder mb-2">Manajemen Personil Tim BLC</h1>
            <p className="text-white-50 fs-7 lh-lg mb-0">
              Kelola personil dan penempatan instruktur di setiap tim BLC.
            </p>
          </div>
          <span className="tl-header-icon"><Users size={29} /></span>
        </section>
      </section>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="card tl-stat-card h-100">
          <div className="card-body flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Total Anggota</p>
              <h2 className="mt-2 text-3xl font-extrabold text-slate-900">{timBlc.length}</h2>
            </div>
            <div className="tl-stat-icon tl-icon-blue">
              <UserCheck size={23} />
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
            <h3 className="font-bold text-slate-900">Daftar Anggota Tim</h3>
            <p className="mt-1 text-sm text-slate-500">Personil yang terorganisir di under BLC.</p>
          </div>
          <button onClick={bukaModal} className="btn btn-primary">
            <Plus size={18} /> Tambah Anggota
          </button>
        </div>

        <div className="card-body border-bottom">
          <div className="position-relative w-100 md:w-400px">
            <Search size={18} className="position-absolute top-50 start-0 translate-middle-y ms-4 text-muted" />
            <input 
              type="text" 
              value={kataKunci} 
              onChange={(e) => setKataKunci(e.target.value)} 
              placeholder="Cari nama, email, atau telepon..." 
              className="form-control form-control-solid ps-10" />
          </div>
        </div>

        <div className="table-responsive">
          <table className="table table-row-bordered table-row-dashed align-middle" style={{ minWidth: 850 }}>
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-5 py-4">No.</th>
                <th className="px-5 py-4">Nama</th>
                <th className="px-5 py-4">Role</th>
                <th className="px-5 py-4">Email</th>
                <th className="px-5 py-4">Telepon</th>
                <th className="px-5 py-4">Lokasi BLC</th>
                <th className="px-5 py-4 text-center">Status</th>
                <th className="px-5 py-4 text-center">Aksi</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {timTampil.length > 0 ? (
                timTampil.map((item, index) => (
                  <tr key={item.id} className="transition hover:bg-slate-50">
                    <td className="px-5 py-4 text-slate-500">{index + 1}</td>
                    <td className="px-5 py-4">
                      <p className="font-semibold text-slate-800">{item.nama_lengkap}</p>
                    </td>
                    <td className="px-5 py-4">
                      <span className={item.role === "instruktur" ? "text-emerald-600" : "text-orange-600"}>
                        {item.role}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <p className="text-slate-600">{item.email || "-"}</p>
                    </td>
                    <td className="px-5 py-4">
                      <p className="text-slate-600">{item.phone || "-"}</p>
                    </td>
                    <td className="px-5 py-4">
                      <p className="text-slate-600">{item.nama_lokasi || "Belum ditempatkan"}</p>
                    </td>
                    <td className="px-5 py-4">
                      <span className={item.is_delete ? "text-orange-600" : "text-emerald-700"}>
                        {item.is_delete ? "Nonaktif" : "Aktif"}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-center">
                      <div className="flex items-center justify-center gap-2">
                        {hasRole('superadmin') && (
                          <button 
                            onClick={() => hapus(item.id)} 
                            title="Hapus anggota" 
                            className="btn btn-sm btn-danger"
                          >
                            <X size={16} /> Hapus
                          </button>
                        )}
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
                            title="Edit anggota" 
                            className="btn btn-sm btn-warning"
                          >
                            <Pencil size={16} /> Edit
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={8} className="px-5 py-12 text-center text-slate-400">
                    Tidak ada anggota tim ditemukan.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="card-body border-top py-3">
          <p className="text-xs text-slate-400">
            Menampilkan {timTampil.length} dari {timBlc.length} personil tim
          </p>
        </div>
      </section>

      {modalTerbuka && (
        <div className="modal fade show" role="dialog" aria-modal="true" aria-label="Personil Tim BLC">
          <div className="modal-dialog modal-dialog-centered modal-lg">
            <div className="modal-content">
              <div className="modal-header flex items-center justify-content-between gap-3">
                <div>
                  <h3 className="text-lg font-bold text-slate-900">
                    {modeEdit && form.id ? "Edit Anggota" : "Tambah Anggota Baru"}
                  </h3>
                  <p className="mt-1 text-sm text-slate-500">
                    {modeEdit ? "Lengkapi informasi pengubahan" : "Lengkapi informasi personil baru"}
                  </p>
                </div>
                <button onClick={tutupModal} aria-label="Tutup modal" className="btn btn-sm btn-icon">
                  <X size={20} />
                </button>
              </div>
              <form onSubmit={simpan}>
                <div className="modal-body d-grid gap-4">
                  <div>
                    <label className="tl-form-label">Nama Lengkap</label>
                    <input 
                      type="text" 
                      required 
                      value={form.nama_lengkap} 
                      onChange={(e) => setForm({ ...form, nama_lengkap: e.target.value })} 
                      placeholder="Contoh: Rudi Hartono, S.Kom" 
                      className="form-control form-control-solid" />
                  </div>

                  <div>
                    <label className="tl-form-label">Role</label>
                    <select 
                      value={form.role || "instruktur"} 
                      onChange={(e) => setForm({ ...form, role: e.target.value })} 
                      className="form-select form-select-solid"
                    >
                      <option value="instruktur">Instruktur</option>
                      <option value="koordinator">Koordinator</option>
                    </select>
                  </div>

                  <div>
                    <label className="tl-form-label">Gender</label>
                    <select 
                      value={form.gender ?? ""} 
                      onChange={(e) => setForm({ ...form, gender: e.target.value || null })} 
                      className="form-select form-select-solid"
                    >
                      <option value="L">Laki-laki</option>
                      <option value="P">Perempuan</option>
                      <option value="">Tidak ditentukan</option>
                    </select>
                  </div>

                  <div>
                    <label className="tl-form-label">Email</label>
                    <input 
                      type="email" 
                      value={form.email || ""} 
                      onChange={(e) => setForm({ ...form, email: e.target.value })} 
                      placeholder="contoh@blc.go.id" 
                      className="form-control form-control-solid" />
                    <p className="text-xs text-slate-500">
                      {modeEdit ? "Hanya diisi jika perubahan identitas" : "Wajib diisi untuk instruktur"}
                    </p>
                  </div>

                  <div>
                    <label className="tl-form-label">Telepon</label>
                    <input 
                      type="text" 
                      value={form.phone || ""} 
                      onChange={(e) => setForm({ ...form, phone: e.target.value })} 
                      placeholder="Contoh: 0811111111" 
                      className="form-control form-control-solid" />
                  </div>

                  <div>
                    <label className="tl-form-label">Avatar</label>
                    <input 
                      type="text" 
                      value={form.avatar || ""} 
                      onChange={(e) => setForm({ ...form, avatar: e.target.value })} 
                      placeholder="contoh: rudi.jpg" 
                      className="form-control form-control-solid" />
                  </div>

                  <div>
                    <label className="tl-form-label">Status</label>
                    <select 
                      value={form.is_delete ? "Nonaktif" : "Aktif"} 
                      onChange={(e) => setForm({ ...form, is_delete: e.target.value === "Nonaktif" })} 
                      className="form-select form-select-solid"
                    >
                      <option value="Aktif">Aktif</option>
                      <option value="Nonaktif">Nonaktif</option>
                    </select>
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