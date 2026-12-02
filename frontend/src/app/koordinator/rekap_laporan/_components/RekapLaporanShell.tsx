"use client";

import { type ReactNode, useMemo, useState } from "react";
import {
  Calendar,
  CalendarRange,
  ChevronLeft,
  ChevronRight,
  Download,
  Filter,
  Home,
  RotateCcw,
  Search,
} from "lucide-react";
import KoordinatorStatCard, { type StatTone } from "@/components/koordinator/KoordinatorStatCard";

export type PeriodeMode = "bulanan" | "tahunan";

export type PeriodeFilter = {
  mode: PeriodeMode;
  bulan: string; // format: YYYY-MM (dari input type="month")
  tahun: string; // format: YYYY
};

export function formatPeriodeLabel(filter: PeriodeFilter): string {
  if (filter.mode === "tahunan") {
    return `Tahun ${filter.tahun}`;
  }
  const [year, month] = filter.bulan.split("-");
  return month && year ? `${month}-${year}` : filter.bulan;
}

export type RekapStatItem = {
  label: string;
  value: string | number;
  icon: ReactNode;
  tone?: StatTone;
  hint?: string;
};

export type RekapColumn<T> = {
  key: string;
  label: string;
  align?: "left" | "center" | "right";
  width?: number | string;
  render: (row: T) => ReactNode;
  footer?: ReactNode;
};

type RekapLaporanShellProps<T> = {
  breadcrumbLabel: string;
  title: string;
  subtitle: string;
  headerIcon: ReactNode;
  tableTitle: string;
  tableIcon: ReactNode;
  stats: RekapStatItem[];
  columns: RekapColumn<T>[];
  rows: T[];
  rowKey: (row: T, index: number) => string;
  rowClassName?: (row: T) => string;
  searchText: (row: T) => string;
  searchPlaceholder: string;
  defaultPageSize?: number;
  appliedFilter: PeriodeFilter;
  onApplyFilter: (filter: PeriodeFilter) => void;
  onExportExcel: () => void;
  availableYears?: string[];
  extraFilter?: ReactNode;
  beforeTable?: ReactNode;
};

const DEFAULT_YEARS = ["2024", "2025", "2026"];

export default function RekapLaporanShell<T>({
  breadcrumbLabel,
  title,
  subtitle,
  headerIcon,
  tableTitle,
  tableIcon,
  stats,
  columns,
  rows,
  rowKey,
  rowClassName,
  searchText,
  searchPlaceholder,
  defaultPageSize = 10,
  appliedFilter,
  onApplyFilter,
  onExportExcel,
  availableYears = DEFAULT_YEARS,
  extraFilter,
  beforeTable,
}: RekapLaporanShellProps<T>) {
  const [draftMode, setDraftMode] = useState<PeriodeMode>(appliedFilter.mode);
  const [draftBulan, setDraftBulan] = useState(appliedFilter.bulan);
  const [draftTahun, setDraftTahun] = useState(appliedFilter.tahun);

  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(defaultPageSize);

  const periodeLabel = formatPeriodeLabel(appliedFilter);

  const filteredRows = useMemo(() => {
    const keyword = query.trim().toLocaleLowerCase("id");
    if (!keyword) return rows;
    return rows.filter((row) => searchText(row).toLocaleLowerCase("id").includes(keyword));
  }, [rows, query, searchText]);

  const totalPages = Math.max(1, Math.ceil(filteredRows.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const startIndex = (currentPage - 1) * pageSize;
  const visibleRows = filteredRows.slice(startIndex, startIndex + pageSize);
  const showingStart = filteredRows.length ? startIndex + 1 : 0;
  const showingEnd = Math.min(startIndex + pageSize, filteredRows.length);

  const hasFooter = columns.some((col) => col.footer !== undefined);

  const handleFilterSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    onApplyFilter({
      mode: draftMode,
      bulan: draftBulan || "2026-01",
      tahun: draftTahun || "2026",
    });
    setPage(1);
  };

  return (
    <main>
      <section className="materi-page-header">
        <div className="d-flex flex-column flex-lg-row align-items-lg-center justify-content-between gap-4">
          <div>
            <div className="materi-breadcrumb d-flex align-items-center gap-2 fs-7 fw-semibold mb-2">
              <Home size={14} />
              <span>Rekap Laporan</span>
              <ChevronRight size={14} />
              <span>{breadcrumbLabel}</span>
            </div>
            <h1 className="fs-2 fw-bolder mb-2">{title}</h1>
            <p className="mb-0 text-white text-opacity-75">{subtitle}</p>
          </div>
          <span className="symbol symbol-55px flex-shrink-0" aria-hidden="true">
            <span className="symbol-label bg-white bg-opacity-15 text-white">{headerIcon}</span>
          </span>
        </div>
      </section>

      <section className="card rekap-filter-card mt-4" aria-label="Filter periode laporan">
        <form onSubmit={handleFilterSubmit} className="card-body p-4">
          <div className="d-flex flex-column flex-lg-row align-items-lg-end justify-content-between gap-4">
            <div className="d-flex flex-column flex-sm-row align-items-sm-end gap-4 flex-grow-1">
              <div>
                <span className="form-label fs-7 fw-bold text-gray-700 d-block mb-2">Jenis Periode</span>
                <div className="rekap-segmented" role="group" aria-label="Pilih mode periode">
                  <button
                    type="button"
                    className={`rekap-segmented-btn${draftMode === "bulanan" ? " active" : ""}`}
                    onClick={() => setDraftMode("bulanan")}
                  >
                    <Calendar size={14} /> Bulanan
                  </button>
                  <button
                    type="button"
                    className={`rekap-segmented-btn${draftMode === "tahunan" ? " active" : ""}`}
                    onClick={() => setDraftMode("tahunan")}
                  >
                    <CalendarRange size={14} /> Tahunan
                  </button>
                </div>
              </div>

              {draftMode === "bulanan" ? (
                <div className="flex-grow-1" style={{ maxWidth: 260 }}>
                  <label htmlFor="rekap-filter-bulan" className="form-label fs-7 fw-bold text-gray-700 mb-2">
                    Pilih Bulan
                  </label>
                  <input
                    id="rekap-filter-bulan"
                    type="month"
                    className="form-control form-control-sm"
                    value={draftBulan}
                    onChange={(event) => setDraftBulan(event.target.value)}
                  />
                </div>
              ) : (
                <div className="flex-grow-1" style={{ maxWidth: 220 }}>
                  <label htmlFor="rekap-filter-tahun" className="form-label fs-7 fw-bold text-gray-700 mb-2">
                    Pilih Tahun
                  </label>
                  <select
                    id="rekap-filter-tahun"
                    className="form-select form-select-sm"
                    value={draftTahun}
                    onChange={(event) => setDraftTahun(event.target.value)}
                  >
                    {availableYears.map((year) => (
                      <option key={year} value={year}>
                        {year}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <button
                  type="submit"
                  className="btn btn-primary btn-sm d-inline-flex align-items-center gap-2 px-4"
                >
                  <Filter size={15} /> Tampilkan
                </button>
              </div>
              {extraFilter}
            </div>
          </div>
        </form>
      </section>

      <section className="row g-4 mt-1" aria-label="Ringkasan rekap laporan">
        {stats.map((stat) => (
          <div className="col-12 col-sm-6 col-xl-4" key={stat.label}>
            <KoordinatorStatCard
              label={stat.label}
              value={stat.value}
              icon={stat.icon}
              tone={stat.tone ?? "blue"}
              badge={stat.hint}
            />
          </div>
        ))}
      </section>

      <section className="card kategori-table-card mt-4" aria-labelledby="rekap-table-title">
        <div className="card-header d-flex flex-column flex-xl-row align-items-xl-center justify-content-between gap-3 py-4 px-4 px-lg-5">
          <div className="d-flex align-items-center gap-3">
            <span className="symbol symbol-40px">
              <span className="symbol-label bg-orange-100 text-orange-600">{tableIcon}</span>
            </span>
            <div>
              <h2 id="rekap-table-title" className="fs-5 fw-bold text-gray-900 mb-1">
                {tableTitle} {periodeLabel}
              </h2>
              <p className="text-muted fs-7 mb-0">
                Data rekapitulasi periode {periodeLabel}.
              </p>
            </div>
          </div>

          <div className="d-flex flex-column flex-sm-row align-items-stretch align-items-sm-center gap-3 w-100 w-xl-auto">
            <div className="position-relative materi-search flex-grow-1" style={{ minWidth: 230 }}>
              <Search
                size={17}
                className="position-absolute text-gray-400"
                style={{ left: 13, top: 10, zIndex: 2 }}
              />
              <input
                type="search"
                className="form-control form-control-sm"
                style={{ paddingLeft: 38 }}
                placeholder={searchPlaceholder}
                aria-label={searchPlaceholder}
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setPage(1);
                }}
              />
            </div>

            <button
              type="button"
              className="rekap-excel-btn flex-shrink-0 justify-content-center"
              onClick={onExportExcel}
              disabled={filteredRows.length === 0}
            >
              <Download size={15} /> Export Excel
            </button>
          </div>
        </div>

        <div className="card-body p-4">
          {beforeTable}
          <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3 mb-4">
            <div className="d-flex align-items-center gap-2 text-gray-700 fs-7">
              <label htmlFor="rekap-page-size">Show</label>
              <select
                id="rekap-page-size"
                className="form-select form-select-sm"
                style={{ width: 82 }}
                value={pageSize}
                onChange={(event) => {
                  setPageSize(Number(event.target.value));
                  setPage(1);
                }}
              >
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </select>
              <span>entries</span>
            </div>
            <span className="text-muted fs-7">
              Menampilkan <strong className="text-gray-900">{filteredRows.length}</strong> dari {rows.length} baris data
            </span>
          </div>

          <div className="table-responsive">
            <table className="table align-middle materi-table rekap-table">
              <thead>
                <tr>
                  {columns.map((col) => {
                    const alignClass =
                      col.align === "center"
                        ? "text-center"
                        : col.align === "right"
                          ? "text-end"
                          : "";
                    return (
                      <th
                        key={col.key}
                        scope="col"
                        className={alignClass}
                        style={col.width ? { width: col.width } : undefined}
                      >
                        {col.label}
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody>
                {visibleRows.map((row, index) => (
                  <tr
                    key={rowKey(row, startIndex + index)}
                    className={rowClassName ? rowClassName(row) : undefined}
                  >
                    {columns.map((col) => {
                      const alignClass =
                        col.align === "center"
                          ? "text-center"
                          : col.align === "right"
                            ? "text-end"
                            : "";
                      return (
                        <td key={col.key} className={alignClass}>
                          {col.render(row)}
                        </td>
                      );
                    })}
                  </tr>
                ))}

                {!visibleRows.length && (
                  <tr>
                    <td colSpan={columns.length}>
                      <div className="text-center py-8">
                        <Search size={28} className="text-gray-400 mb-3" />
                        <h3 className="fs-6 fw-bold text-gray-900">Data tidak ditemukan</h3>
                        <p className="text-muted fs-7 mb-3">
                          Tidak ada data untuk periode atau kata kunci yang dipilih.
                        </p>
                        {query && (
                          <button
                            type="button"
                            className="btn btn-sm btn-light d-inline-flex align-items-center gap-2"
                            onClick={() => {
                              setQuery("");
                              setPage(1);
                            }}
                          >
                            <RotateCcw size={14} /> Reset pencarian
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
              {hasFooter && visibleRows.length > 0 && (
                <tfoot>
                  <tr>
                    {columns.map((col) => {
                      const alignClass =
                        col.align === "center"
                          ? "text-center"
                          : col.align === "right"
                            ? "text-end"
                            : "";
                      return (
                        <td key={col.key} className={alignClass}>
                          {col.footer ?? null}
                        </td>
                      );
                    })}
                  </tr>
                </tfoot>
              )}
            </table>
          </div>
        </div>

        <div className="card-footer d-flex flex-column flex-sm-row align-items-sm-center justify-content-between gap-3 px-4 px-lg-5 py-3">
          <span className="text-muted fs-7">
            Showing {showingStart} to {showingEnd} of {filteredRows.length} entries
          </span>
          <nav className="kategori-pagination" aria-label={`Pagination ${tableTitle}`}>
            <button
              type="button"
              className="page-link"
              onClick={() => setPage((current) => Math.max(1, current - 1))}
              disabled={currentPage === 1}
            >
              <ChevronLeft size={15} /> Previous
            </button>
            {Array.from({ length: totalPages }, (_, index) => index + 1).map((pageNumber) => (
              <button
                type="button"
                className={`page-link${pageNumber === currentPage ? " active" : ""}`}
                key={pageNumber}
                aria-current={pageNumber === currentPage ? "page" : undefined}
                onClick={() => setPage(pageNumber)}
              >
                {pageNumber}
              </button>
            ))}
            <button
              type="button"
              className="page-link"
              onClick={() => setPage((current) => Math.min(totalPages, current + 1))}
              disabled={currentPage === totalPages}
            >
              Next <ChevronRight size={15} />
            </button>
          </nav>
        </div>
      </section>
    </main>
  );
}
