export type FotoSlider = {
  id: number;
  judul: string | null;
  deskripsi: string | null;
  gambar: string;
  urutan: number;
  aktif: boolean;
  created_at?: string;
  updated_at?: string;
};

export type FormFotoSlider = {
  judul: string;
  deskripsi: string | null;
  gambar: string;
  urutan: number;
  aktif: boolean;
};

const KUNCI = "blc-foto-slider-admin";
const API_BASE = "/api/v1";

const dataAwal: FotoSlider[] = [];

function bacaCache(): FotoSlider[] {
  if (typeof window === "undefined") return dataAwal;
  try {
    const raw = localStorage.getItem(KUNCI);
    return raw ? (JSON.parse(raw) as FotoSlider[]) : dataAwal;
  } catch {
    return dataAwal;
  }
}

function simpanCache(data: FotoSlider[]) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(KUNCI, JSON.stringify(data));
  } catch {
    // abaikan jika storage penuh
  }
}

function normalisasi(item: any): FotoSlider {
  return {
    id: Number(item.id),
    judul: item.judul ?? null,
    deskripsi: item.deskripsi ?? null,
    gambar: item.gambar ?? "",
    urutan: Number(item.urutan ?? 0),
    aktif: Boolean(item.aktif ?? true),
    created_at: item.created_at ?? item.createdAt ?? undefined,
    updated_at: item.updated_at ?? item.updatedAt ?? undefined,
  };
}

export async function ambilFotoSlider(): Promise<FotoSlider[]> {
  try {
    const res = await fetch(`${API_BASE}/foto-slider`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
    });

    if (!res.ok) throw new Error("API foto-slider gagal dimuat");

    const json = await res.json();
    const rawList = Array.isArray(json) ? json : json?.data ?? [];
    const list: FotoSlider[] = rawList.map(normalisasi);

    simpanCache(list);
    return list;
  } catch (err) {
    console.warn("Gagal fetch foto-slider API, gunakan cache lokal:", err);
    return bacaCache();
  }
}

export async function simpanFotoSlider(
  data: FormFotoSlider,
  id?: number
): Promise<{ success: boolean; data: FotoSlider }> {
  const payload: Record<string, any> = {
    judul: data.judul.trim(),
    gambar: data.gambar,
    urutan: Number(data.urutan ?? 0),
    aktif: Boolean(data.aktif),
  };

  // Kirim deskripsi hanya jika diisi (backend: sometimes|string untuk update, nullable|string untuk store)
  if (data.deskripsi && data.deskripsi.trim()) {
    payload.deskripsi = data.deskripsi.trim();
  } else if (!id) {
    // Untuk create, kirim empty string agar validasi nullable|string pass
    payload.deskripsi = "";
  }

  try {
    const url = id ? `${API_BASE}/foto-slider/${id}` : `${API_BASE}/foto-slider`;
    const method = id ? "PUT" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      credentials: "include",
    });

    if (!res.ok) {
      const errJson = await res.json().catch(() => null);
      const msg = errJson?.message || `Gagal menyimpan ke API foto-slider (${res.status})`;
      throw new Error(msg);
    }

    const json = await res.json();
    const hasil = normalisasi(json.data ?? json);

    // Sync ke cache lokal
    const current = bacaCache();
    const updated = id
      ? current.map((x) => (x.id === id ? hasil : x))
      : [hasil, ...current.filter((x) => x.id !== hasil.id)];
    simpanCache(updated);

    return { success: true, data: hasil };
  } catch (err: any) {
    console.error("Gagal simpan ke API foto-slider:", err);
    throw err;
  }
}

export async function hapusFotoSlider(id: number): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE}/foto-slider/${id}`, {
      method: "DELETE",
      credentials: "include",
    });

    if (!res.ok) {
      const errJson = await res.json().catch(() => null);
      throw new Error(errJson?.message || `Gagal menghapus foto slider (${res.status})`);
    }

    const current = bacaCache();
    const updated = current.filter((x) => x.id !== id);
    simpanCache(updated);
    return true;
  } catch (err) {
    console.error("Gagal hapus foto slider dari API:", err);
    throw err;
  }
}

export async function ubahStatusFotoSlider(id: number, aktif: boolean): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE}/foto-slider/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ aktif }),
      credentials: "include",
    });

    if (!res.ok) {
      const errJson = await res.json().catch(() => null);
      throw new Error(errJson?.message || `Gagal mengubah status slider (${res.status})`);
    }

    const current = bacaCache();
    const updated = current.map((x) => (x.id === id ? { ...x, aktif } : x));
    simpanCache(updated);
    return true;
  } catch (err) {
    console.error("Gagal update status slider via API:", err);
    throw err;
  }
}

export async function uploadGambarSlider(file: File): Promise<{ url: string; path: string }> {
  try {
    const formData = new FormData();
    formData.append("gambar", file);

    const res = await fetch(`${API_BASE}/foto-slider/upload`, {
      method: "POST",
      body: formData,
      credentials: "include",
    });

    if (!res.ok) {
      const errJson = await res.json().catch(() => null);
      throw new Error(errJson?.message || `Gagal upload gambar (${res.status})`);
    }

    const json = await res.json();
    return json.data;
  } catch (err) {
    console.error("Gagal upload gambar slider:", err);
    throw err;
  }
}