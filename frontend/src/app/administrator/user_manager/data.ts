import { apiGet, apiPost, apiPut, apiDelete } from "@/lib/api";
import type { RoleUser } from "../_shared/role";

export type User = {
  id: number;
  nickname: string;
  username: string;
  email: string;
  aktif: boolean;
  role: RoleUser;
};

export type FormUser = {
  username: string;
  email: string;
  role: RoleUser;
  aktif: boolean;
  password?: string; // hanya diisi saat tambah akun baru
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

export async function simpanUser(data: FormUser, id?: number): Promise<User> {
  // Map frontend role ke backend role slug yang valid
  const backendRole = mapRoleToBackend(data.role);

  const payload = {
    nama_lengkap: data.username,
    username: data.username,
    email: data.email,
    password: data.password,
    password_confirmation: data.password,
    is_aktif: data.aktif,
    role: backendRole, // kirim role slug yang valid untuk backend
  };

  try {
    const json = await (id
      ? apiPut<any>(`/users/${id}`, payload)
      : apiPost<any>("/users", payload));

    const hasil = transformUser(json.data ?? json);

    // Sync ke cache lokal
    const current = bacaCache();
    const updated = id
      ? current.map((x) => (x.id === id ? hasil : x))
      : [hasil, ...current.filter((x) => x.id !== hasil.id)];
    simpanCache(updated);

    return hasil;
  } catch (err: any) {
    console.error("Gagal simpan ke API users:", err);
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

export async function hapusUser(id: number): Promise<void> {
  try {
    await apiDelete(`/users/${id}`);

    const current = bacaCache();
    const updated = current.filter((x) => x.id !== id);
    simpanCache(updated);
  } catch (err) {
    console.error("Gagal hapus user dari API:", err);
    throw err;
  }
}
