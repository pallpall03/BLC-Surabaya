import { apiGet, apiPost, apiPut, apiDelete } from '@/lib/api';
import type { RoleUser } from '@/app/_shared/role';
import { invalidateBothAdminCaches } from '@/app/_shared/cache';

export type User = {
  id: number;
  nickname: string;
  username: string;
  email: string;
  aktif: boolean;
  role: RoleUser;
};

// Item gabungan untuk tab Instruktur (User + TimBlc domain entities)
export type InstrukturItem = User & {
  canLogin?: boolean;
  timBlcId?: number;
  namaLengkap?: string;
  emailTimBlc?: string;
  gender?: string | null;
  avatar?: string | null;
  phone?: string | null;
  lokasiBlcId?: number | null;
  namaLokasi?: string | null;
};

export type FormUser = {
  username: string;
  email: string;
  nama_lengkap: string;
  role: RoleUser;
  aktif: boolean;
  password?: string; // hanya diisi saat tambah akun baru
  lokasi_blc_id?: number | null; // untuk instruktur, sinkron ke TimBlc
};

const CACHE_KEY = "blc-user-manager-admin";

// Map backend role slug (dari tabel roles) ke frontend role
function mapLevelToRole(slug: string): RoleUser {
  const map: Record<string, RoleUser> = {
    superadmin: "administrator",
    operator: "operator",
    instruktur: "instruktur",
    koordinator: "koordinator",
    peserta: "peserta",
    ketua_tim: "ketua_tim",
    koordinator_wilayah: "koordinator_wilayah",
  };
  return map[slug] ?? "peserta";
}

// Map frontend RoleUser ke backend role slug (untuk validasi di controller)
function mapRoleToBackend(role: RoleUser): string {
  const map: Record<RoleUser, string> = {
    administrator: "superadmin",
    operator: "operator",
    instruktur: "instruktur",
    koordinator: "koordinator",
    peserta: "peserta",
    ketua_tim: "ketua_tim",
    koordinator_wilayah: "koordinator_wilayah",
    
  };
  return map[role];
}

// Transform backend user ke frontend format
function transformUser(backendUser: {
  id: number;
  namaLengkap: string;
  email: string;
  username?: string;
  isAktif: boolean;
  levelSlug: string;
}): User {
  return {
    id: backendUser.id,
    nickname: backendUser.namaLengkap,
    username: backendUser.username ?? backendUser.namaLengkap,
    email: backendUser.email,
    aktif: backendUser.isAktif,
    role: mapLevelToRole(backendUser.levelSlug),
  };
}

// Transform backend merged instructor (User + TimBlc) ke InstrukturItem
function transformInstrukturItem(item: {
  id: number;
  namaLengkap: string;
  email: string;
  username?: string;
  isAktif: boolean;
  levelSlug: string;
  // TimBlc fields (may come from merged list)
  tim_blc_id?: number;
  nama_lengkap?: string;
  email_tim_blc?: string;
  gender?: string | null;
  avatar?: string | null;
  phone?: string | null;
  lokasi_blc_id?: number | null;
  nama_lokasi?: string | null;
  can_login?: boolean;
}): InstrukturItem {
  const base = transformUser(item);
  return {
    ...base,
    timBlcId: item.tim_blc_id,
    namaLengkap: item.nama_lengkap,
    emailTimBlc: item.email_tim_blc,
    gender: item.gender,
    avatar: item.avatar,
    phone: item.phone,
    lokasiBlcId: item.lokasi_blc_id,
    namaLokasi: item.nama_lokasi,
    canLogin: item.can_login,
  };
}

function bacaCache(): User[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    return raw ? (JSON.parse(raw) as User[]) : [];
  } catch {
    return [];
  }
}

function simpanCache(data: User[]) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(data));
  } catch {
    // abaikan jika storage penuh
  }
}

export async function ambilUser(): Promise<User[]> {
  try {
    const json = await apiGet<any>("/users");

    const raw = Array.isArray(json) ? json : json?.data ?? [];
    const list: User[] = raw.map(transformUser);

    simpanCache(list);
    return list;
  } catch (err) {
    console.warn("Gagal fetch users API, gunakan cache lokal:", err);
    return bacaCache();
  }
}

export async function ambilInstruktur(): Promise<InstrukturItem[]> {
  try {
    const json = await apiGet<any>("/users?role=instruktur");

    const raw = Array.isArray(json) ? json : json?.data ?? [];
    const list: InstrukturItem[] = raw.map(transformInstrukturItem);

    return list;
  } catch (err) {
    console.warn("Gagal fetch instruktur API:", err);
    return [];
  }
}

export async function simpanUser(data: FormUser, id?: number): Promise<User> {
  // Map frontend role ke backend role slug yang valid
  const backendRole = mapRoleToBackend(data.role);

  const payload: Record<string, any> = {
    nama_lengkap: data.nama_lengkap,
    username: data.username,
    email: data.email,
    password: data.password,
    password_confirmation: data.password,
    is_aktif: data.aktif,
    role: backendRole,
  };

  // Include lokasi_blc_id for instruktur role
  if (data.lokasi_blc_id !== undefined && data.lokasi_blc_id !== null) {
    payload.lokasi_blc_id = data.lokasi_blc_id;
  }

  try {
    const json = await (id
      ? apiPut<any>(`/users/${id}`, payload)
      : apiPost<any>('/users', payload));

    // Jika update instruktur, ambil data terbaru dari API (termasuk TimBLC merge)
    const isInstruktur = data.role === 'instruktur' || backendRole === 'instruktur';

    const hasil = transformUser(json.data ?? json);

    // Invalidate both caches so TimBlc page stays in sync
    invalidateBothAdminCaches();

    // Jika instruktur, refresh data dari API untuk mendapatkan TimBLC merge terbaru
    if (isInstruktur) {
      const instrukturBaru = await ambilInstruktur();
      // Cari item yang baru dibuat/diupdate: pakai id jika ada, fallback ke email
      const target = id
        ? instrukturBaru.find((x) => x.id === id)
        : instrukturBaru.find((x) => x.email === data.email || x.username === data.username);
      return target ?? hasil;
    }

    return hasil;
  } catch (err: any) {
    console.error('Gagal simpan ke API users:', err);
    throw err;
  }
}

export async function resetPasswordUser(
  id: number,
  password: string,
  _wajibGanti: boolean
): Promise<void> {
  void _wajibGanti;
  try {
    await apiPut(`/users/${id}`, {
      password,
      password_confirmation: password,
    });
  } catch (err) {
    console.error("Gagal reset password user via API:", err);
    throw err;
  }
}

export async function setPasswordInstruktur(
  timBlcId: number,
  password: string,
  _wajibGanti: boolean
): Promise<void> {
  void _wajibGanti;
  // POST /users dengan data TimBlc untuk membuat akun user baru
  try {
    await apiPost(`/users`, {
      tim_blc_id: timBlcId,
      password,
      password_confirmation: password,
    });
  } catch (err) {
    console.error("Gagal set password instruktur via API:", err);
    throw err;
  }
}

export async function hapusUser(id: number): Promise<void> {
  try {
    await apiDelete(`/users/${id}`);

    invalidateBothAdminCaches();
  } catch (err) {
    console.error('Gagal hapus user dari API:', err);
    throw err;
  }
}
