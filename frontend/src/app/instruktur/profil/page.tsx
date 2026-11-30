"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { BadgeCheck, Building2, IdCard, Mail, MapPin, Save, UserCircle } from "lucide-react";
import HeaderHalaman from "../daftar_kelas/components/headerhalaman";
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

  return (
    <>
      <HeaderHalaman
        icon={UserCircle}
        judul="Profil instruktur"
        deskripsi="Identitas, penempatan BLC, dan detail keahlian instruktur."
      />

      {error && (
        <div role="alert" className="alert alert-danger d-flex flex-wrap align-items-center justify-content-between gap-3">
          <span>{error}</span>
          {!profil && <button type="button" className="btn btn-sm btn-light-danger" onClick={() => void muatProfil()}>Coba lagi</button>}
        </div>
      )}
      {success && <div role="status" className="alert alert-success">{success}</div>}

      {loading ? (
        <div className="card"><div className="card-body instruktur-loading" role="status">Memuat profil instruktur...</div></div>
      ) : profil ? (
        <div className="row g-6">
          <div className="col-xl-5">
            <div className="card mb-6">
              <div className="card-body">
                <div className="d-flex align-items-center gap-4">
                  <span className="symbol symbol-60px flex-shrink-0">
                    <span className="symbol-label bg-light-primary text-primary fs-2 fw-bold">
                      {profil.pengguna.nama_lengkap.charAt(0).toUpperCase()}
                    </span>
                  </span>
                  <div className="min-w-0">
                    <h2 className="fs-3 fw-bold text-gray-900 mb-1">{profil.pengguna.nama_lengkap}</h2>
                    <div className="d-flex flex-wrap align-items-center gap-2 text-gray-500 fs-7">
                      {profil.pengguna.email && <span className="d-inline-flex align-items-center gap-1"><Mail size={14} />{profil.pengguna.email}</span>}
                      {profil.pengguna.username && <span>@{profil.pengguna.username}</span>}
                    </div>
                  </div>
                </div>
                <div className="mt-5">
                  <span className={`badge ${profil.is_aktif ? "bg-light-success text-success" : "bg-light-danger text-danger"} fs-7`}>
                    <BadgeCheck size={14} className="me-1" />{profil.is_aktif ? "Profil aktif" : "Profil nonaktif"}
                  </span>
                </div>
                <div className="separator my-5" />
                <div className="d-flex align-items-center justify-content-between gap-3">
                  <span className="d-inline-flex align-items-center gap-2 text-gray-600"><IdCard size={17} />NIP</span>
                  <span className="fw-semibold text-gray-900">{profil.nip || "Belum diisi"}</span>
                </div>
              </div>
            </div>

            <div className="card">
              <div className="card-header">
                <div className="card-title d-flex align-items-center gap-2 fs-5 fw-bold"><Building2 size={19} className="text-primary" /> Penempatan BLC</div>
              </div>
              <div className="card-body">
                <div className="d-flex align-items-start gap-3 rounded bg-light-primary p-4">
                  <span className="symbol symbol-40px flex-shrink-0">
                    <span className="symbol-label bg-white text-primary"><MapPin size={20} /></span>
                  </span>
                  <div>
                    <div className="fs-5 fw-bold text-gray-900">{profil.lokasi_blc.nama_blc}</div>
                    <div className="fs-7 text-gray-600 mt-1">{profil.lokasi_blc.alamat || "Alamat BLC belum diisi."}</div>
                  </div>
                </div>
                <p className="fs-8 text-gray-500 mt-3 mb-0">Lokasi mengikuti penempatan pada data tim BLC dan tidak dapat diubah dari halaman profil.</p>
              </div>
            </div>
          </div>

          <div className="col-xl-7">
            <form className="card" onSubmit={simpan}>
              <div className="card-header">
                <div className="card-title fs-5 fw-bold">Detail profil</div>
              </div>
              <div className="card-body">
                <div className="row g-5">
                  <div className="col-md-6">
                    <label htmlFor="kantor_ku_user_id" className="form-label fw-semibold">ID Kantor Ku</label>
                    <input
                      id="kantor_ku_user_id"
                      className="form-control"
                      value={form.kantor_ku_user_id ?? ""}
                      onChange={(e) => setForm((f) => ({ ...f, kantor_ku_user_id: e.target.value }))}
                      placeholder="Masukkan ID Kantor Ku"
                    />
                  </div>
                  <div className="col-md-6">
                    <label htmlFor="nip" className="form-label fw-semibold">NIP</label>
                    <input id="nip" className="form-control bg-light" value={profil.nip ?? ""} readOnly />
                    <div className="form-text">NIP mengikuti akun pengguna.</div>
                  </div>
                  <div className="col-12">
                    <label htmlFor="bidang_keahlian" className="form-label fw-semibold">Bidang keahlian</label>
                    <input
                      id="bidang_keahlian"
                      className="form-control"
                      value={form.bidang_keahlian ?? ""}
                      onChange={(e) => setForm((f) => ({ ...f, bidang_keahlian: e.target.value }))}
                      placeholder="Contoh: Aplikasi Perkantoran"
                    />
                  </div>
                  <div className="col-12">
                    <label htmlFor="riwayat_pendidikan" className="form-label fw-semibold">Riwayat pendidikan</label>
                    <textarea
                      id="riwayat_pendidikan"
                      className="form-control"
                      rows={4}
                      value={form.riwayat_pendidikan ?? ""}
                      onChange={(e) => setForm((f) => ({ ...f, riwayat_pendidikan: e.target.value }))}
                      placeholder="Tuliskan riwayat pendidikan"
                    />
                  </div>
                  <div className="col-12">
                    <label htmlFor="riwayat_pelatihan" className="form-label fw-semibold">Riwayat pelatihan</label>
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
              <div className="card-footer d-flex justify-content-end">
                <button type="submit" className="btn btn-primary d-inline-flex align-items-center gap-2" disabled={saving}>
                  <Save size={16} />{saving ? "Menyimpan..." : "Simpan profil"}
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </>
  );
}
