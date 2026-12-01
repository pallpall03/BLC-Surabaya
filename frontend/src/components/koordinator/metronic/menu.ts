import { Database, type LucideIcon } from "lucide-react";

export type MenuLeaf = { title: string; href: string };
export type MenuItem = {
  title: string;
  icon: LucideIcon;
  href?: string;
  children?: MenuLeaf[];
};

export const menuKoordinator: MenuItem[] = [
  {
    title: "Master Data",
    icon: Database,
    children: [
      { title: "Manajemen Tim BLC", href: "/koordinator/master_data/tim_blc" },
      { title: "Manajemen Lokasi BLC", href: "/koordinator/master_data/lokasi_blc" },
      { title: "Manajemen Instruktur", href: "/koordinator/master_data/instruktur" },
      { title: "Manajemen Materi", href: "/koordinator/master_data/materi" },
      { title: "Manajemen Kategori Materi", href: "/koordinator/master_data/kategori_materi" },
    ],
  },
];
