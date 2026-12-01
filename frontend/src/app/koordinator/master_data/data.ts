export type LokasiItem = {
  id: number;
  nama: string;
  alamat: string;
  aktif: boolean;
};

export type InstrukturItem = {
  id: string;
  nip: string;
  nama: string;
  email: string;
  telepon: string;
  lokasiId: number;
  keahlian: string;
};

export const DATA_LOKASI: LokasiItem[] = [
  { id: 1, nama: "Ujung", alamat: "Jl. Sawahpulo SR (Kelurahan Ujung) Surabaya", aktif: false },
  { id: 2, nama: "Wiyung", alamat: "Jl. Raya Menganti - Wiyung (Kecamatan Wiyung) Surabaya", aktif: true },
  { id: 3, nama: "Wonorejo Rungkut", alamat: "Jl. Raya Wonorejo Rungkut (Kelurahan Wonorejo) Surabaya", aktif: false },
  { id: 4, nama: "Banyu Urip", alamat: "Jl. Banyu Urip Kidul IV / No. 39 (Kelurahan Banyu Urip) Surabaya", aktif: false },
  { id: 5, nama: "Wonorejo", alamat: "Jl. Raya Wonorejo Rungkut Blok WE, Lantai Dasar (Rusun Wonorejo) Surabaya", aktif: true },
  { id: 6, nama: "Keputih", alamat: "Jl. Keputih Tegal Bhakti II No. 94 - 96 (Rusun Keputih Blok B Lantai Dasar) Surabaya", aktif: true },
  { id: 7, nama: "Tambakwedi", alamat: "Jl. Tambak Wedi, Kec. Kenjeran - Surabaya (Rusun Tambakwedi) Surabaya", aktif: true },
  { id: 8, nama: "Gunung Anyar", alamat: "Jl. Gunung Anyar Timur No. 62 (Kecamatan Gunung Anyar) Surabaya", aktif: false },
  { id: 9, nama: "Kupang Gunung", alamat: "Jl. Kupang Gunung No. 20 - 22 (Eks. Wisma Barbara) Surabaya", aktif: false },
  { id: 10, nama: "Bulak", alamat: "Jl. Kyai Tambak Deres No. 252 (Kecamatan Bulak) Surabaya", aktif: false },
];

export const INITIAL_INSTRUKTUR: InstrukturItem[] = [
  {
    id: "instruktur-1",
    nip: "198605122010011001",
    nama: "Andi Pratama",
    email: "andi.pratama@blc.surabaya.go.id",
    telepon: "081234560101",
    lokasiId: 2,
    keahlian: "Komputer Dasar & Internet",
  },
  {
    id: "instruktur-2",
    nip: "199003182011022002",
    nama: "Dewi Lestari",
    email: "dewi.lestari@blc.surabaya.go.id",
    telepon: "081234560102",
    lokasiId: 5,
    keahlian: "Aplikasi Perkantoran",
  },
  {
    id: "instruktur-3",
    nip: "198807242012121003",
    nama: "Budi Santoso",
    email: "budi.santoso@blc.surabaya.go.id",
    telepon: "081234560103",
    lokasiId: 6,
    keahlian: "Desain Grafis",
  },
  {
    id: "instruktur-4",
    nip: "199205072014032004",
    nama: "Siti Aminah",
    email: "siti.aminah@blc.surabaya.go.id",
    telepon: "081234560104",
    lokasiId: 7,
    keahlian: "Pemasaran Digital",
  },
  {
    id: "instruktur-5",
    nip: "198211152009011005",
    nama: "Rudi Hartono",
    email: "rudi.hartono@blc.surabaya.go.id",
    telepon: "081234560105",
    lokasiId: 2,
    keahlian: "Jaringan Komputer",
  },
  {
    id: "instruktur-6",
    nip: "199409202015042006",
    nama: "Maya Putri",
    email: "maya.putri@blc.surabaya.go.id",
    telepon: "081234560106",
    lokasiId: 5,
    keahlian: "Kewirausahaan Digital",
  },
];
