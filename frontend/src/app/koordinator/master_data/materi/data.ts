export type KategoriMateri = {
  id: string;
  nama: string;
};

export type MateriItem = {
  id: string;
  nama: string;
  kategoriId: string;
};

export const KATEGORI_MATERI: KategoriMateri[] = [
  { id: "kategori-ti", nama: "Teknologi Informasi" },
  { id: "kategori-office", nama: "Aplikasi Perkantoran" },
  { id: "kategori-desain", nama: "Desain" },
  { id: "kategori-bisnis", nama: "Bisnis Digital" },
];

export const INITIAL_MATERI: MateriItem[] = [
  { id: "materi-1", nama: "Pengenalan Komputer", kategoriId: "kategori-ti" },
  { id: "materi-2", nama: "Internet dan Email", kategoriId: "kategori-ti" },
  { id: "materi-3", nama: "Microsoft Word", kategoriId: "kategori-office" },
  { id: "materi-4", nama: "Microsoft Excel", kategoriId: "kategori-office" },
  { id: "materi-5", nama: "Desain Grafis Dasar", kategoriId: "kategori-desain" },
  { id: "materi-6", nama: "Desain Media Sosial", kategoriId: "kategori-desain" },
  { id: "materi-7", nama: "Pemasaran Digital", kategoriId: "kategori-bisnis" },
  { id: "materi-8", nama: "Kewirausahaan Digital", kategoriId: "kategori-bisnis" },
];
