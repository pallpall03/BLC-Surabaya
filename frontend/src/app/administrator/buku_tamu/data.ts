import {
  apiDelete,
  apiGet,
  apiPatch,
  apiPost,
  type PengunjungOpsi,
} from "@/lib/api";

export type BukuTamu = {
  id: number;
  nama: string;
  instansi: string | null;
  pesan: string;
  rating: number | null;
  tanggal: string;
  blc: string | null;
  sesi: number | null;
  dibaca: boolean;
};

export type BukuTamuAdmin = {
  id: number;
  nama: string;
  nik: string | null;
  instansi: string | null;
  email: string | null;
  telepon: string | null;
  pesan: string;
  rating: number | null;
  tanggal: string;
  blc: string | null;
  sesi: number | null;
  lokasi_blc_id: number | null;
  sesi_id: number | null;
  jenis_kelamin: "L" | "P" | string | null;
  tanggal_lahir: string | null;
  alamat: string | null;
  kecamatan: string | null;
  kelurahan: string | null;
  kategori: string | null;
  is_aktif: boolean;
  is_delete: boolean;
  urutan: number;
  created_at: string;
  updated_at: string;
};

export type FormTamu = {
  nama: string;
  nik: string;
  instansi: string;
  email: string;
  telepon: string;
  pesan: string;
  lokasi_blc_id?: number;
  sesi_id?: number;
  jenis_kelamin?: "L" | "P" | "";
  tanggal_lahir?: string;
  alamat?: string;
  kecamatan: string;
  kelurahan: string;
  kategori?: string;
  tanggal_kunjungan?: string;
  is_aktif?: boolean;
};

type BukuTamuBackend = Omit<BukuTamu, "dibaca">;

const CACHE_KEY_ADMIN = "blc_admin_buku_tamu_cache";
const CACHE_KEY_OPSI = "blc_admin_buku_tamu_opsi_cache";

function mapBukuTamu(data: BukuTamuBackend): BukuTamu {
  return { ...data, dibaca: false };
}

function bacaCache<T>(key: string): T | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function simpanCache<T>(key: string, data: T): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, JSON.stringify(data));
  } catch {
    // Abaikan jika storage penuh
  }
}

function beriTandaBerubah(): void {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("buku-tamu-berubah"));
  }
}

export async function ambilOpsiBukuTamu(): Promise<PengunjungOpsi> {
  try {
    const res = await apiGet<{ data: PengunjungOpsi }>("/buku-tamu/opsi");
    const data = res?.data ?? { blc: [], sesi: [], kategori: [] };
    simpanCache(CACHE_KEY_OPSI, data);
    return data;
  } catch (err) {
    const cache = bacaCache<PengunjungOpsi>(CACHE_KEY_OPSI);
    if (cache) return cache;
    throw err;
  }
}

export async function ambilBukuTamu(): Promise<BukuTamu[]> {
  const res = await apiGet<{ data: BukuTamuBackend[] }>("/buku-tamu/aktif");
  const list = Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : [];
  return list.map(mapBukuTamu);
}

export async function ambilBukuTamuAdmin(): Promise<{
  data: BukuTamuAdmin[];
  dariCache: boolean;
}> {
  try {
    const res = await apiGet<{ data: BukuTamuAdmin[] } | BukuTamuAdmin[]>(
      "/buku-tamu"
    );
    const list = Array.isArray(res)
      ? res
      : Array.isArray(res?.data)
        ? res.data
        : [];
    simpanCache(CACHE_KEY_ADMIN, list);
    return { data: list, dariCache: false };
  } catch (err) {
    const cache = bacaCache<BukuTamuAdmin[]>(CACHE_KEY_ADMIN);
    if (cache) {
      return { data: cache, dariCache: true };
    }
    throw err;
  }
}

export async function kirimBukuTamu(form: FormTamu): Promise<BukuTamu> {
  let lokasiBlcId = form.lokasi_blc_id;
  let sesiId = form.sesi_id;
  if (!lokasiBlcId || !sesiId) {
    const opsi = await ambilOpsiBukuTamu();
    lokasiBlcId ??= opsi.blc[0]?.id;
    sesiId ??= opsi.sesi[0]?.id;
  }
  if (!lokasiBlcId || !sesiId) throw new Error("BLC dan sesi belum tersedia.");

  const payload: Record<string, unknown> = {
    nama: form.nama,
    nik: form.nik,
    instansi: form.instansi || null,
    email: form.email || null,
    telepon: form.telepon || null,
    pesan: form.pesan,
    lokasi_blc_id: lokasiBlcId,
    sesi_id: sesiId,
    jenis_kelamin: form.jenis_kelamin || null,
    tanggal_lahir: form.tanggal_lahir || null,
    alamat: form.alamat || null,
    kecamatan: form.kecamatan,
    kelurahan: form.kelurahan,
    kategori: form.kategori || null,
  };

  if (form.tanggal_kunjungan) {
    payload.tanggal_kunjungan = form.tanggal_kunjungan;
  }
  if (typeof form.is_aktif === "boolean") {
    payload.is_aktif = form.is_aktif;
  }

  const res = await apiPost<{ data: BukuTamuBackend }>("/buku-tamu", payload);
  const baru = mapBukuTamu(res.data);
  beriTandaBerubah();
  return baru;
}

export async function ubahBukuTamuAdmin(
  id: number,
  form: Partial<FormTamu>
): Promise<BukuTamuAdmin> {
  const payload: Record<string, unknown> = {};

  if (form.nama !== undefined) payload.nama = form.nama;
  if (form.nik !== undefined) payload.nik = form.nik;
  if (form.instansi !== undefined) payload.instansi = form.instansi || null;
  if (form.email !== undefined) payload.email = form.email || null;
  if (form.telepon !== undefined) payload.telepon = form.telepon || null;
  if (form.pesan !== undefined) payload.pesan = form.pesan;
  if (form.lokasi_blc_id !== undefined) payload.lokasi_blc_id = form.lokasi_blc_id;
  if (form.sesi_id !== undefined) payload.sesi_id = form.sesi_id;
  if (form.jenis_kelamin !== undefined) payload.jenis_kelamin = form.jenis_kelamin || null;
  if (form.tanggal_lahir !== undefined) payload.tanggal_lahir = form.tanggal_lahir || null;
  if (form.alamat !== undefined) payload.alamat = form.alamat || null;
  if (form.kecamatan !== undefined) payload.kecamatan = form.kecamatan;
  if (form.kelurahan !== undefined) payload.kelurahan = form.kelurahan;
  if (form.kategori !== undefined) payload.kategori = form.kategori || null;
  if (form.tanggal_kunjungan !== undefined) payload.tanggal_kunjungan = form.tanggal_kunjungan || null;
  if (form.is_aktif !== undefined) payload.is_aktif = form.is_aktif;

  const res = await apiPatch<{ data: BukuTamuAdmin }>(
    `/buku-tamu/${id}`,
    payload
  );
  beriTandaBerubah();
  return res.data;
}

export async function toggleAktifBukuTamu(
  id: number,
  isAktif: boolean
): Promise<BukuTamuAdmin> {
  const res = await apiPatch<{ data: BukuTamuAdmin }>(`/buku-tamu/${id}`, {
    is_aktif: isAktif,
  });
  beriTandaBerubah();
  return res.data;
}

export async function hapusBukuTamuAdmin(id: number): Promise<void> {
  await apiDelete(`/buku-tamu/${id}`);
  beriTandaBerubah();
}
