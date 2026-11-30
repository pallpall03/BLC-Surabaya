import {
  apiGet,
  deleteFotoKegiatan as deleteFotoKegiatanApi,
  getFotoKegiatan as getFotoKegiatanApi,
  saveFotoKegiatan as saveFotoKegiatanApi,
  type FotoKegiatan as FotoKegiatanApi,
} from "@/lib/api";

export type SumberWaktu = "sesi" | "manual" | "tanpa_waktu";

export type FotoKegiatan = FotoKegiatanApi & {
  sumber_waktu: SumberWaktu | null;
  waktu_mulai: string | null;
  waktu_selesai: string | null;
};

export type FotoKegiatanOpsi = {
  blc: { id: number; nama: string }[];
  sesi: {
    id: number;
    sesi: number;
    jam: string;
    waktu_mulai: string | null;
    waktu_selesai: string | null;
  }[];
};

export async function getFotoKegiatanOpsi(): Promise<{ data: FotoKegiatanOpsi }> {
  return apiGet("/instruktur/foto-kegiatan/opsi");
}

export async function getFotoKegiatan(
  params: Parameters<typeof getFotoKegiatanApi>[0],
): Promise<{ data: FotoKegiatan[] }> {
  const result = await getFotoKegiatanApi(params);
  return { data: result.data as FotoKegiatan[] };
}

export async function saveFotoKegiatan(id: number | null, form: FormData): Promise<{ data: FotoKegiatan }> {
  const result = await saveFotoKegiatanApi(id, form);
  return { data: result.data as FotoKegiatan };
}

export async function deleteFotoKegiatan(id: number): Promise<{ message: string }> {
  return deleteFotoKegiatanApi(id);
}
