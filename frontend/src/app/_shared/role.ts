
export type RoleUser =
  | "administrator"
  | "operator"
  | "instruktur"
  | "koordinator"
  | "peserta"
  | "team_leader";

// Daftar role yang dipakai di Manajemen User, Role & Hak Akses, dan Manajemen Menu.
export const daftarRole: { kode: RoleUser; label: string }[] = [
  { kode: "administrator", label: "Administrator" },
  { kode: "operator", label: "Operator" },
  { kode: "instruktur", label: "Instruktur" },
  { kode: "koordinator", label: "Koordinator" },
  { kode: "peserta", label: "Peserta" },
  { kode: "team_leader", label: "Team Leader" },
];
