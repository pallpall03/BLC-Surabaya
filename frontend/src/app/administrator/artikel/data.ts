import { apiDelete, apiFetch, apiGet, apiPatch, apiPost, apiPut, refreshSession } from "@/lib/api";

export type StatusArtikel = "aktif" | "nonaktif";

export type Kategori = { id: number; nama: string };

export type Artikel = {
  id: number;
  judul: string;
  slug: string;
  kategoriId: number;
  kategoriIds: number[];
  ringkasan: string;
  isi: string;
  foto: string | null;
  penulis: string;
  status: StatusArtikel;
  dipublikasi: string | null;
  diubah: string;
};

export type FormArtikel = {
  judul: string;
  kategoriId: number;
  kategoriIds: number[];
  ringkasan: string;
  isi: string;
  foto: string | null;
  fileGambar?: File | null;
  hapusGambar?: boolean;
  penulis: string;
  status: StatusArtikel;
  dipublikasi?: string | null;
};

export const BATAS_RINGKASAN = 180;
export const MIN_RINGKASAN = 10;

const KUNCI_DATA = "blc-data-artikel";
const KUNCI_ARTIKEL_LAMA = "blc-artikel-3";
const KUNCI_KATEGORI_LAMA = "blc-kategori-artikel";

const kategoriAwal: Kategori[] = [
  { id: 1, nama: "Berita" },
  { id: 2, nama: "Pelatihan" },
  { id: 3, nama: "Pengumuman" },
  { id: 4, nama: "Tips" },
];

const artikelAwal: Artikel[] = [
  {
    id: 1,
    judul: "Pelatihan Dasar Komputer Dibuka untuk Warga Surabaya",
    slug: "pelatihan-dasar-komputer-dibuka-untuk-warga-surabaya",
    kategoriId: 2,
    kategoriIds: [2],
    ringkasan: "BLC Surabaya membuka kelas dasar komputer gratis untuk semua warga.",
    isi: "<p>BLC Surabaya membuka kelas dasar komputer gratis untuk semua warga. Materi meliputi pengenalan perangkat, pengolah kata, dan internet sehat.</p>",
    foto: "/images/slide-2.png",
    penulis: "Super Admin",
    status: "aktif",
    dipublikasi: "2026-11-20",
    diubah: "2026-11-20T09:15:00",
  },
  {
    id: 2,
    judul: "Jadwal Layanan BLC Selama Libur Akhir Tahun",
    slug: "jadwal-layanan-blc-selama-libur-akhir-tahun",
    kategoriId: 3,
    kategoriIds: [3],
    ringkasan: "Perubahan jam layanan BLC menjelang akhir tahun.",
    isi: "<p>Selama libur akhir tahun, jam layanan BLC berubah. Informasi lengkap akan diumumkan di website dan di tiap lokasi.</p>",
    foto: null,
    penulis: "Super Admin",
    status: "nonaktif",
    dipublikasi: null,
    diubah: "2026-11-18T14:30:00",
  },
];

export function sekarang(): string {
  const d = new Date();
  const dua = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${dua(d.getMonth() + 1)}-${dua(d.getDate())}`;
}

export function formatTanggal(s: string): string {
  const d = new Date(s);
  if (Number.isNaN(d.getTime())) return "-";
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(d);
}

type DataArtikelCache = { artikel: Partial<Artikel>[]; kategori: Kategori[] };

function bacaLama<T>(kunci: string, cadangan: T[]): T[] {
  if (typeof window === "undefined") return cadangan;
  try {
    const s = window.localStorage.getItem(kunci);
    return s ? (JSON.parse(s) as T[]) : cadangan;
  } catch {
    return cadangan;
  }
}

function tulisCache(data: DataArtikelCache, wajibBerhasil = false) {
  if (typeof window === "undefined") {
    if (wajibBerhasil) throw new Error("Gagal menyimpan perubahan di cache lokal.");
    return;
  }
  try {
    window.localStorage.setItem(KUNCI_DATA, JSON.stringify(data));
    window.localStorage.removeItem(KUNCI_ARTIKEL_LAMA);
    window.localStorage.removeItem(KUNCI_KATEGORI_LAMA);
  } catch {
    if (wajibBerhasil) throw new Error("Gagal menyimpan perubahan di cache lokal.");
  }
}

function bacaCache(): DataArtikelCache {
  if (typeof window === "undefined") return { artikel: artikelAwal, kategori: kategoriAwal };
  try {
    const tersimpan = window.localStorage.getItem(KUNCI_DATA);
    if (tersimpan) return JSON.parse(tersimpan) as DataArtikelCache;
  } catch {
    // Pulihkan dari penyimpanan versi lama.
  }
  const data = {
    artikel: bacaLama<Partial<Artikel>>(KUNCI_ARTIKEL_LAMA, artikelAwal),
    kategori: bacaLama(KUNCI_KATEGORI_LAMA, kategoriAwal),
  };
  tulisCache(data);
  return data;
}

function normalisasiCacheArtikel(): Artikel[] {
  return bacaCache().artikel.map((a, i) => {
    const kategoriIds = a.kategoriIds?.length ? a.kategoriIds : a.kategoriId ? [a.kategoriId] : [];
    return {
      id: a.id ?? Date.now() + i,
      judul: a.judul ?? "",
      slug: a.slug ?? "",
      kategoriId: a.kategoriId ?? kategoriIds[0] ?? 0,
      kategoriIds,
      ringkasan: a.ringkasan ?? "",
      isi: a.isi ?? "",
      foto: normalisasiUrlFoto(a.foto),
      penulis: a.penulis ?? "Super Admin",
      status: a.status ?? "nonaktif",
      dipublikasi: a.dipublikasi ?? null,
      diubah: a.diubah ?? sekarang(),
    };
  });
}

type RawArtikel = {
  id: number;
  judul?: string | null;
  slug?: string | null;
  kategori_artikel_id?: number | null;
  kategori_ids?: number[] | null;
  ringkasan?: string | null;
  konten?: string | null;
  gambar_utama?: string | null;
  foto?: string | null;
  gambar?: string | null;
  penulis?: string | null;
  is_aktif?: boolean;
  tanggal_publikasi?: string | null;
  updated_at?: string | null;
};

function normalisasiUrlFoto(src?: string | null): string | null {
  if (!src) return null;
  const bersih = src.trim();
  if (!bersih) return null;
  if (
    bersih.startsWith("http://") ||
    bersih.startsWith("https://") ||
    bersih.startsWith("data:") ||
    bersih.startsWith("blob:") ||
    bersih.startsWith("/")
  ) {
    return bersih;
  }
  return `/storage/${bersih.replace(/^storage\//, "")}`;
}

type RawKategori = {
  id: number;
  nama?: string | null;
  nama_kelompok?: string | null;
};

function mapArtikel(a: RawArtikel): Artikel {
  const ids =
    Array.isArray(a.kategori_ids) && a.kategori_ids.length > 0
      ? a.kategori_ids.map(Number)
      : a.kategori_artikel_id
        ? [Number(a.kategori_artikel_id)]
        : [];

  return {
    id: Number(a.id),
    judul: a.judul ?? "",
    slug: a.slug ?? "",
    kategoriId: a.kategori_artikel_id ?? ids[0] ?? 0,
    kategoriIds: ids,
    ringkasan: a.ringkasan ?? "",
    isi: a.konten ?? "",
    foto: normalisasiUrlFoto(a.gambar_utama ?? a.foto ?? a.gambar),
    penulis: a.penulis ?? "Super Admin",
    status: a.is_aktif ? "aktif" : "nonaktif",
    dipublikasi: a.tanggal_publikasi ? a.tanggal_publikasi.slice(0, 10) : null,
    diubah: a.updated_at ?? sekarang(),
  };
}

function mapKategori(k: RawKategori): Kategori {
  return {
    id: Number(k.id),
    nama: k.nama ?? k.nama_kelompok ?? `Kategori ${k.id}`,
  };
}

function unwrapList<T>(json: unknown): T[] {
  if (Array.isArray(json)) return json as T[];
  if (json && typeof json === "object" && "data" in json) {
    const data = (json as { data?: unknown }).data;
    if (Array.isArray(data)) return data as T[];
  }
  return [];
}

function unwrapItem<T>(json: unknown): T {
  if (json && typeof json === "object" && "data" in json) {
    return (json as { data: T }).data;
  }
  return json as T;
}

async function kirimFormData(path: string, form: FormData, izinkanRefresh = true): Promise<Response> {
  const res = await apiFetch(path, { method: "POST", body: form });
  if (res.status === 401 && izinkanRefresh && (await refreshSession())) {
    return kirimFormData(path, form, false);
  }
  return res;
}

export async function ambilArtikelAdmin(): Promise<{ data: Artikel[]; dariCache: boolean }> {
  try {
    const json = await apiGet<unknown>("/artikel/admin");
    const list = unwrapList<RawArtikel>(json).map(mapArtikel);
    const cache = bacaCache();
    tulisCache({ ...cache, artikel: list });
    return { data: list, dariCache: false };
  } catch (e) {
    console.warn("Gagal fetch artikel admin API, gunakan lokal:", e);
    return { data: normalisasiCacheArtikel(), dariCache: true };
  }
}

export async function ambilArtikel(): Promise<Artikel[]> {
  const res = await ambilArtikelAdmin();
  return res.data;
}

export async function ambilArtikelLanding(): Promise<Artikel[]> {
  try {
    const json = await apiGet<unknown>("/artikel");
    const list = unwrapList<RawArtikel>(json).map(mapArtikel);
    return list.filter((a) => a.status === "aktif");
  } catch (e) {
    console.warn("Gagal fetch artikel publik API, gunakan lokal:", e);
    return normalisasiCacheArtikel()
      .filter((a) => a.status === "aktif")
      .sort((a, b) => (b.dipublikasi ?? b.diubah).localeCompare(a.dipublikasi ?? a.diubah));
  }
}

export async function simpanArtikel(form: FormArtikel, id?: number): Promise<Artikel> {
  const fd = new FormData();
  if (id) {
    fd.append("_method", "PUT");
  }
  fd.append("judul", form.judul.trim());
  fd.append("konten", form.isi);
  fd.append("ringkasan", form.ringkasan.trim());
  fd.append("penulis", form.penulis.trim() || "Super Admin");
  fd.append("is_aktif", form.status === "aktif" ? "1" : "0");
  if (form.dipublikasi) {
    fd.append("tanggal_publikasi", form.dipublikasi);
  }
  for (const katId of form.kategoriIds) {
    fd.append("kategori_ids[]", String(katId));
  }
  if (form.fileGambar) {
    fd.append("gambar", form.fileGambar);
  } else if (form.hapusGambar) {
    fd.append("hapus_gambar", "1");
  }

  try {
    const endpoint = id ? `/artikel/${id}` : "/artikel";
    const res = await kirimFormData(endpoint, fd);
    const body = await res.json().catch(() => null);
    if (!res.ok) {
      const msg = (body as { message?: string } | null)?.message ?? `Gagal menyimpan artikel (${res.status})`;
      const err = new Error(msg) as Error & { status?: number };
      err.status = res.status;
      throw err;
    }

    const hasil = mapArtikel(unwrapItem<RawArtikel>(body));
    const cache = bacaCache();
    const lama = normalisasiCacheArtikel();
    tulisCache({
      ...cache,
      artikel: id ? lama.map((a) => (a.id === id ? hasil : a)) : [hasil, ...lama],
    });
    return hasil;
  } catch (e) {
    const status = (e as { status?: number } | null)?.status;
    if (status && status >= 400 && status < 500) {
      throw e;
    }

    console.warn("Gagal simpan ke API, gunakan lokal:", e);
    const cache = bacaCache();
    const lama = normalisasiCacheArtikel();
    const sebelumnya = id ? lama.find((a) => a.id === id) : undefined;
    const kategoriIds = form.kategoriIds;
    const dipublikasi = form.dipublikasi ?? sebelumnya?.dipublikasi ?? (form.status === "aktif" ? sekarang() : null);
    const baru: Artikel = {
      id: id ?? Date.now(),
      judul: form.judul.trim(),
      slug: form.judul.trim().toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      kategoriId: kategoriIds[0] ?? 0,
      kategoriIds,
      ringkasan: form.ringkasan.trim(),
      isi: form.isi,
      foto: form.hapusGambar ? null : form.foto,
      penulis: form.penulis.trim() || "Super Admin",
      status: form.status,
      dipublikasi,
      diubah: sekarang(),
    };
    tulisCache({ ...cache, artikel: id ? lama.map((a) => (a.id === id ? baru : a)) : [baru, ...lama] });
    return baru;
  }
}

export async function toggleAktifArtikel(id: number, statusBaru: StatusArtikel): Promise<Artikel> {
  try {
    const json = await apiPatch<unknown>(`/artikel/${id}`, { is_aktif: statusBaru === "aktif" });
    const hasil = mapArtikel(unwrapItem<RawArtikel>(json));
    const cache = bacaCache();
    const lama = normalisasiCacheArtikel();
    tulisCache({ ...cache, artikel: lama.map((a) => (a.id === id ? hasil : a)) });
    return hasil;
  } catch (e) {
    console.warn("Gagal toggle status ke API, fallback lokal:", e);
    const cache = bacaCache();
    const lama = normalisasiCacheArtikel();
    const target = lama.find((a) => a.id === id);
    if (!target) throw new Error("Artikel tidak ditemukan.");
    const hasil: Artikel = {
      ...target,
      status: statusBaru,
      dipublikasi: statusBaru === "aktif" ? target.dipublikasi ?? sekarang() : target.dipublikasi,
      diubah: sekarang(),
    };
    tulisCache({ ...cache, artikel: lama.map((a) => (a.id === id ? hasil : a)) });
    return hasil;
  }
}

export async function hapusArtikel(id: number): Promise<"server" | "lokal"> {
  let hasil: "server" | "lokal" = "server";
  try {
    await apiDelete(`/artikel/${id}`);
  } catch (e) {
    console.warn("Gagal hapus artikel dari API, fallback ke lokal:", e);
    hasil = "lokal";
  } finally {
    const cache = bacaCache();
    tulisCache({ ...cache, artikel: normalisasiCacheArtikel().filter((a) => a.id !== id) }, hasil === "lokal");
  }
  return hasil;
}

export async function ambilKategori(): Promise<Kategori[]> {
  try {
    const json = await apiGet<unknown>("/kategori-artikel");
    const list = unwrapList<RawKategori>(json).map(mapKategori);
    const cache = bacaCache();
    tulisCache({ ...cache, kategori: list });
    return list;
  } catch (e) {
    console.warn("Gagal fetch kategori API, gunakan lokal:", e);
    return bacaCache().kategori;
  }
}

export async function simpanKategori(nama: string, id?: number): Promise<Kategori> {
  try {
    const payload = { nama_kelompok: nama.trim(), nama: nama.trim() };
    const json = id
      ? await apiPut<unknown>(`/kategori-artikel/${id}`, payload)
      : await apiPost<unknown>("/kategori-artikel", payload);
    const hasil = mapKategori(unwrapItem<RawKategori>(json));
    const cache = bacaCache();
    tulisCache({
      ...cache,
      kategori: id ? cache.kategori.map((k) => (k.id === id ? hasil : k)) : [...cache.kategori, hasil],
    });
    return hasil;
  } catch (e) {
    console.warn("Gagal simpan kategori API, fallback lokal:", e);
    const cache = bacaCache();
    const baru: Kategori = { id: id ?? Date.now(), nama: nama.trim() };
    tulisCache({
      ...cache,
      kategori: id ? cache.kategori.map((k) => (k.id === id ? baru : k)) : [...cache.kategori, baru],
    });
    return baru;
  }
}

export async function hapusKategori(id: number): Promise<"server" | "lokal"> {
  try {
    await apiDelete(`/kategori-artikel/${id}`);
    const cache = bacaCache();
    tulisCache({ ...cache, kategori: cache.kategori.filter((k) => k.id !== id) });
    return "server";
  } catch (e) {
    if (e instanceof Error && /digunakan/i.test(e.message)) {
      throw e;
    }
    console.warn("Gagal hapus kategori API, fallback lokal:", e);
    const cache = bacaCache();
    const dipakai = normalisasiCacheArtikel().some((a) => a.kategoriIds.includes(id));
    if (dipakai) throw new Error("Kategori masih dipakai artikel.");
    tulisCache({ ...cache, kategori: cache.kategori.filter((k) => k.id !== id) }, true);
    return "lokal";
  }
}
