import {
    ClipboardCheck, ClipboardList,
    GraduationCap, Megaphone, UsersRound,
    type LucideIcon,
  } from "lucide-react";
  
  export type MenuLeaf = { title: string; href: string };
  export type MenuItem = {
    title: string;
    icon: LucideIcon;
    href?: string;
    children?: MenuLeaf[];
  };
  
  export const menuInstruktur: MenuItem[] = [
    {
      title: "Absensi Peserta",
      icon: ClipboardCheck,
      children: [
        { title: "Daftar Peserta", href: "/instruktur/daftar_peserta" },
        { title: "Daftar Hadir", href: "/instruktur/pelatihan/daftar_hadir" },
        { title: "Laporan", href: "/instruktur/pelatihan/laporan" },
      ],
    },
    { title: "Daftar Kelas", href: "/instruktur/daftar_kelas", icon: ClipboardList },
    {
      title: "Pengunjung",
      icon: UsersRound,
      children: [
        { title: "Daftar Pengunjung", href: "/instruktur/pengunjung/pengunjung" },
        { title: "Foto Kegiatan & Laporan", href: "/instruktur/laporan_instruktur" },
      ],
    },
    { title: "Sosialisasi", href: "/instruktur/sosialisasi", icon: Megaphone },
    {
      title: "Master Pelatihan",
      icon: GraduationCap,
      children: [
        { title: "Manajemen Materi & Modul", href: "/instruktur/master_pelatihan/materi" },
        { title: "Manajemen Kategori Materi", href: "/instruktur/master_pelatihan/kategori" },
        { title: "Pretest & Posttest", href: "/instruktur/master_ujian" },
        { title: "Laporan Hasil", href: "/instruktur/master_pelatihan/laporan" },
        { title: "Repository Materi", href: "/instruktur/master_pelatihan/repository" },
      ],
    },
  ];