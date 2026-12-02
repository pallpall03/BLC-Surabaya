import {
  API_URL, apiDelete, apiFetch, apiGet, apiPost, apiPut, refreshSession,
} from "@/lib/api";

export type KategoriMateri = {
  id: number;
  nama: string;
  deskripsi: string | null;
  urutan: number;
  is_aktif: boolean;
  jumlah_materi: number;
};

export type KategoriMateriInput = {
  nama: string;
  deskripsi: string | null;
  urutan: number;
  is_aktif: boolean;
};

export type MateriModul = {
  id: number;
  materi_id: string;
  nama: string;
  deskripsi: string | null;
  urutan: number;
  is_aktif: boolean;
};

export type MateriModulInput = {
  nama: string;
  deskripsi: string | null;
  urutan: number;
  is_aktif: boolean;
  repository_ids?: number[];
};

export type MasterMateri = {
  id: string;
  nama_materi: string;
  kategori_materi_id: number | null;
  kategori: { id: number; nama: string } | null;
  deskripsi: string | null;
  id_index: number | null;
  is_aktif: boolean;
  jumlah_modul: number;
  jumlah_file: number;
  modul: MateriModul[];
};

export type MasterMateriInput = {
  id: string;
  nama_materi: string;
  kategori_materi_id: number | null;
  deskripsi: string | null;
  id_index: number | null;
  is_aktif: boolean;
};

export type RepositoryMateri = {
  id: number;
  materi_id: string;
  materi_modul_id: number | null;
  nama_file: string;
  original_name: string;
  mime: string | null;
  ukuran: number;
  bisa_pdf: boolean;
  url: string;
  created_at: string;
  materi: { id: string; nama_materi: string };
  modul: { id: number; nama: string } | null;
};

export type LaporanRingkasan = {
  jumlah_materi: number;
  jumlah_kelas: number;
  jumlah_peserta: number;
  jumlah_ujian: number;
  jumlah_hasil: number;
  rata_rata: number | null;
};

export type LaporanMateri = {
  materi_id: string;
  nama_materi: string;
  jumlah_kelas: number;
  jumlah_peserta: number;
  kapasitas: number;
  sisa_kapasitas: number;
  jumlah_ujian: number;
  jumlah_hasil: number;
  rata_rata: number | null;
};

export type LaporanUjian = {
  id: number;
  judul: string;
  tipe: "pretest" | "posttest";
  materi_id: string | null;
  materi: string | null;
  jumlah_kelas: number;
  jumlah_peserta: number;
  jumlah_hasil: number;
  rata_rata: number | null;
  jumlah_lulus: number;
  jumlah_tidak_lulus: number;
};

export type LaporanPelatihan = {
  ringkasan: LaporanRingkasan;
  materi: LaporanMateri[];
  ujian: LaporanUjian[];
};

export type LaporanHasilPeserta = {
  id: number;
  peserta_id: number;
  nama_peserta: string;
  kelas_id: number | null;
  nama_kelas: string | null;
  nilai: number;
  lulus: boolean;
  waktu_selesai: number;
};

export type LaporanUjianDetail = {
  ujian: { id: number; judul: string; tipe: "pretest" | "posttest"; materi_id: string | null; materi: string | null };
  hasil: LaporanHasilPeserta[];
};

async function kirimForm<T>(path: string, form: FormData): Promise<T> {
  let res = await apiFetch(path, { method: "POST", body: form });
  if (res.status === 401 && await refreshSession()) {
    res = await apiFetch(path, { method: "POST", body: form });
  }
  const body = await res.json().catch(() => null) as { message?: unknown; errors?: unknown } | null;
  if (!res.ok) {
    const errors = body?.errors as Record<string, string[]> | undefined;
    const pesan = errors ? Object.values(errors).flat()[0] : body?.message;
    throw new Error(String(pesan ?? `API error ${res.status}`));
  }
  return body as T;
}

const PREFIX = "/instruktur/master-pelatihan";

export const getKategoriMateri = () => apiGet<{ data: KategoriMateri[] }>(`${PREFIX}/kategori`);
export const saveKategoriMateri = (id: number | null, data: KategoriMateriInput) =>
  id === null
    ? apiPost<{ data: KategoriMateri }>(`${PREFIX}/kategori`, data)
    : apiPut<{ data: KategoriMateri }>(`${PREFIX}/kategori/${id}`, data);
export const deleteKategoriMateri = (id: number) => apiDelete<{ message: string }>(`${PREFIX}/kategori/${id}`);

export const getMasterMateri = () => apiGet<{ data: MasterMateri[] }>(`${PREFIX}/materi`);
export const getMasterMateriDetail = (id: string) => apiGet<{ data: MasterMateri }>(`${PREFIX}/materi/${encodeURIComponent(id)}`);
export const saveMasterMateri = (id: string | null, data: MasterMateriInput) =>
  id === null
    ? apiPost<{ data: MasterMateri }>(`${PREFIX}/materi`, data)
    : apiPut<{ data: MasterMateri }>(`${PREFIX}/materi/${encodeURIComponent(id)}`, data);
export const deleteMasterMateri = (id: string) => apiDelete<{ message: string }>(`${PREFIX}/materi/${encodeURIComponent(id)}`);

export const saveMateriModul = (materiId: string, id: number | null, data: MateriModulInput) =>
  id === null
    ? apiPost<{ data: MateriModul }>(`${PREFIX}/materi/${encodeURIComponent(materiId)}/modul`, data)
    : apiPut<{ data: MateriModul }>(`${PREFIX}/modul/${id}`, data);
export const deleteMateriModul = (id: number) => apiDelete<{ message: string }>(`${PREFIX}/modul/${id}`);

export const getRepositoryMateri = (materiId?: string) =>
  apiGet<{ data: RepositoryMateri[] }>(`${PREFIX}/repository${materiId ? `?materi_id=${encodeURIComponent(materiId)}` : ""}`);
export const uploadRepositoryMateri = (form: FormData) => kirimForm<{ data: RepositoryMateri }>(`${PREFIX}/repository`, form);
export const deleteRepositoryMateri = (id: number) => apiDelete<{ message: string }>(`${PREFIX}/repository/${id}`);
export const fetchRepositoryFile = (id: number) => apiFetch(`${PREFIX}/repository/${id}/unduh`);
export const repositoryViewUrl = (id: number) => `${API_URL}${PREFIX}/repository/${id}/lihat`;

export const getLaporanPelatihan = () => apiGet<{ data: LaporanPelatihan }>(`${PREFIX}/laporan`);
export const getLaporanUjian = (id: number) => apiGet<{ data: LaporanUjianDetail }>(`${PREFIX}/laporan/ujian/${id}`);
