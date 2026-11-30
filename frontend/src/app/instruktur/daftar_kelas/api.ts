import {
  apiDelete, apiGet, apiPost, apiPut,
  type Kelas as KelasApi, type Materi, type Sesi,
} from "@/lib/api";

export type StatusKelas = "Akan datang" | "Aktif" | "Selesai";
export type ModeSesi = "otomatis" | "manual";
export type JadwalTanggal = {
  tanggal: string;
  modeSesi: ModeSesi;
  sesiId: number | null;
  jamMulai?: string;
  jamSelesai?: string;
  nomorSesi?: number;
  waktuSesi?: string;
  status?: StatusKelas;
  kategoriId?: number | null;
  materiId?: string;
};
export type Kelas = Omit<KelasApi, "status" | "sesi_id"> & {
  status: StatusKelas;
  sesi_id: number | null;
  tanggalList: string[];
  jadwal: JadwalTanggal[];
  modeSesi: ModeSesi;
  jamMulai?: string;
  jamSelesai?: string;
  kelasGroupId: number | null;
};
export type { Materi, Sesi };
export type KategoriMateriOpsi = { id: number; nama: string };
export type MateriKelas = Materi & { kategori_materi_id: number | null };
export type OpsiKelas = {
  sesi: Sesi[];
  materi: MateriKelas[];
  kategori: KategoriMateriOpsi[];
  blc: { id: number; nama_blc: string }[];
};

export async function getKelasOpsi(): Promise<{ data: OpsiKelas }> {
  return apiGet('/instruktur/daftar-hadir/kelas/opsi');
}

export type KelasInstruktur = Kelas & {
  kapasitas: number;
  sisaKapasitas: number;
};

type BackendKelas = {
  id: number;
  kelas_group_id?: number | null;
  nama_kelas: string;
  materi: string;
  materi_id: string;
  instruktur: string;
  lokasi: string;
  lokasi_blc_id: number;
  hari: string[];
  tanggal?: string | null;
  tanggal_list?: string[];
  jadwal?: {
    tanggal: string;
    mode_sesi: ModeSesi;
    sesi_id: number | null;
    jam_mulai?: string | null;
    jam_selesai?: string | null;
    nomor_sesi?: number;
    waktu_sesi?: string | null;
    status?: StatusKelas | number;
  }[];
  mode_sesi?: ModeSesi;
  jam_mulai?: string | null;
  jam_selesai?: string | null;
  jam: number;
  sesi_id: number | null;
  nomor_sesi: number;
  waktu_sesi?: string;
  jumlah_peserta: number;
  kapasitas?: number;
  sisa_kapasitas?: number;
  status: "Aktif" | "Akan datang" | "Selesai" | number;
};

function mapStatus(status: BackendKelas["status"]): StatusKelas {
  return status === 1 || status === "Aktif"
    ? "Aktif"
    : status === 2 || status === "Akan datang" ? "Akan datang" : "Selesai";
}

function mapKelas(item: BackendKelas): KelasInstruktur {
  const kapasitas = item.kapasitas ?? 15;
  const jumlahPeserta = item.jumlah_peserta ?? 0;
  const tanggalList = item.tanggal_list ?? (item.tanggal ? [item.tanggal] : []);
  const modeSesi = item.mode_sesi ?? "otomatis";
  const jadwal: JadwalTanggal[] = item.jadwal?.length
    ? item.jadwal.map((j) => ({
      tanggal: j.tanggal,
      modeSesi: j.mode_sesi,
      sesiId: j.sesi_id,
      jamMulai: j.jam_mulai ?? undefined,
      jamSelesai: j.jam_selesai ?? undefined,
      nomorSesi: j.nomor_sesi,
      waktuSesi: j.waktu_sesi ?? undefined,
      status: j.status === undefined ? undefined : mapStatus(j.status),
    }))
    : tanggalList.map((tanggal) => ({
      tanggal,
      modeSesi,
      sesiId: item.sesi_id,
      jamMulai: item.jam_mulai ?? undefined,
      jamSelesai: item.jam_selesai ?? undefined,
      nomorSesi: item.nomor_sesi,
      waktuSesi: item.waktu_sesi ?? undefined,
    }));
  return {
    id: item.id,
    kelasGroupId: item.kelas_group_id ?? null,
    nama: item.nama_kelas,
    tanggal: item.tanggal ?? "",
    tanggalList,
    jadwal,
    modeSesi,
    jamMulai: item.jam_mulai ?? undefined,
    jamSelesai: item.jam_selesai ?? undefined,
    sesi: item.nomor_sesi ?? item.sesi_id ?? item.jam ?? 1,
    sesi_id: item.sesi_id ?? null,
    waktuSesi: item.waktu_sesi,
    hari: item.hari ?? [],
    materi: item.materi,
    materi_id: item.materi_id,
    lokasi_blc_id: item.lokasi_blc_id,
    lokasi: item.lokasi,
    status: mapStatus(item.status),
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

export type JadwalInput = {
  tanggal: string;
  materi_id: string;
  mode_sesi: ModeSesi;
  sesi_id: number | null;
  jam_mulai: string | null;
  jam_selesai: string | null;
};

export type KelasInput = {
  nama_kelas: string;
  materi_id?: string;
  jadwal: JadwalInput[];
  hari: string[];
  tanggal: string[];
  lokasi_blc_id: number;
  kapasitas: number;
};

export async function createKelas(data: KelasInput): Promise<{ data: KelasInstruktur[] }> {
  const res = await apiPost<{ data: BackendKelas[] }>("/instruktur/daftar-hadir/kelas", data);
  return { data: (res.data ?? []).map(mapKelas) };
}

export async function updateKelas(id: number, data: Partial<KelasInput>): Promise<{ data: KelasInstruktur[] }> {
  const res = await apiPut<{ data: BackendKelas[] }>(`/instruktur/daftar-hadir/kelas/${id}`, data);
  return { data: (res.data ?? []).map(mapKelas) };
}

export async function deleteKelas(id: number): Promise<{ message: string }> {
  return apiDelete(`/instruktur/daftar-hadir/kelas/${id}`);
}
