import { apiGet, apiPatch } from "@/lib/api";

export type ProfilInstruktur = {
  id: number | string;
  pengguna_id: number | string;
  kantor_ku_user_id: string | null;
  lokasi_blc_id: number;
  nip: string | null;
  bidang_keahlian: string | null;
  riwayat_pendidikan: string | null;
  riwayat_pelatihan: string | null;
  is_aktif: boolean;
  pengguna: {
    id: number;
    nama_lengkap: string;
    email: string | null;
    username: string | null;
  };
  tim_blc: {
    id: number;
    nama_lengkap: string;
    username: string | null;
  };
  lokasi_blc: {
    id: number;
    nama_blc: string;
    alamat: string | null;
  };
};

export type ProfilInput = {
  kantor_ku_user_id: string | null;
  bidang_keahlian: string | null;
  riwayat_pendidikan: string | null;
  riwayat_pelatihan: string | null;
};

export async function getProfilInstruktur(): Promise<ProfilInstruktur> {
  const res = await apiGet<{ data: ProfilInstruktur }>("/instruktur/profil");
  return res.data;
}

export async function updateProfilInstruktur(data: ProfilInput): Promise<ProfilInstruktur> {
  const res = await apiPatch<{ data: ProfilInstruktur }>("/instruktur/profil", data);
  return res.data;
}
