"use client";

import { useMemo, useState } from "react";
import { UserCheck, Users, UserPlus } from "lucide-react";
import { useCrudNotification } from "@/components/CrudNotification";
import RekapLaporanShell, {
  type PeriodeFilter,
  type RekapColumn,
  formatPeriodeLabel,
} from "../_components/RekapLaporanShell";
import { exportToExcel } from "../_components/exportExcel";

type PengunjungRow = {
  jenisKategori: string;
  namaKelompok: string;
  gender: "Female" | "Male";
  jumlah: number;
};

const DATA_BULANAN: Record<string, PengunjungRow[]> = {
  "2026-01": [
    { jenisKategori: "NON PEKERJA", namaKelompok: "BK", gender: "Female", jumlah: 0 },
    { jenisKategori: "NON PEKERJA", namaKelompok: "BK", gender: "Male", jumlah: 1 },
    { jenisKategori: "NON PEKERJA", namaKelompok: "IRT", gender: "Female", jumlah: 5 },
    { jenisKategori: "NON PEKERJA", namaKelompok: "IRT", gender: "Male", jumlah: 0 },
    { jenisKategori: "NON PEKERJA", namaKelompok: "PENSIUNAN", gender: "Female", jumlah: 0 },
    { jenisKategori: "NON PEKERJA", namaKelompok: "PENSIUNAN", gender: "Male", jumlah: 1 },
    { jenisKategori: "PELAJAR / MAHASISWA", namaKelompok: "SMA / SMK", gender: "Female", jumlah: 12 },
    { jenisKategori: "PELAJAR / MAHASISWA", namaKelompok: "SMA / SMK", gender: "Male", jumlah: 14 },
    { jenisKategori: "PEKERJA", namaKelompok: "UMKM", gender: "Female", jumlah: 9 },
    { jenisKategori: "PEKERJA", namaKelompok: "UMKM", gender: "Male", jumlah: 6 },
    { jenisKategori: "PEKERJA", namaKelompok: "KARYAWAN SWASTA", gender: "Female", jumlah: 4 },
    { jenisKategori: "PEKERJA", namaKelompok: "KARYAWAN SWASTA", gender: "Male", jumlah: 7 },
  ],
  "2026-02": [
    { jenisKategori: "NON PEKERJA", namaKelompok: "BK", gender: "Female", jumlah: 3 },
    { jenisKategori: "NON PEKERJA", namaKelompok: "BK", gender: "Male", jumlah: 2 },
    { jenisKategori: "NON PEKERJA", namaKelompok: "IRT", gender: "Female", jumlah: 8 },
    { jenisKategori: "NON PEKERJA", namaKelompok: "PENSIUNAN", gender: "Male", jumlah: 2 },
    { jenisKategori: "PELAJAR / MAHASISWA", namaKelompok: "SMA / SMK", gender: "Female", jumlah: 15 },
    { jenisKategori: "PELAJAR / MAHASISWA", namaKelompok: "SMA / SMK", gender: "Male", jumlah: 11 },
    { jenisKategori: "PEKERJA", namaKelompok: "UMKM", gender: "Female", jumlah: 11 },
    { jenisKategori: "PEKERJA", namaKelompok: "UMKM", gender: "Male", jumlah: 8 },
  ],
};

function aggregateByYear(year: string): PengunjungRow[] {
  const matchingKeys = Object.keys(DATA_BULANAN).filter((key) => key.startsWith(`${year}-`));
  const map = new Map<string, PengunjungRow>();

  for (const key of matchingKeys) {
    for (const item of DATA_BULANAN[key]) {
      const mapKey = `${item.jenisKategori}__${item.namaKelompok}__${item.gender}`;
      const existing = map.get(mapKey);
      if (existing) {
        existing.jumlah += item.jumlah;
      } else {
        map.set(mapKey, { ...item });
      }
    }
  }

  return Array.from(map.values());
}

export default function RekapLaporanPengunjungPage() {
  const { showNotification } = useCrudNotification();
  const [appliedFilter, setAppliedFilter] = useState<PeriodeFilter>({
    mode: "bulanan",
    bulan: "2026-01",
    tahun: "2026",
  });

  const rows = useMemo(() => {
    if (appliedFilter.mode === "tahunan") {
      return aggregateByYear(appliedFilter.tahun);
    }
    return DATA_BULANAN[appliedFilter.bulan] ?? [];
  }, [appliedFilter]);

  const summary = useMemo(() => {
    let total = 0;
    let female = 0;
    let male = 0;
    for (const row of rows) {
      total += row.jumlah;
      if (row.gender === "Female") female += row.jumlah;
      else male += row.jumlah;
    }
    return { total, female, male };
  }, [rows]);

  const columns: RekapColumn<PengunjungRow>[] = useMemo(
    () => [
      {
        key: "jenisKategori",
        label: "JENIS KATEGORI",
        width: "30%",
        render: (row) => <span className="rekap-kategori-chip">{row.jenisKategori}</span>,
        footer: "TOTAL PENGUNJUNG",
      },
      {
        key: "namaKelompok",
        label: "NAMA KELOMPOK",
        width: "30%",
        render: (row) => <span className="fw-semibold text-gray-800">{row.namaKelompok}</span>,
      },
      {
        key: "gender",
        label: "GENDER",
        align: "center",
        width: "20%",
        render: (row) => (
          <span className={`rekap-gender-badge ${row.gender === "Female" ? "female" : "male"}`}>
            {row.gender}
          </span>
        ),
      },
      {
        key: "jumlah",
        label: "JUMLAH",
        align: "center",
        width: "20%",
        render: (row) => (
          <span className={`rekap-num-pill ${row.jumlah > 0 ? "nonzero" : "zero"}`}>
            {row.jumlah}
          </span>
        ),
        footer: summary.total,
      },
    ],
    [summary.total],
  );

  const handleExportExcel = () => {
    const label = formatPeriodeLabel(appliedFilter);
    const exportRows = rows.map((row) => ({
      "JENIS KATEGORI": row.jenisKategori,
      "NAMA KELOMPOK": row.namaKelompok,
      GENDER: row.gender,
      JUMLAH: row.jumlah,
    }));
    exportToExcel(exportRows, "Rekap Pengunjung", `rekap-pengunjung-${label}.xlsx`);
    showNotification({
      type: "success",
      title: "Export berhasil",
      message: `File rekap-pengunjung-${label}.xlsx berhasil diunduh.`,
    });
  };

  return (
    <RekapLaporanShell
      breadcrumbLabel="Pengunjung"
      title="Rekap Laporan Pengunjung"
      subtitle="Rekapitulasi jumlah pengunjung BLC berdasarkan jenis kategori, kelompok, dan gender."
      headerIcon={<Users size={27} />}
      tableTitle="Rekap Laporan Pengunjung"
      tableIcon={<UserCheck size={20} />}
      stats={[
        {
          label: "Total Pengunjung",
          value: summary.total,
          icon: <Users size={22} />,
          tone: "blue",
          hint: `Periode ${formatPeriodeLabel(appliedFilter)}`,
        },
        {
          label: "Perempuan",
          value: summary.female,
          icon: <UserPlus size={22} />,
          tone: "orange",
          hint: "Female",
        },
        {
          label: "Laki-laki",
          value: summary.male,
          icon: <UserCheck size={22} />,
          tone: "green",
          hint: "Male",
        },
      ]}
      columns={columns}
      rows={rows}
      rowKey={(row, index) => `${row.jenisKategori}-${row.namaKelompok}-${row.gender}-${index}`}
      searchText={(row) => `${row.jenisKategori} ${row.namaKelompok} ${row.gender}`}
      searchPlaceholder="Cari kategori, kelompok, gender…"
      appliedFilter={appliedFilter}
      onApplyFilter={setAppliedFilter}
      onExportExcel={handleExportExcel}
    />
  );
}
