"use client";

import { type FormEvent, useState } from "react";
import {
  AtSign,
  Building2,
  ChevronRight,
  Home,
  IdCard,
  Info,
  Mail,
  MapPin,
  Pencil,
  Phone,
  RotateCcw,
  Save,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { useCrudNotification } from "@/components/CrudNotification";

type ProfilKoordinatorData = {
  namaLengkap: string;
  username: string;
  email: string;
  telepon: string;
  nip: string;
  areaKerja: string;
  alamatKantor: string;
  aktif: boolean;
};

const INITIAL_PROFIL: ProfilKoordinatorData = {
  namaLengkap: "Rina Wulandari",
  username: "koordinator1",
  email: "rina@blc.surabaya.go.id",
  telepon: "081234567801",
  nip: "199001012015032001",
  areaKerja: "Kantor Pusat BLC Surabaya",
  alamatKantor: "Jl. Sedati No. 1, Surabaya",
  aktif: true,
};

export default function ProfilKoordinatorPage() {
  const { showNotification } = useCrudNotification();
  const [profil, setProfil] = useState<ProfilKoordinatorData>(INITIAL_PROFIL);
  const [form, setForm] = useState<ProfilKoordinatorData>(INITIAL_PROFIL);

  const inisial = profil.namaLengkap.trim().charAt(0).toUpperCase() || "K";

  const simpanProfil = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const namaBersih = form.namaLengkap.trim();
    const emailBersih = form.email.trim();
    if (!namaBersih) {
      showNotification({
        type: "error",
        title: "Gagal menyimpan",
        message: "Nama lengkap wajib diisi.",
      });
      return;
    }
    if (emailBersih && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailBersih)) {
      showNotification({
        type: "error",
        title: "Format email tidak valid",
        message: "Periksa kembali alamat email yang dimasukkan.",
      });
      return;
    }
    const next = {
      ...form,
      namaLengkap: namaBersih,
      email: emailBersih,
      telepon: form.telepon.trim(),
    };
    setProfil(next);
    setForm(next);
    showNotification({
      type: "success",
      title: "Profil diperbarui",
      message: "Perubahan profil koordinator berhasil disimpan.",
    });
  };

  const resetForm = () => {
    setForm(profil);
  };

  return (
    <main>
      <section className="card profil-hero-card">
        <div className="profil-hero-cover">
          <div
            className="d-flex align-items-center justify-content-between h-100 px-5 px-lg-7 position-relative"
            style={{ zIndex: 2 }}
          >
            <div className="profil-hero-breadcrumb d-flex align-items-center gap-2">
              <Home size={17} />
              <span>Akun</span>
              <ChevronRight size={16} />
              <span>Profil</span>
            </div>
          </div>
        </div>

        <div className="card-body px-5 px-lg-7 pb-6 pt-0">
          <div className="d-flex flex-column flex-md-row align-items-md-end justify-content-between gap-4">
            <div className="d-flex flex-column flex-sm-row align-items-sm-end gap-4">
              <div className="profil-hero-avatar" aria-hidden="true">
                {inisial}
              </div>
              <div className="pt-1">
                <div className="d-flex flex-wrap align-items-center gap-2 mb-1">
                  <h1 className="fs-2 fw-bolder text-gray-900 mb-0">{profil.namaLengkap}</h1>
                  <span
                    className={`koordinator-dot-badge ${profil.aktif ? "tone-green" : "tone-orange"}`}
                  >
                    {profil.aktif ? "Akun Aktif" : "Nonaktif"}
                  </span>
                </div>
                <div className="d-flex flex-wrap align-items-center gap-3 text-gray-600 fs-7">
                  <span className="d-inline-flex align-items-center gap-1 fw-semibold text-primary">
                    <ShieldCheck size={15} /> Koordinator BLC Surabaya
                  </span>
                  <span className="text-gray-400">|</span>
                  <span>@{profil.username}</span>
                </div>
              </div>
            </div>

            <div className="d-inline-flex align-items-center gap-2 text-gray-700 fs-7 fw-semibold bg-light-primary px-4 py-2 rounded-pill">
              <MapPin size={15} className="text-primary" />
              <span>{profil.areaKerja}</span>
            </div>
          </div>
        </div>
      </section>

      <section className="row g-5 mt-1">
        <div className="col-lg-5 col-xl-4">
          <div className="card profil-summary-card h-100">
            <div className="profil-summary-header d-flex align-items-center gap-3">
              <span
                className="symbol symbol-45px flex-shrink-0"
                aria-hidden="true"
              >
                <span className="symbol-label bg-white text-primary rounded-circle">
                  <UserRound size={20} />
                </span>
              </span>
              <div>
                <h2 className="fs-5 fw-bold mb-0">Ringkasan Akun</h2>
                <p className="fs-8 mb-0 opacity-90">Informasi utama akun Anda</p>
              </div>
            </div>

            <div className="card-body p-5 d-flex flex-column gap-3">
              <div className="profil-info-row">
                <span className="symbol symbol-40px flex-shrink-0">
                  <span className="symbol-label bg-blue-100 text-blue-600">
                    <IdCard size={18} />
                  </span>
                </span>
                <div className="min-w-0">
                  <span className="text-muted fs-8 fw-semibold d-block">NIP</span>
                  <strong className="text-gray-900 fs-7 text-break">{profil.nip}</strong>
                </div>
              </div>

              <div className="profil-info-row">
                <span className="symbol symbol-40px flex-shrink-0">
                  <span className="symbol-label bg-blue-100 text-blue-600">
                    <Mail size={18} />
                  </span>
                </span>
                <div className="min-w-0">
                  <span className="text-muted fs-8 fw-semibold d-block">Email</span>
                  <strong className="text-gray-900 fs-7 text-break">{profil.email || "-"}</strong>
                </div>
              </div>

              <div className="profil-info-row">
                <span className="symbol symbol-40px flex-shrink-0">
                  <span className="symbol-label bg-blue-100 text-blue-600">
                    <Phone size={18} />
                  </span>
                </span>
                <div className="min-w-0">
                  <span className="text-muted fs-8 fw-semibold d-block">No. Telepon</span>
                  <strong className="text-gray-900 fs-7">{profil.telepon || "-"}</strong>
                </div>
              </div>

              <div className="profil-info-row">
                <span className="symbol symbol-40px flex-shrink-0">
                  <span className="symbol-label bg-blue-100 text-blue-600">
                    <Building2 size={18} />
                  </span>
                </span>
                <div className="min-w-0">
                  <span className="text-muted fs-8 fw-semibold d-block">Unit Kerja</span>
                  <strong className="text-gray-900 fs-7 d-block">{profil.areaKerja}</strong>
                  <span className="text-muted fs-8">{profil.alamatKantor}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="col-lg-7 col-xl-8">
          <form className="card profil-info-card h-100" onSubmit={simpanProfil} noValidate>
            <div className="card-header border-0 px-5 pt-5 pb-2 d-flex align-items-center gap-3">
              <span className="profil-form-icon" aria-hidden="true">
                <Pencil size={18} />
              </span>
              <div>
                <h2 className="fs-5 fw-bold text-gray-900 mb-0">Pengaturan Profil</h2>
                <p className="text-muted fs-7 mb-0">
                  Perbarui informasi profil Anda dengan data terbaru
                </p>
              </div>
            </div>

            <div className="card-body px-5 py-4">
              <div className="row g-4">
                <div className="col-md-6">
                  <label htmlFor="koord-nama" className="form-label fw-semibold text-gray-800">
                    Nama Lengkap <span className="text-danger">*</span>
                  </label>
                  <div className="input-group profil-input-group">
                    <span className="input-group-text">
                      <UserRound size={16} />
                    </span>
                    <input
                      id="koord-nama"
                      className="form-control"
                      value={form.namaLengkap}
                      onChange={(event) =>
                        setForm((prev) => ({ ...prev, namaLengkap: event.target.value }))
                      }
                      placeholder="Masukkan nama lengkap"
                      required
                    />
                  </div>
                </div>

                <div className="col-md-6">
                  <label htmlFor="koord-username" className="form-label fw-semibold text-gray-800">
                    Username
                  </label>
                  <div className="input-group profil-input-group">
                    <span className="input-group-text">
                      <AtSign size={16} />
                    </span>
                    <input
                      id="koord-username"
                      className="form-control bg-light"
                      value={form.username}
                      readOnly
                    />
                  </div>
                </div>

                <div className="col-md-6">
                  <label htmlFor="koord-nip" className="form-label fw-semibold text-gray-800">
                    NIP
                  </label>
                  <div className="input-group profil-input-group">
                    <span className="input-group-text">
                      <IdCard size={16} />
                    </span>
                    <input
                      id="koord-nip"
                      className="form-control bg-light"
                      value={form.nip}
                      readOnly
                    />
                  </div>
                </div>

                <div className="col-md-6">
                  <label htmlFor="koord-unit" className="form-label fw-semibold text-gray-800">
                    Unit Kerja
                  </label>
                  <div className="input-group profil-input-group">
                    <span className="input-group-text">
                      <Building2 size={16} />
                    </span>
                    <input
                      id="koord-unit"
                      className="form-control bg-light"
                      value={form.areaKerja}
                      readOnly
                    />
                  </div>
                </div>

                <div className="col-12">
                  <div className="profil-nip-notice">
                    <Info size={16} className="flex-shrink-0" />
                    <span>NIP yang digunakan mengikuti data akun pengguna Anda.</span>
                  </div>
                </div>

                <div className="col-md-6">
                  <label htmlFor="koord-email" className="form-label fw-semibold text-gray-800">
                    Email
                  </label>
                  <div className="input-group profil-input-group">
                    <span className="input-group-text">
                      <Mail size={16} />
                    </span>
                    <input
                      id="koord-email"
                      type="email"
                      className="form-control"
                      value={form.email}
                      onChange={(event) =>
                        setForm((prev) => ({ ...prev, email: event.target.value }))
                      }
                      placeholder="nama@blc.surabaya.go.id"
                    />
                  </div>
                </div>

                <div className="col-md-6">
                  <label htmlFor="koord-telepon" className="form-label fw-semibold text-gray-800">
                    No. Telepon
                  </label>
                  <div className="input-group profil-input-group">
                    <span className="input-group-text">
                      <Phone size={16} />
                    </span>
                    <input
                      id="koord-telepon"
                      type="tel"
                      className="form-control"
                      value={form.telepon}
                      onChange={(event) =>
                        setForm((prev) => ({ ...prev, telepon: event.target.value }))
                      }
                      placeholder="08xxxxxxxxxx"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="card-footer border-0 bg-transparent d-flex justify-content-end gap-3 px-5 pb-5 pt-2">
              <button
                type="button"
                className="btn btn-light d-inline-flex align-items-center gap-2"
                onClick={resetForm}
              >
                <RotateCcw size={15} /> Reset
              </button>
              <button
                type="submit"
                className="btn btn-primary d-inline-flex align-items-center gap-2"
              >
                <Save size={16} /> Simpan Perubahan
              </button>
            </div>
          </form>
        </div>
      </section>
    </main>
  );
}
