"use client";

import { useMemo, useState } from "react";
import { Award, BookOpen, GraduationCap, Layers3 } from "lucide-react";
import { useCrudNotification } from "@/components/CrudNotification";
import RekapLaporanShell, {
  type PeriodeFilter,
  type RekapColumn,
  formatPeriodeLabel,
} from "../_components/RekapLaporanShell";
import { exportToExcel } from "../_components/exportExcel";

type PelatihanRow = {
  jenisKategori: string;
  namaKategori: string;
  materi: string;
  kategoriMateri: string;
};

const DATA_BULANAN: Record<string, PelatihanRow[]> = {
  "2026-01": [
    {
      jenisKategori: "NON PEKERJA",
      namaKategori: "BK",
      materi: "Logika Pemrograman Dasar",
      kategoriMateri: "PROGRAMMING",
    },
    {
      jenisKategori: "NON PEKERJA",
      namaKategori: "BK",
      materi: "Microsoft Word & Excel Dasar",
      kategoriMateri: "APPL",
    },
    {
      jenisKategori: "NON PEKERJA",
      namaKategori: "IRT",
      materi: "Pengolahan Data Rumah Tangga dengan Excel",
      kategoriMateri: "APPL",
    },
    {
      jenisKategori: "NON PEKERJA",
      namaKategori: "PENSIUNAN",
      materi: "Aplikasi Perkantoran Praktis",
      kategoriMateri: "APPL",
    },
    {
      jenisKategori: "PELAJAR / MAHASISWA",
      namaKategori: "SMA / SMK",
      materi: "HTML, CSS & Dasar JavaScript",
      kategoriMateri: "PROGRAMMING",
    },
    {
      jenisKategori: "PELAJAR / MAHASISWA",
      namaKategori: "SMA / SMK",
      materi: "Desain Presentasi & Poster Kreatif",
      kategoriMateri: "CANVA",
    },
    {
      jenisKategori: "PELAJAR / MAHASISWA",
      namaKategori: "SMA / SMK",
      materi: "Dasar Desain Grafis",
      kategoriMateri: "DESAIN",
    },
    {
      jenisKategori: "PEKERJA",
      namaKategori: "UMKM",
      materi: "Desain Kemasan & Promosi Produk",
      kategoriMateri: "CANVA",
    },
    {
      jenisKategori: "PEKERJA",
      namaKategori: "UMKM",
      materi: "Pembuatan Konten Video Promosi",
      kategoriMateri: "KONTEN",
    },
    {
      jenisKategori: "PEKERJA",
      namaKategori: "UMKM",
      materi: "Pemanfaatan Internet untuk Pemasaran",
      kategoriMateri: "INTERNET",
    },
    {
      jenisKategori: "PEKERJA",
      namaKategori: "KARYAWAN SWASTA",
      materi: "Otomasi Laporan Keuangan dengan Spreadsheet",
      kategoriMateri: "APPL",
    },
    {
      jenisKategori: "PEKERJA",
      namaKategori: "KARYAWAN SWASTA",
      materi: "Keamanan Digital & Literasi Siber",
      kategoriMateri: "DLL",
    },
  ],
  "2026-02": [
    {
      jenisKategori: "NON PEKERJA",
      namaKategori: "BK",
      materi: "Pengenalan Basis Data Sederhana",
      kategoriMateri: "PROGRAMMING",
    },
    {
      jenisKategori: "NON PEKERJA",
      namaKategori: "IRT",
      materi: "Desain Katalog Produk Rumahan",
      kategoriMateri: "CANVA",
    },
    {
      jenisKategori: "NON PEKERJA",
      namaKategori: "PENSIUNAN",
      materi: "Navigasi Internet & Layanan Publik Online",
      kategoriMateri: "INTERNET",
    },
    {
      jenisKategori: "PELAJAR / MAHASISWA",
      namaKategori: "SMA / SMK",
      materi: "UI/UX Dasar untuk Aplikasi Web",
      kategoriMateri: "DESAIN",
    },
    {
      jenisKategori: "PEKERJA",
      namaKategori: "UMKM",
      materi: "Strategi Konten Media Sosial",
      kategoriMateri: "KONTEN",
    },
    {
      jenisKategori: "PEKERJA",
      namaKategori: "KARYAWAN SWASTA",
      materi: "Pengolahan Data Lanjutan",
      kategoriMateri: "APPL",
    },
  ],
};

function getAnnualRows(year: string): PelatihanRow[] {
  return Object.entries(DATA_BULANAN)
    .filter(([key]) => key.startsWith(`${year}-`))
    .flatMap(([, items]) => items);
}

export default function RekapLaporanPelatihanPage() {
  const { showNotification } = useCrudNotification();
  const [appliedFilter, setAppliedFilter] = useState<PeriodeFilter>({
    mode: "bulanan",
    bulan: "2026-01",
    tahun: "2026",
  });

  const rows = useMemo(() => {
    if (appliedFilter.mode === "tahunan") {
      return getAnnualRows(appliedFilter.tahun);
    }
    return DATA_BULANAN[appliedFilter.bulan] ?? [];
  }, [appliedFilter]);

  const kategoriMateriTerbanyak = useMemo(() => {
    const counts = new Map<string, number>();
    for (const row of rows) {
      counts.set(row.kategoriMateri, (counts.get(row.kategoriMateri) ?? 0) + 1);
    }
    let topName = "-";
    let topCount = 0;
    for (const [name, count] of counts.entries()) {
      if (count > topCount) {
        topName = name;
        topCount = count;
      }
    }
    return topCount > 0 ? `${topName} (${topCount})` : "-";
  }, [rows]);

  const columns: RekapColumn<PelatihanRow>[] = useMemo(
    () => [
      {
        key: "jenisKategori",
        label: "JENIS KATEGORI",
        width: "22%",
        render: (row) => <span className="rekap-kategori-chip">{row.jenisKategori}</span>,
      },
      {
        key: "namaKategori",
        label: "NAMA KATEGORI",
        width: "22%",
        render: (row) => <span className="fw-semibold text-gray-800">{row.namaKategori}</span>,
      },
      {
        key: "materi",
        label: "MATERI",
        width: "36%",
        render: (row) => <span className="fw-semibold text-gray-900">{row.materi}</span>,
      },
      {
        key: "kategoriMateri",
        label: "KATEGORI MATERI",
        align: "center",
        width: "20%",
        render: (row) => (
          <span className="badge badge-light-primary fw-bold px-3 py-2">
            {row.kategoriMateri}
          </span>
        ),
      },
    ],
    [],
  );

  const handleExportExcel = () => {
    const label = formatPeriodeLabel(appliedFilter);
    const exportRows = rows.map((row) => ({
      "JENIS KATEGORI": row.jenisKategori,
      "NAMA KATEGORI": row.namaKategori,
      MATERI: row.materi,
      "KATEGORI MATERI": row.kategoriMateri,
    }));
    exportToExcel(exportRows, "Rekap Pelatihan", `rekap-pelatihan-${label}.xlsx`);
    showNotification({
      type: "success",
      title: "Export berhasil",
      message: `File rekap-pelatihan-${label}.xlsx berhasil diunduh.`,
    });
  };

  return (
    <RekapLaporanShell
      breadcrumbLabel="Pelatihan"
      title="Rekap Laporan Pelatihan"
      subtitle="Ringkasan pelatihan berdasarkan jenis kategori, nama kategori, materi, dan kategori materi."
      headerIcon={<GraduationCap size={27} />}
      tableTitle="Rekap Laporan Pelatihan"
      tableIcon={<BookOpen size={20} />}
      stats={[
        {
          label: "Total Data Pelatihan",
          value: rows.length,
          icon: <GraduationCap size={22} />,
          tone: "blue",
          hint: `Periode ${formatPeriodeLabel(appliedFilter)}`,
        },
        {
          label: "Nama Kategori Terdata",
          value: new Set(rows.map((r) => `${r.jenisKategori}-${r.namaKategori}`)).size,
          icon: <Layers3 size={22} />,
          tone: "green",
          hint: "Kelompok aktif",
        },
        {
          label: "Kategori Materi Terbanyak",
          value: kategoriMateriTerbanyak,
          icon: <Award size={22} />,
          tone: "orange",
          hint: "Paling sering muncul",
        },
      ]}
      columns={columns}
      rows={rows}
      rowKey={(row, index) => `${row.jenisKategori}-${row.namaKategori}-${row.materi}-${index}`}
      searchText={(row) =>
        `${row.jenisKategori} ${row.namaKategori} ${row.materi} ${row.kategoriMateri}`
      }
      searchPlaceholder="Cari jenis kategori, nama kategori, materi…"
      appliedFilter={appliedFilter}
      onApplyFilter={setAppliedFilter}
      onExportExcel={handleExportExcel}
    />
  );
}
