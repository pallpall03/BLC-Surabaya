export const SESI = [
  { no: 1, jam: "07.30-09.00" },
  { no: 2, jam: "09.00-10.30" },
  { no: 3, jam: "10.30-12.00" },
  { no: 4, jam: "13.00-14.30" },
  { no: 5, jam: "14.30-16.00" },
];

import type { JadwalTanggal, Kelas } from "./api";
export type { Kelas, JadwalTanggal } from "./api";

export function hariDariTanggal(tanggal: string) {
  return new Date(`${tanggal}T00:00:00`).toLocaleDateString("id-ID", { weekday: "long" });
}

export type CalonPeserta = {
  id: number; nik: string; noDaftar: string; nama: string; jk: "L" | "P"; kategori: string; blc: string;
};

export const jamSesi = (no: number) => SESI.find((s) => s.no === no)?.jam ?? "";

function menit(jam: string) {
  const [mulai, selesai] = jam.split(/[-–]/);
  const keMenit = (nilai?: string) => {
    const [jamAngka, menitAngka] = (nilai ?? "").split(/[.:]/).map(Number);
    return Number.isFinite(jamAngka) && Number.isFinite(menitAngka) ? jamAngka * 60 + menitAngka : null;
  };
  const awal = keMenit(mulai);
  const akhir = keMenit(selesai);
  return awal === null || akhir === null ? null : [awal, akhir] as const;
}

export function waktuJadwal(jadwal: Pick<JadwalTanggal, "modeSesi" | "jamMulai" | "jamSelesai" | "waktuSesi">) {
  return jadwal.modeSesi === "manual"
    ? `${jadwal.jamMulai ?? ""}-${jadwal.jamSelesai ?? ""}`
    : jadwal.waktuSesi ?? "";
}

function normalisasiJam(jam?: string) {
  if (!jam) return "";
  const [jamAngka, menitAngka] = jam.trim().replace(".", ":").split(":");
  return `${jamAngka.padStart(2, "0")}:${(menitAngka ?? "00").slice(0, 2).padStart(2, "0")}`;
}

export function jadwalManual(jadwal: JadwalTanggal[]): JadwalTanggal[] {
  return jadwal.map((item) => {
    const [mulai, selesai] = item.modeSesi === "manual"
      ? [normalisasiJam(item.jamMulai), normalisasiJam(item.jamSelesai)]
      : (item.waktuSesi ?? "").split(/[-–]/).map(normalisasiJam);
    return {
      ...item,
      modeSesi: "manual",
      sesiId: null,
      jamMulai: mulai,
      jamSelesai: selesai,
    };
  });
}

export function statusTanggal(jadwal: JadwalTanggal) {
  if (jadwal.status) return jadwal.status;
  const rentang = menit(waktuJadwal(jadwal));
  if (!rentang) return "Selesai";
  const [mulai, selesai] = rentang;
  const sekarang = new Date();
  const kini = sekarang.getHours() * 60 + sekarang.getMinutes();
  const hariIni = `${sekarang.getFullYear()}-${String(sekarang.getMonth() + 1).padStart(2, "0")}-${String(sekarang.getDate()).padStart(2, "0")}`;
  if (jadwal.tanggal < hariIni || (jadwal.tanggal === hariIni && kini >= selesai)) return "Selesai";
  if (jadwal.tanggal === hariIni && kini >= mulai) return "Aktif";
  return "Akan datang";
}

export function cariBentrok(lain: Kelas[], pilihan: JadwalTanggal[]) {
  const hasil: string[] = [];
  for (const baru of pilihan) {
    const rentang = menit(waktuJadwal(baru));
    if (!rentang) continue;
    for (const k of lain) {
      if (k.status === "Selesai") continue;
      const jadwalLama: JadwalTanggal[] = k.jadwal.length ? k.jadwal : k.tanggalList.map((tanggal) => ({
        tanggal,
        modeSesi: k.modeSesi,
        sesiId: k.sesi_id,
        jamMulai: k.jamMulai,
        jamSelesai: k.jamSelesai,
        waktuSesi: k.waktuSesi,
      }));
      if (jadwalLama.length === 0) {
        const rentangLama = menit(waktuJadwal({ modeSesi: k.modeSesi, jamMulai: k.jamMulai, jamSelesai: k.jamSelesai, waktuSesi: k.waktuSesi }));
        if (k.hari.includes(hariDariTanggal(baru.tanggal)) && rentangLama && rentang[0] < rentangLama[1] && rentangLama[0] < rentang[1]) {
          hasil.push(`${k.nama}: ${baru.tanggal} (jadwal lama)`);
        }
        continue;
      }
      for (const lama of jadwalLama) {
        if (lama.tanggal !== baru.tanggal || statusTanggal(lama) === "Selesai") continue;
        const rentangLama = menit(waktuJadwal(lama));
        if (rentangLama && rentang[0] < rentangLama[1] && rentangLama[0] < rentang[1]) {
          hasil.push(`${k.nama}: ${baru.tanggal}`);
        }
      }
    }
  }
  return [...new Set(hasil)];
}

export function validasiJam(jadwal: JadwalTanggal[]) {
  for (const item of jadwal) {
    if (!item.materiId) return `Pilih materi untuk tanggal ${item.tanggal}.`;
    const rentang = menit(`${item.jamMulai}-${item.jamSelesai}`);
    if (!rentang) return `Isi jam mulai dan jam selesai yang valid untuk ${item.tanggal}.`;
    if (rentang[1] <= rentang[0]) return `Jam selesai harus setelah jam mulai untuk ${item.tanggal}.`;
  }
  return "";
}

export function validasiKelas(jadwal: JadwalTanggal[], bentrok: string[]) {
  if (jadwal.length === 0) return "Pilih minimal satu tanggal.";
  if (bentrok.length) return `Jadwal bentrok: ${bentrok.join(", ")}.`;
  return "";
}

export function jadwalInput(jadwal: JadwalTanggal[]) {
  return jadwal.map((item) => ({
    tanggal: item.tanggal,
    materi_id: item.materiId ?? "",
    mode_sesi: "manual" as const,
    sesi_id: null,
    jam_mulai: item.jamMulai ?? null,
    jam_selesai: item.jamSelesai ?? null,
  }));
}
