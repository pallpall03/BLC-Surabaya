export type LokasiItem = {
  id: number;
  nama: string;
  alamat: string;
  wilayah: string;
  area: string;
  slotPc: number;
  jadwal: string;
  aktif: boolean;
};

export type InstrukturItem = {
  id: string;
  nip: string;
  nama: string;
  email: string;
  telepon: string;
  lokasiId: number;
};

export const DATA_LOKASI: LokasiItem[] = [
  { id: 1, nama: "Ujung", alamat: "Jl. Sawahpulo SR (Kelurahan Ujung)", wilayah: "Kec. Semampir", area: "Surabaya Utara", slotPc: 20, jadwal: "Senin - Jumat, 08:00 - 16:00", aktif: false },
  { id: 2, nama: "Wiyung", alamat: "Jl. Raya Menganti - Wiyung", wilayah: "Kec. Wiyung", area: "Surabaya Barat", slotPc: 25, jadwal: "Senin - Sabtu, 08:00 - 16:00", aktif: true },
  { id: 3, nama: "Wonorejo Rungkut", alamat: "Jl. Raya Wonorejo Rungkut", wilayah: "Kec. Rungkut", area: "Surabaya Timur", slotPc: 20, jadwal: "Senin - Jumat, 08:00 - 16:00", aktif: false },
  { id: 4, nama: "Banyu Urip", alamat: "Jl. Banyu Urip Kidul IV / No. 39", wilayah: "Kec. Sawahan", area: "Surabaya Pusat", slotPc: 18, jadwal: "Senin - Jumat, 08:00 - 15:30", aktif: false },
  { id: 5, nama: "Wonorejo", alamat: "Jl. Raya Wonorejo Rungkut Blok WE, Lt. Dasar", wilayah: "Kec. Rungkut", area: "Surabaya Timur", slotPc: 30, jadwal: "Senin - Sabtu, 08:00 - 16:00", aktif: true },
  { id: 6, nama: "Keputih", alamat: "Jl. Keputih Tegal Bhakti II No. 94 - 96", wilayah: "Kec. Sukolilo", area: "Surabaya Timur", slotPc: 24, jadwal: "Senin - Sabtu, 08:00 - 16:00", aktif: true },
  { id: 7, nama: "Tambakwedi", alamat: "Jl. Tambak Wedi (Rusun Tambakwedi)", wilayah: "Kec. Kenjeran", area: "Surabaya Utara", slotPc: 22, jadwal: "Senin - Jumat, 08:00 - 16:00", aktif: true },
  { id: 8, nama: "Gunung Anyar", alamat: "Jl. Gunung Anyar Timur No. 62", wilayah: "Kec. Gunung Anyar", area: "Surabaya Timur", slotPc: 20, jadwal: "Senin - Jumat, 08:00 - 15:30", aktif: false },
  { id: 9, nama: "Kupang Gunung", alamat: "Jl. Kupang Gunung No. 20 - 22", wilayah: "Kec. Sawahan", area: "Surabaya Selatan", slotPc: 16, jadwal: "Senin - Jumat, 08:00 - 15:30", aktif: false },
  { id: 10, nama: "Bulak", alamat: "Jl. Kyai Tambak Deres No. 252", wilayah: "Kec. Bulak", area: "Surabaya Utara", slotPc: 20, jadwal: "Senin - Jumat, 08:00 - 16:00", aktif: false },
];

export const INITIAL_INSTRUKTUR: InstrukturItem[] = [
  {
    id: "instruktur-1",
    nip: "198605122010011001",
    nama: "Andi Pratama",
    email: "andi.pratama@blc.surabaya.go.id",
    telepon: "081234560101",
    lokasiId: 2,
  },
  {
    id: "instruktur-2",
    nip: "199003182011022002",
    nama: "Dewi Lestari",
    email: "dewi.lestari@blc.surabaya.go.id",
    telepon: "081234560102",
    lokasiId: 5,
  },
  {
    id: "instruktur-3",
    nip: "198807242012121003",
    nama: "Budi Santoso",
    email: "budi.santoso@blc.surabaya.go.id",
    telepon: "081234560103",
    lokasiId: 6,
  },
  {
    id: "instruktur-4",
    nip: "199205072014032004",
    nama: "Siti Aminah",
    email: "siti.aminah@blc.surabaya.go.id",
    telepon: "081234560104",
    lokasiId: 7,
  },
  {
    id: "instruktur-5",
    nip: "198211152009011005",
    nama: "Rudi Hartono",
    email: "rudi.hartono@blc.surabaya.go.id",
    telepon: "081234560105",
    lokasiId: 2,
  },
  {
    id: "instruktur-6",
    nip: "199409202015042006",
    nama: "Maya Putri",
    email: "maya.putri@blc.surabaya.go.id",
    telepon: "081234560106",
    lokasiId: 5,
  },
];
