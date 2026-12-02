"use client";

import { useMemo, useState } from "react";
import { Activity, CalendarCheck, MapPin } from "lucide-react";
import { useCrudNotification } from "@/components/CrudNotification";
import RekapLaporanShell, {
  type PeriodeFilter,
  type RekapColumn,
  formatPeriodeLabel,
} from "../_components/RekapLaporanShell";
import { exportToExcel } from "../_components/exportExcel";

type AktivitasItem = {
  namaBlc: string;
  tanggal: string;
  sesi1: number;
  sesi2: number;
  sesi3: number;
  sesi4: number;
  sesi5: number;
};

type AktivitasTableRow = AktivitasItem & {
  isSubtotal?: boolean;
};

const DATA_BULANAN: Record<string, AktivitasItem[]> = {
  "2026-01": [
    { namaBlc: "BLC Bandarejo", tanggal: "02-01-2026", sesi1: 1, sesi2: 1, sesi3: 0, sesi4: 0, sesi5: 0 },
    { namaBlc: "BLC Bandarejo", tanggal: "05-01-2026", sesi1: 0, sesi2: 0, sesi3: 1, sesi4: 1, sesi5: 1 },
    { namaBlc: "BLC Bandarejo", tanggal: "07-01-2026", sesi1: 0, sesi2: 0, sesi3: 0, sesi4: 1, sesi5: 1 },
    { namaBlc: "BLC Bandarejo", tanggal: "09-01-2026", sesi1: 0, sesi2: 1, sesi3: 1, sesi4: 0, sesi5: 0 },
    { namaBlc: "BLC Bandarejo", tanggal: "10-01-2026", sesi1: 1, sesi2: 1, sesi3: 0, sesi4: 0, sesi5: 0 },
    { namaBlc: "BLC Bandarejo", tanggal: "13-01-2026", sesi1: 1, sesi2: 1, sesi3: 0, sesi4: 0, sesi5: 0 },
    { namaBlc: "BLC Wiyung", tanggal: "03-01-2026", sesi1: 1, sesi2: 1, sesi3: 1, sesi4: 0, sesi5: 0 },
    { namaBlc: "BLC Wiyung", tanggal: "08-01-2026", sesi1: 1, sesi2: 0, sesi3: 1, sesi4: 1, sesi5: 0 },
    { namaBlc: "BLC Wonorejo", tanggal: "04-01-2026", sesi1: 0, sesi2: 1, sesi3: 1, sesi4: 1, sesi5: 0 },
    { namaBlc: "BLC Keputih", tanggal: "06-01-2026", sesi1: 1, sesi2: 1, sesi3: 0, sesi4: 1, sesi5: 1 },
    { namaBlc: "BLC Tambakwedi", tanggal: "11-01-2026", sesi1: 1, sesi2: 0, sesi3: 1, sesi4: 0, sesi5: 1 },
  ],
  "2026-02": [
    { namaBlc: "BLC Bandarejo", tanggal: "02-02-2026", sesi1: 1, sesi2: 1, sesi3: 1, sesi4: 0, sesi5: 0 },
    { namaBlc: "BLC Bandarejo", tanggal: "06-02-2026", sesi1: 0, sesi2: 1, sesi3: 1, sesi4: 1, sesi5: 0 },
    { namaBlc: "BLC Wiyung", tanggal: "04-02-2026", sesi1: 1, sesi2: 1, sesi3: 0, sesi4: 1, sesi5: 1 },
    { namaBlc: "BLC Wonorejo", tanggal: "09-02-2026", sesi1: 1, sesi2: 0, sesi3: 1, sesi4: 1, sesi5: 0 },
    { namaBlc: "BLC Keputih", tanggal: "12-02-2026", sesi1: 1, sesi2: 1, sesi3: 1, sesi4: 0, sesi5: 1 },
  ],
};

function renderSesi(value: number, isSubtotal?: boolean) {
  if (isSubtotal) {
    return <span>{value}</span>;
  }
  return (
    <span className={`rekap-num-pill ${value > 0 ? "nonzero" : "zero"}`}>
      {value}
    </span>
  );
}

export default function RekapLaporanAktivitasPage() {
  const { showNotification } = useCrudNotification();
  const [appliedFilter, setAppliedFilter] = useState<PeriodeFilter>({
    mode: "bulanan",
    bulan: "2026-01",
    tahun: "2026",
  });
  const [selectedBlc, setSelectedBlc] = useState<string>("semua");

  const periodItems = useMemo(() => {
    if (appliedFilter.mode === "tahunan") {
      return Object.entries(DATA_BULANAN)
        .filter(([key]) => key.startsWith(`${appliedFilter.tahun}-`))
        .flatMap(([, items]) => items);
    }
    return DATA_BULANAN[appliedFilter.bulan] ?? [];
  }, [appliedFilter]);

  const blcNames = useMemo(
    () => Array.from(new Set(periodItems.map((item) => item.namaBlc))),
    [periodItems],
  );

  const filteredItems = useMemo(() => {
    if (selectedBlc === "semua") return periodItems;
    return periodItems.filter((item) => item.namaBlc === selectedBlc);
  }, [periodItems, selectedBlc]);

  const rows: AktivitasTableRow[] = useMemo(() => {
    const grouped = new Map<string, AktivitasItem[]>();
    for (const item of filteredItems) {
      const list = grouped.get(item.namaBlc) ?? [];
      list.push(item);
      grouped.set(item.namaBlc, list);
    }

    const result: AktivitasTableRow[] = [];
    for (const [namaBlc, items] of grouped.entries()) {
      let s1 = 0;
      let s2 = 0;
      let s3 = 0;
      let s4 = 0;
      let s5 = 0;
      for (const item of items) {
        result.push(item);
        s1 += item.sesi1;
        s2 += item.sesi2;
        s3 += item.sesi3;
        s4 += item.sesi4;
        s5 += item.sesi5;
      }
      result.push({
        isSubtotal: true,
        namaBlc: `Total ${namaBlc}`,
        tanggal: "",
        sesi1: s1,
        sesi2: s2,
        sesi3: s3,
        sesi4: s4,
        sesi5: s5,
      });
    }
    return result;
  }, [filteredItems]);

  const totalSesi = useMemo(
    () =>
      filteredItems.reduce(
        (acc, item) => acc + item.sesi1 + item.sesi2 + item.sesi3 + item.sesi4 + item.sesi5,
        0,
      ),
    [filteredItems],
  );

  const columns: RekapColumn<AktivitasTableRow>[] = useMemo(
    () => [
      {
        key: "namaBlc",
        label: "NAMA BLC",
        width: "28%",
        render: (row) =>
          row.isSubtotal ? (
            <span className="fw-bolder text-gray-900">{row.namaBlc}</span>
          ) : (
            <div className="d-flex align-items-center gap-2">
              <span className="lokasiblc-pin"><MapPin size={16} /></span>
              <span className="fw-bold text-gray-900">{row.namaBlc}</span>
            </div>
          ),
      },
      {
        key: "tanggal",
        label: "TANGGAL",
        width: "22%",
        render: (row) =>
          row.isSubtotal ? null : (
            <span className="text-gray-700 fw-semibold">{row.tanggal}</span>
          ),
      },
      { key: "sesi1", label: "SESI 1", align: "center", width: "10%", render: (r) => renderSesi(r.sesi1, r.isSubtotal) },
      { key: "sesi2", label: "SESI 2", align: "center", width: "10%", render: (r) => renderSesi(r.sesi2, r.isSubtotal) },
      { key: "sesi3", label: "SESI 3", align: "center", width: "10%", render: (r) => renderSesi(r.sesi3, r.isSubtotal) },
      { key: "sesi4", label: "SESI 4", align: "center", width: "10%", render: (r) => renderSesi(r.sesi4, r.isSubtotal) },
      { key: "sesi5", label: "SESI 5", align: "center", width: "10%", render: (r) => renderSesi(r.sesi5, r.isSubtotal) },
    ],
    [],
  );

  const handleExportExcel = () => {
    const label = formatPeriodeLabel(appliedFilter);
    const exportRows = rows.map((row) => ({
      "NAMA BLC": row.namaBlc,
      TANGGAL: row.tanggal,
      "SESI 1": row.sesi1,
      "SESI 2": row.sesi2,
      "SESI 3": row.sesi3,
      "SESI 4": row.sesi4,
      "SESI 5": row.sesi5,
    }));
    exportToExcel(exportRows, "Rekap Aktivitas", `rekap-aktivitas-${label}.xlsx`);
    showNotification({
      type: "success",
      title: "Export berhasil",
      message: `File rekap-aktivitas-${label}.xlsx berhasil diunduh.`,
    });
  };

  return (
    <RekapLaporanShell
      breadcrumbLabel="Aktivitas"
      title="Rekap Laporan Aktivitas"
      subtitle="Monitoring aktivitas harian BLC berdasarkan pembagian Sesi 1 sampai Sesi 5."
      headerIcon={<Activity size={27} />}
      tableTitle="Rekap Laporan Aktivitas"
      tableIcon={<CalendarCheck size={20} />}
      extraFilter={
        <div className="flex-grow-1" style={{ maxWidth: 230 }}>
          <label htmlFor="rekap-filter-blc" className="form-label fs-7 fw-bold text-gray-700 mb-2">
            Filter Nama BLC
          </label>
          <select
            id="rekap-filter-blc"
            className="form-select form-select-sm"
            value={selectedBlc}
            onChange={(event) => setSelectedBlc(event.target.value)}
          >
            <option value="semua">Semua BLC</option>
            {blcNames.map((namaBlc) => (
              <option key={namaBlc} value={namaBlc}>
                {namaBlc}
              </option>
            ))}
          </select>
        </div>
      }
      stats={[
        {
          label: selectedBlc === "semua" ? "Total Aktivitas Sesi" : `Total Sesi (${selectedBlc})`,
          value: totalSesi,
          icon: <Activity size={22} />,
          tone: "blue",
          hint: selectedBlc === "semua" ? `Periode ${formatPeriodeLabel(appliedFilter)}` : `${filteredItems.length} hari aktif`,
        },
        {
          label: "Lokasi BLC Aktif",
          value: blcNames.length,
          icon: <MapPin size={22} />,
          tone: "green",
          hint: "BLC aktif",
        },
        {
          label: "Total Hari Aktivitas",
          value: filteredItems.length,
          icon: <CalendarCheck size={22} />,
          tone: "orange",
          hint: "Catatan harian",
        },
      ]}
      columns={columns}
      rows={rows}
      rowKey={(row, index) => `${row.namaBlc}-${row.tanggal}-${row.isSubtotal ? "sub" : "row"}-${index}`}
      rowClassName={(row) => (row.isSubtotal ? "rekap-subtotal-row" : "")}
      searchText={(row) => `${row.namaBlc} ${row.tanggal}`}
      searchPlaceholder="Cari nama BLC atau tanggal…"
      defaultPageSize={25}
      appliedFilter={appliedFilter}
      onApplyFilter={(next) => {
        setAppliedFilter(next);
        setSelectedBlc("semua");
      }}
      onExportExcel={handleExportExcel}
    />
  );
}
