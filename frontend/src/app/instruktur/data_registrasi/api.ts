import { apiGet } from "@/lib/api";

export type RegistrasiPeserta = {
  id: number;
  nama: string | null;
  nik: string | null;
  email: string | null;
  username: string | null;
  is_aktif: boolean;
  sudah_peserta: boolean;
  created_at: string | null;
};

export type AkunTimBlc = {
  id: number;
  nama: string | null;
  nik: string | null;
  email: string | null;
  username: string | null;
  role: string | null;
  role_nama: string | null;
  is_aktif: boolean;
  created_at: string | null;
  tim_blc: {
    id: number;
    nama_lengkap: string;
    role: string | null;
    lokasi_blc_id: number | null;
    nama_lokasi: string | null;
  } | null;
};

const PREFIX = "/instruktur/data-registrasi";

export const getRegistrasiPeserta = () => apiGet<{ data: RegistrasiPeserta[] }>(`${PREFIX}/peserta`);
export const getAkunTimBlc = () => apiGet<{ data: AkunTimBlc[] }>(`${PREFIX}/akun`);