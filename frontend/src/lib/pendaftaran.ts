// Klien tipis untuk alur "Daftar Peserta": semua data dan keputusan (kuota, validasi,
// masuk kelas) dari backend. Berbeda dengan apiGet/apiPost di lib/api.ts, helper di sini
// tidak mengalihkan halaman saat 401, supaya halaman publik bisa menampilkan pesan sendiri.
import { apiFetch, apiGet, apiPatch, refreshSession } from './api';

export type JadwalKelas = { tanggal: string; waktu: string | null };

export type StatusPendaftaran = 'menunggu' | 'diterima' | 'ditolak' | 'batal';
export type StatusValidasi = 'menunggu' | 'valid' | 'ditolak';

export type KelasTerbuka = {
  id: number;
  nama_kelas: string;
  materi_id: string | null;
  materi: string;
  instruktur: string;
  lokasi_blc_id: number | null;
  lokasi: string;
  alamat: string | null;
  jadwal: JadwalKelas[];
  kapasitas: number;
  terisi: number;
  menunggu: number;
  sisa: number;
  status: 'tersedia' | 'penuh';
};

export type OpsiKelasTerbuka = {
  lokasi: { id: number; nama: string }[];
  materi: { id: string; nama: string }[];
};

export type KelasRingkas = Pick<
  KelasTerbuka,
  'id' | 'nama_kelas' | 'materi_id' | 'materi' | 'instruktur' | 'lokasi_blc_id' | 'lokasi' | 'alamat' | 'jadwal'
>;

export type PendaftaranSaya = {
  id: number | null;
  status: StatusPendaftaran;
  catatan: string | null;
  sumber: 'mandiri' | 'instruktur';
  didaftarkan_pada: string | null;
  kelas: KelasRingkas | null;
};

export type PesertaSaya = {
  id: number;
  nama: string;
  nik: string | null;
  status_validasi: StatusValidasi;
};

export type SesiAkun = {
  id: number;
  name: string;
  nik?: string | null;
  email?: string | null;
  role: { slug: string; name: string } | null;
};

export type DaftarKelasInput = {
  kelas_id: number;
  gender: 'L' | 'P';
  phone: string;
  tanggal_lahir: string;
  alamat: string;
  is_surabaya: boolean;
  kecamatan?: string;
  kelurahan?: string;
  kecamatan_lain?: string;
  kelurahan_lain?: string;
};

export class PendaftaranError extends Error {
  readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'PendaftaranError';
    this.status = status;
  }
}

function pesanDari(body: Record<string, unknown> | null, status: number): string {
  const galat = body?.errors as Record<string, string[]> | undefined;
  const pesanField = galat ? Object.values(galat).flat()[0] : undefined;
  return String(pesanField ?? body?.message ?? `Permintaan gagal (${status})`);
}

async function kirim<T>(path: string, init: RequestInit = {}, izinkanRefresh = true): Promise<T> {
  const res = await apiFetch(path, init);

  if (res.status === 401 && izinkanRefresh && (await refreshSession())) {
    return kirim<T>(path, init, false);
  }

  const body = (await res.json().catch(() => null)) as Record<string, unknown> | null;
  if (!res.ok) throw new PendaftaranError(pesanDari(body, res.status), res.status);

  return body as T;
}

// ===== Publik =====

export async function ambilKelasTerbuka(filter: {
  lokasi_blc_id?: string;
  materi_id?: string;
  tanggal?: string;
} = {}): Promise<{ data: KelasTerbuka[]; opsi: OpsiKelasTerbuka }> {
  const params = new URLSearchParams();
  if (filter.lokasi_blc_id) params.set('lokasi_blc_id', filter.lokasi_blc_id);
  if (filter.materi_id) params.set('materi_id', filter.materi_id);
  if (filter.tanggal) params.set('tanggal', filter.tanggal);
  const query = params.toString();

  return kirim(`/publik/kelas-pendaftaran${query ? `?${query}` : ''}`);
}

/** Akun yang sedang login, atau null bila belum login. */
export async function ambilSesiAkun(): Promise<SesiAkun | null> {
  try {
    const data = await kirim<{ user: SesiAkun }>('/auth/me');
    return data.user;
  } catch (galat) {
    if (galat instanceof PendaftaranError && (galat.status === 401 || galat.status === 403)) return null;
    throw galat;
  }
}

// ===== Peserta =====

export async function ambilPendaftaranSaya(): Promise<{
  peserta: PesertaSaya | null;
  pendaftaran: PendaftaranSaya[];
}> {
  const data = await kirim<{ data: { peserta: PesertaSaya | null; pendaftaran: PendaftaranSaya[] } }>(
    '/peserta/pendaftaran',
  );
  return data.data;
}

export async function daftarKelas(
  input: DaftarKelasInput,
): Promise<{ message: string; data: PendaftaranSaya }> {
  return kirim('/peserta/pendaftaran', { method: 'POST', body: JSON.stringify(input) });
}

export async function batalkanPendaftaran(id: number): Promise<void> {
  await kirim(`/peserta/pendaftaran/${id}`, { method: 'DELETE' });
}

// ===== Instruktur =====

export type PendaftarKelas = {
  id: number;
  status: StatusPendaftaran;
  catatan: string | null;
  didaftarkan_pada: string | null;
  peserta: PesertaSaya & {
    gender: string | null;
    phone: string | null;
    email: string | null;
    alamat: string | null;
    kecamatan: string | null;
    kelurahan: string | null;
  };
};

export const getPendaftarKelas = (kelasId: number) =>
  apiGet<{ data: PendaftarKelas[] }>(`/instruktur/daftar-hadir/kelas/${kelasId}/pendaftar`);

export const prosesPendaftar = (
  kelasId: number,
  pendaftaranId: number,
  aksi: 'terima' | 'tolak',
  catatan?: string,
) =>
  apiPatch<{ message: string }>(`/instruktur/daftar-hadir/kelas/${kelasId}/pendaftar/${pendaftaranId}`, {
    aksi,
    ...(catatan ? { catatan } : {}),
  });

// ===== Format tampilan =====

export function formatTanggal(tanggal: string): string {
  return new Date(`${tanggal}T00:00:00`).toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function formatWaktu(waktu: string | null): string {
  return waktu ? waktu.replace('-', ' - ').replaceAll('.', ':') : 'Jam menyusul';
}
