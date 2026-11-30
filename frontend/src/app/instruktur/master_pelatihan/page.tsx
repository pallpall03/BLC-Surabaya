import Link from "next/link";
import {
  BarChart3, BookOpenCheck, FileQuestion, FolderDown, GraduationCap, Tags,
} from "lucide-react";
import HeaderHalaman from "../master_ujian/components/headerhalaman";

const MENU = [
  {
    title: "Manajemen Materi & Modul",
    description: "Kelola materi pelatihan, urutan modul, dan status tampil di Daftar Kelas.",
    href: "/instruktur/master_pelatihan/materi",
    icon: BookOpenCheck,
    color: "bg-orange-100 text-orange-700",
  },
  {
    title: "Manajemen Kategori Materi",
    description: "Atur kelompok materi yang menentukan pilihan materi pada pembuatan kelas.",
    href: "/instruktur/master_pelatihan/kategori",
    icon: Tags,
    color: "bg-violet-100 text-violet-700",
  },
  {
    title: "Pretest & Posttest",
    description: "Buat soal, atur kunci jawaban, durasi, nilai minimum, dan jadwal ujian kelas.",
    href: "/instruktur/master_ujian",
    icon: FileQuestion,
    color: "bg-sky-100 text-sky-700",
  },
  {
    title: "Laporan Hasil",
    description: "Lihat rekap hasil ujian dan perkembangan materi pada kelas yang Anda ampu.",
    href: "/instruktur/master_pelatihan/laporan",
    icon: BarChart3,
    color: "bg-emerald-100 text-emerald-700",
  },
  {
    title: "Repository Materi",
    description: "Unggah dan unduh bahan ajar yang terkait dengan materi atau modul pelatihan.",
    href: "/instruktur/master_pelatihan/repository",
    icon: FolderDown,
    color: "bg-amber-100 text-amber-700",
  },
];

export default function MasterPelatihanPage() {
  return (
    <main className="min-h-screen bg-orange-50/60 px-4 py-8 sm:px-8">
      <div className="mx-auto max-w-6xl">
        <HeaderHalaman
          icon={GraduationCap}
          judul="Master Pelatihan"
          deskripsi="Pusat pengelolaan materi, kategori, pretest/posttest, laporan, dan repository bahan ajar."
        />
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {MENU.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="group rounded-2xl border border-orange-200 bg-white p-6 shadow-xl shadow-orange-300/30 transition hover:-translate-y-1 hover:border-orange-300 hover:shadow-orange-300/50"
              >
                <span className={`flex h-12 w-12 items-center justify-center rounded-2xl ${item.color}`}>
                  <Icon size={24} />
                </span>
                <h2 className="mt-5 text-lg font-semibold text-slate-900">{item.title}</h2>
                <p className="mt-2 text-sm leading-6 text-slate-500">{item.description}</p>
                <span className="mt-5 inline-flex text-sm font-medium text-orange-600 group-hover:text-orange-800">
                  Buka menu →
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </main>
  );
}
