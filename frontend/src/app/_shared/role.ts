
export type RoleUser =
  | "administrator"
  | "operator"
  | "instruktur"
  | "koordinator"
  | "ketua_tim"
  | "koordinator_wilayah"
  | "peserta";

// Daftar role yang dipakai di Manajemen User, Role & Hak Akses, dan Manajemen Menu.
export const daftarRole: { kode: RoleUser; label: string }[] = [
  { kode: "administrator", label: "Administrator" },
  { kode: "operator", label: "Operator" },
  { kode: "instruktur", label: "Instruktur" },
  { kode: "koordinator", label: "Koordinator" },
  { kode: "ketua_tim", label: "Ketua Tim" },
  { kode: "koordinator_wilayah", label: "Koordinator Wilayah" },
  { kode: "peserta", label: "Peserta" },
];
