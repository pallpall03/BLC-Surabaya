export type AkunUser = {
  id: number;
  username: string;
  email: string;
  role: string;
  status: boolean;
  created_at: string;
};

export type RoleUser = "administrator" | "operator" | "instruktur";

// Mock data - akan diganti dengan API call nanti
let users: AkunUser[] = [];
const roles: RoleUser[] = ["administrator", "operator", "instruktur"];

export function setUsers(nextUsers: AkunUser[]): void {
  users = nextUsers;
}

export function ambilUserPerRole(role: RoleUser): Promise<AkunUser[]> {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve(users.filter((u) => u.role === role));
    }, 500);
  });
}

export function daftarRole(): Promise<RoleUser[]> {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve([...roles]);
    }, 300);
  });
}

export function resetPassword(
  userId: number,
  passwordBaru: string
): Promise<{ success: boolean; message: string }> {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        success: true,
        message: `Password untuk user ID ${userId} berhasil diatur menjadi: ${passwordBaru}`,
      });
    }, 800);
  });
}

export { users };
