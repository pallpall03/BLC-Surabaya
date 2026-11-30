import Link from "next/link";
import { CalendarDays, Eye } from "lucide-react";
import { hariDariTanggal, statusTanggal, waktuJadwal } from "../data";
import type { JadwalTanggal, Kelas } from "../api";

type Pertemuan = { key: string; kelas: Kelas; jadwal: JadwalTanggal };

function tanggalLengkap(tanggal: string) {
  return new Date(`${tanggal}T00:00:00`).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
}

function labelJam(jadwal: JadwalTanggal) {
  const jam = waktuJadwal(jadwal).trim();
  return jam === "-" ? "-" : jam;
}

export default function JadwalKelas({ kelas }: { kelas: Kelas[] }) {
  const pertemuan: Pertemuan[] = kelas.flatMap((item) => item.jadwal
    .filter((j) => statusTanggal(j) !== "Selesai")
    .map((j) => ({ key: `${item.id}-${j.tanggal}`, kelas: item, jadwal: j })))
    .sort((a, b) => a.jadwal.tanggal.localeCompare(b.jadwal.tanggal) || labelJam(a.jadwal).localeCompare(labelJam(b.jadwal)));

  return (
    <div className="table-responsive">
      <table className="table table-bordered align-middle mb-0" style={{ minWidth: 900 }}>
        <thead>
          <tr className="bg-light-primary fw-bold text-gray-800">
            <th>Status</th>
            <th>Tanggal</th>
            <th>Hari</th>
            <th>Jam</th>
            <th>Materi</th>
            <th>Kelas</th>
            <th className="text-end">Detail</th>
          </tr>
        </thead>
        <tbody>
          {pertemuan.length === 0 ? (
            <tr>
              <td colSpan={7} className="py-10 text-center text-gray-500">
                <span className="d-inline-flex align-items-center gap-2"><CalendarDays size={18} /> Belum ada jadwal kelas aktif atau akan datang.</span>
              </td>
            </tr>
          ) : pertemuan.map(({ key, kelas: item, jadwal }) => {
            const status = statusTanggal(jadwal);
            return (
              <tr key={key}>
                <td>
                  <span className={`badge fs-8 py-2 px-3 ${status === "Aktif" ? "badge-light-success" : "badge-light-warning"}`}>
                    {status}
                  </span>
                </td>
                <td className="fw-semibold text-gray-800">{tanggalLengkap(jadwal.tanggal)}</td>
                <td>{hariDariTanggal(jadwal.tanggal)}</td>
                <td className="text-gray-700">{labelJam(jadwal)}</td>
                <td>{item.materi}</td>
                <td className="fw-semibold text-gray-900">{item.nama}</td>
                <td className="text-end">
                  <Link href={`/instruktur/daftar_kelas/${item.id}/peserta`} className="btn btn-sm btn-light-primary d-inline-flex align-items-center gap-2">
                    <Eye size={15} /> Detail
                  </Link>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
