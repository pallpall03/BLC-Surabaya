import {
  apiDelete, apiGet, apiPost, apiPut,
  type Kelas, type Materi, type Sesi,
} from "@/lib/api";

export type { Kelas, Materi, Sesi };
export { getKelasOpsi } from "@/lib/api";

export type KelasInstruktur = Kelas & {
  kapasitas: number;
  sisaKapasitas: number;
};

type BackendKelas = {
  id: number;
  nama_kelas: string;
  materi: string;
  materi_id: string;
  instruktur: string;
  lokasi: string;
  lokasi_blc_id: number;
  hari: string[];
  jam: number;
  sesi_id: number;
  nomor_sesi: number;
  waktu_sesi?: string;
  jumlah_peserta: number;
  kapasitas?: number;
  sisa_kapasitas?: number;
  status: "Aktif" | "Selesai" | number;
};

function mapKelas(item: BackendKelas): KelasInstruktur {
  const kapasitas = item.kapasitas ?? 15;
  const jumlahPeserta = item.jumlah_peserta ?? 0;
  return {
    id: item.id,
    nama: item.nama_kelas,
    tanggal: "Jadwal mingguan",
    sesi: item.nomor_sesi ?? item.sesi_id ?? item.jam ?? 1,
    sesi_id: item.sesi_id ?? item.jam,
    waktuSesi: item.waktu_sesi,
    hari: item.hari ?? [],
    materi: item.materi,
    materi_id: item.materi_id,
    lokasi_blc_id: item.lokasi_blc_id,
    lokasi: item.lokasi,
    status: item.status === 1 || item.status === "Aktif" ? "Aktif" : "Selesai",
    totalPeserta: jumlahPeserta,
    kapasitas,
    sisaKapasitas: item.sisa_kapasitas ?? Math.max(0, kapasitas - jumlahPeserta),
  };
}

export async function getKelas(params?: { search?: string }): Promise<{ data: KelasInstruktur[] }> {
  const query = params?.search ? `?${new URLSearchParams({ search: params.search })}` : "";
  const res = await apiGet<{ data: BackendKelas[] }>(`/instruktur/daftar-hadir/kelas${query}`);
  return { data: (res.data ?? []).map(mapKelas) };
}

export async function getKelasDetail(id: number): Promise<{ data: KelasInstruktur }> {
  const res = await apiGet<{ data: BackendKelas }>(`/instruktur/daftar-hadir/kelas/${id}`);
  return { data: mapKelas(res.data) };
}

export async function createKelas(data: {
  nama_kelas: string;
  materi_id: string;
  sesi_id: number;
  hari: string[];
  lokasi_blc_id: number;
  kapasitas: number;
}): Promise<{ data: KelasInstruktur }> {
  const res = await apiPost<{ data: BackendKelas }>("/instruktur/daftar-hadir/kelas", data);
  return { data: mapKelas(res.data) };
}

export async function updateKelas(id: number, data: Partial<{
  nama_kelas: string;
  materi_id: string;
  sesi_id: number;
  hari: string[];
  lokasi_blc_id: number;
  kapasitas: number;
  status: number;
}>): Promise<{ data: KelasInstruktur }> {
  const res = await apiPut<{ data: BackendKelas }>(`/instruktur/daftar-hadir/kelas/${id}`, data);
  return { data: mapKelas(res.data) };
}

export async function deleteKelas(id: number): Promise<{ message: string }> {
  return apiDelete(`/instruktur/daftar-hadir/kelas/${id}`);
}
