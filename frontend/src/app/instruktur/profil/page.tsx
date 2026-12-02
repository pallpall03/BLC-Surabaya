"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  AtSign,
  Award,
  BadgeCheck,
  Building2,
  ChevronRight,
  Home,
  IdCard,
  Info,
  Mail,
  MapPin,
  Pencil,
  RotateCcw,
  Save,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import HeaderHalaman from "@/components/instruktur/HeaderHalaman";
import {
  getProfilInstruktur,
  updateProfilInstruktur,
  type ProfilInput,
  type ProfilInstruktur,
} from "./api";

const FORM_KOSONG: ProfilInput = {
  kantor_ku_user_id: null,
  bidang_keahlian: null,
  riwayat_pendidikan: null,
  riwayat_pelatihan: null,
};

const bersihkan = (nilai: string) => nilai.trim() || null;

export default function ProfilInstrukturPage() {
  const [profil, setProfil] = useState<ProfilInstruktur | null>(null);
  const [form, setForm] = useState<ProfilInput>(FORM_KOSONG);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const muatProfil = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await getProfilInstruktur();
      setProfil(data);
      setForm({
        kantor_ku_user_id: data.kantor_ku_user_id,
        bidang_keahlian: data.bidang_keahlian,
        riwayat_pendidikan: data.riwayat_pendidikan,
        riwayat_pelatihan: data.riwayat_pelatihan,
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Gagal memuat profil instruktur.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(muatProfil);
  }, [muatProfil]);

  const simpan = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    setSuccess("");
    try {
      const data = await updateProfilInstruktur({
        kantor_ku_user_id: bersihkan(form.kantor_ku_user_id ?? ""),
        bidang_keahlian: bersihkan(form.bidang_keahlian ?? ""),
        riwayat_pendidikan: bersihkan(form.riwayat_pendidikan ?? ""),
        riwayat_pelatihan: bersihkan(form.riwayat_pelatihan ?? ""),
      });
      setProfil(data);
      setForm({
        kantor_ku_user_id: data.kantor_ku_user_id,
        bidang_keahlian: data.bidang_keahlian,
        riwayat_pendidikan: data.riwayat_pendidikan,
        riwayat_pelatihan: data.riwayat_pelatihan,
      });
      setSuccess("Profil instruktur berhasil disimpan.");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Gagal menyimpan profil instruktur.");
    } finally {
      setSaving(false);
    }
  };

  const resetForm = () => {
    if (!profil) return;
    setForm({
      kantor_ku_user_id: profil.kantor_ku_user_id,
      bidang_keahlian: profil.bidang_keahlian,
      riwayat_pendidikan: profil.riwayat_pendidikan,
      riwayat_pelatihan: profil.riwayat_pelatihan,
    });
    setError("");
    setSuccess("");
  };

  return (
    <main>
      {error && (
        <div role="alert" className="alert alert-danger d-flex flex-wrap align-items-center justify-content-between gap-3 mb-5">
          <span>{error}</span>
          {!profil && (
            <button type="button" className="btn btn-sm btn-light-danger" onClick={() => void muatProfil()}>
              Coba lagi
            </button>
          )}
        </div>
      )}
      {success && <div role="status" className="alert alert-success mb-5">{success}</div>}

      {loading ? (
        <>
          <HeaderHalaman
            icon={UserRound}
            judul="Profil instruktur"
            deskripsi="Identitas, penempatan BLC, dan detail keahlian instruktur."
          />
          <div className="card">
            <div className="card-body instruktur-loading" role="status">
              <span className="instruktur-spinner" aria-hidden="true" />
              <span>Memuat profil instruktur...</span>
            </div>
          </div>
        </>
      ) : profil ? (
        <>
          <section className="card instruktur-profil-hero">
            <div className="instruktur-profil-cover">
              <div
                className="d-flex align-items-center justify-content-between h-100 px-5 px-lg-7 position-relative"
                style={{ zIndex: 2 }}
              >
                <div className="instruktur-profil-breadcrumb d-flex align-items-center gap-2">
                  <Home size={17} />
                  <span>Akun</span>
                  <ChevronRight size={16} />
                  <span>Profil Instruktur</span>
                </div>
              </div>
            </div>

            <div className="card-body px-5 px-lg-7 pb-6 pt-0">
              <div className="d-flex flex-column flex-md-row align-items-md-end justify-content-between gap-4">
                <div className="d-flex flex-column flex-sm-row align-items-sm-end gap-4">
                  <div className="instruktur-profil-avatar" aria-hidden="true">
                    {profil.pengguna.nama_lengkap.charAt(0).toUpperCase()}
                  </div>
                  <div className="pt-1">
                    <div className="d-flex flex-wrap align-items-center gap-2 mb-1">
                      <h1 className="fs-2 fw-bolder text-gray-900 mb-0">
                        {profil.pengguna.nama_lengkap}
                      </h1>
                      <span
                        className={`badge ${
                          profil.is_aktif ? "bg-light-success text-success" : "bg-light-danger text-danger"
                        } fs-8 px-3 py-2`}
                      >
                        <BadgeCheck size={14} className="me-1" />
                        {profil.is_aktif ? "Akun Aktif" : "Nonaktif"}
                      </span>
                    </div>
                    <div className="d-flex flex-wrap align-items-center gap-3 text-gray-600 fs-7">
                      <span className="d-inline-flex align-items-center gap-1 fw-semibold text-primary">
                        <ShieldCheck size={15} /> Instruktur BLC Surabaya
                      </span>
                      {profil.pengguna.username && (
                        <>
                          <span className="text-gray-400">|</span>
                          <span>@{profil.pengguna.username}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div className="d-inline-flex align-items-center gap-2 text-gray-700 fs-7 fw-semibold bg-light-primary px-4 py-2 rounded-pill">
                  <MapPin size={15} className="text-primary" />
                  <span>{profil.lokasi_blc.nama_blc}</span>
                </div>
              </div>
            </div>
          </section>

          <section className="row g-5 mt-1">
            <div className="col-lg-5 col-xl-4">
              <div className="card instruktur-profil-summary h-100">
                <div className="instruktur-profil-summary-header d-flex align-items-center gap-3">
                  <span className="symbol symbol-45px flex-shrink-0" aria-hidden="true">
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
                  <div className="instruktur-profil-info-row">
                    <span className="symbol symbol-40px flex-shrink-0">
                      <span className="symbol-label bg-light-primary text-primary">
                        <IdCard size={18} />
                      </span>
                    </span>
                    <div className="min-w-0">
                      <span className="text-muted fs-8 fw-semibold d-block">NIP</span>
                      <strong className="text-gray-900 fs-7 text-break">
                        {profil.nip || "Belum diisi"}
                      </strong>
                    </div>
                  </div>

                  <div className="instruktur-profil-info-row">
                    <span className="symbol symbol-40px flex-shrink-0">
                      <span className="symbol-label bg-light-primary text-primary">
                        <Mail size={18} />
                      </span>
                    </span>
                    <div className="min-w-0">
                      <span className="text-muted fs-8 fw-semibold d-block">Email</span>
                      <strong className="text-gray-900 fs-7 text-break">
                        {profil.pengguna.email || "-"}
                      </strong>
                    </div>
                  </div>

                  <div className="instruktur-profil-info-row">
                    <span className="symbol symbol-40px flex-shrink-0">
                      <span className="symbol-label bg-light-primary text-primary">
                        <AtSign size={18} />
                      </span>
                    </span>
                    <div className="min-w-0">
                      <span className="text-muted fs-8 fw-semibold d-block">Username</span>
                      <strong className="text-gray-900 fs-7">
                        {profil.pengguna.username ? `@${profil.pengguna.username}` : "-"}
                      </strong>
                    </div>
                  </div>

                  <div className="instruktur-profil-info-row">
                    <span className="symbol symbol-40px flex-shrink-0">
                      <span className="symbol-label bg-light-primary text-primary">
                        <Building2 size={18} />
                      </span>
                    </span>
                    <div className="min-w-0">
                      <span className="text-muted fs-8 fw-semibold d-block">Penempatan BLC</span>
                      <strong className="text-gray-900 fs-7 d-block">
                        {profil.lokasi_blc.nama_blc}
                      </strong>
                      <span className="text-muted fs-8">
                        {profil.lokasi_blc.alamat || "Alamat BLC belum diisi."}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="col-lg-7 col-xl-8">
              <form className="card instruktur-profil-card h-100" onSubmit={simpan}>
                <div className="card-header border-0 px-5 pt-5 pb-2 d-flex align-items-center justify-content-start gap-3">
                  <span className="instruktur-profil-form-icon" aria-hidden="true">
                    <Pencil size={18} />
                  </span>
                  <div>
                    <h2 className="fs-5 fw-bold text-gray-900 mb-0">Pengaturan Profil</h2>
                    <p className="text-muted fs-7 mb-0">
                      Perbarui data profil dan keahlian instruktur Anda
                    </p>
                  </div>
                </div>

                <div className="card-body px-5 py-4">
                  <div className="row g-4">
                    <div className="col-md-6">
                      <label htmlFor="kantor_ku_user_id" className="form-label fw-semibold text-gray-800">
                        ID Kantor Ku
                      </label>
                      <div className="input-group instruktur-profil-input-group">
                        <span className="input-group-text">
                          <UserRound size={16} />
                        </span>
                        <input
                          id="kantor_ku_user_id"
                          className="form-control"
                          value={form.kantor_ku_user_id ?? ""}
                          onChange={(e) => setForm((f) => ({ ...f, kantor_ku_user_id: e.target.value }))}
                          placeholder="Masukkan ID Kantor Ku"
                        />
                      </div>
                    </div>

                    <div className="col-md-6">
                      <label htmlFor="nip" className="form-label fw-semibold text-gray-800">
                        NIP
                      </label>
                      <div className="input-group instruktur-profil-input-group">
                        <span className="input-group-text">
                          <IdCard size={16} />
                        </span>
                        <input
                          id="nip"
                          className="form-control bg-light"
                          value={profil.nip ?? ""}
                          readOnly
                        />
                      </div>
                    </div>

                    <div className="col-12">
                      <div className="instruktur-profil-notice">
                        <Info size={16} className="flex-shrink-0" />
                        <span>NIP dan penempatan BLC mengikuti data akun tim BLC Anda.</span>
                      </div>
                    </div>

                    <div className="col-12">
                      <label htmlFor="bidang_keahlian" className="form-label fw-semibold text-gray-800">
                        Bidang keahlian
                      </label>
                      <div className="input-group instruktur-profil-input-group">
                        <span className="input-group-text">
                          <Award size={16} />
                        </span>
                        <input
                          id="bidang_keahlian"
                          className="form-control"
                          value={form.bidang_keahlian ?? ""}
                          onChange={(e) => setForm((f) => ({ ...f, bidang_keahlian: e.target.value }))}
                          placeholder="Contoh: Aplikasi Perkantoran"
                        />
                      </div>
                    </div>

                    <div className="col-md-6">
                      <label htmlFor="riwayat_pendidikan" className="form-label fw-semibold text-gray-800">
                        Riwayat pendidikan
                      </label>
                      <textarea
                        id="riwayat_pendidikan"
                        className="form-control"
                        rows={4}
                        value={form.riwayat_pendidikan ?? ""}
                        onChange={(e) => setForm((f) => ({ ...f, riwayat_pendidikan: e.target.value }))}
                        placeholder="Tuliskan riwayat pendidikan"
                      />
                    </div>

                    <div className="col-md-6">
                      <label htmlFor="riwayat_pelatihan" className="form-label fw-semibold text-gray-800">
                        Riwayat pelatihan
                      </label>
                      <textarea
                        id="riwayat_pelatihan"
                        className="form-control"
                        rows={4}
                        value={form.riwayat_pelatihan ?? ""}
                        onChange={(e) => setForm((f) => ({ ...f, riwayat_pelatihan: e.target.value }))}
                        placeholder="Tuliskan riwayat pelatihan"
                      />
                    </div>
                  </div>
                </div>

                <div className="card-footer border-0 bg-transparent d-flex justify-content-end gap-3 px-5 pb-5 pt-2">
                  <button
                    type="button"
                    className="btn btn-light d-inline-flex align-items-center gap-2"
                    onClick={resetForm}
                    disabled={saving}
                  >
                    <RotateCcw size={15} /> Reset
                  </button>
                  <button
                    type="submit"
                    className="btn btn-primary d-inline-flex align-items-center gap-2"
                    disabled={saving}
                  >
                    <Save size={16} /> {saving ? "Menyimpan..." : "Simpan profil"}
                  </button>
                </div>
              </form>
            </div>
          </section>
        </>
      ) : (
        <HeaderHalaman
          icon={UserRound}
          judul="Profil instruktur"
          deskripsi="Identitas, penempatan BLC, dan detail keahlian instruktur."
        />
      )}
    </main>
  );
}
