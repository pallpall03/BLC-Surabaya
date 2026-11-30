"use client";

import { useState } from "react";
import Link from "next/link";
import { AlertTriangle, BookOpen, CalendarDays, Clock, MapPin, Save, Search, Tag, Users } from "lucide-react";
import type { JadwalTanggal, OpsiKelas } from "../api";
import { hariDariTanggal } from "../data";

export type { OpsiKelas } from "../api";
export type NilaiKelas = {
  nama: string;
  tanggal: string[];
  jadwal: JadwalTanggal[];
  hari: string[];
  lokasiBlcId: number;
  kapasitas: number;
};

function PilihanMateri({ item, opsi, onChange }: {
  item: JadwalTanggal;
  opsi: OpsiKelas;
  onChange: (perubahan: Partial<JadwalTanggal>) => void;
}) {
  const [cariKategori, setCariKategori] = useState("");
  const [cariMateri, setCariMateri] = useState("");
  const normalisasi = (teks: string) => teks.toLocaleLowerCase("id-ID").trim();
  const kategoriTerpilih = opsi.kategori.find((kategori) => kategori.id === item.kategoriId);
  const materiTerpilih = opsi.materi.find((materi) => materi.id === item.materiId);
  const kategoriHasil = opsi.kategori.filter((kategori) => normalisasi(kategori.nama).includes(normalisasi(cariKategori)));
  const kategoriOpsi = kategoriTerpilih && !kategoriHasil.some((kategori) => kategori.id === kategoriTerpilih.id)
    ? [kategoriTerpilih, ...kategoriHasil]
    : kategoriHasil;
  const materiKategori = item.kategoriId == null
    ? opsi.materi
    : opsi.materi.filter((materi) => materi.kategori_materi_id === item.kategoriId);
  const materiHasil = materiKategori.filter((materi) => normalisasi(materi.nama_materi).includes(normalisasi(cariMateri)));
  const materiOpsi = materiTerpilih && !materiHasil.some((materi) => materi.id === materiTerpilih.id)
    ? [materiTerpilih, ...materiHasil]
    : materiHasil;
  const input = "w-full rounded-xl border border-orange-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-orange-400 focus:ring-4 focus-orange-200/60";

  return (
    <div className="mt-4 border-t border-orange-100 pt-4">
      <div className="grid gap-3 lg:grid-cols-2">
        <div>
          <label className="mb-2 flex items-center gap-2 text-xs font-semibold text-slate-700"><Tag size={14} className="text-orange-500" /> Kategori materi</label>
          <div className="relative mb-2">
            <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input value={cariKategori} onChange={(e) => setCariKategori(e.target.value)} placeholder="Cari kategori..." aria-label={`Cari kategori ${item.tanggal}`} className={`${input} pl-9`} />
          </div>
          <select aria-label={`Kategori materi ${item.tanggal}`} value={item.kategoriId ?? ""} onChange={(e) => onChange({ kategoriId: e.target.value ? Number(e.target.value) : null, materiId: "" })} className={input}>
            <option value="">Semua kategori</option>
            {kategoriOpsi.map((kategori) => <option key={kategori.id} value={kategori.id}>{kategori.nama}</option>)}
          </select>
        </div>
        <div>
          <label className="mb-2 flex items-center gap-2 text-xs font-semibold text-slate-700"><BookOpen size={14} className="text-violet-500" /> Materi</label>
          <div className="relative mb-2">
            <Search size={15} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input value={cariMateri} onChange={(e) => setCariMateri(e.target.value)} placeholder="Cari materi..." aria-label={`Cari materi ${item.tanggal}`} className={`${input} pl-9`} />
          </div>
          <select aria-label={`Materi ${item.tanggal}`} value={item.materiId ?? ""} onChange={(e) => {
            const materi = opsi.materi.find((calon) => calon.id === e.target.value);
            onChange({ materiId: e.target.value, kategoriId: materi?.kategori_materi_id ?? item.kategoriId ?? null });
          }} className={input}>
            <option value="">Pilih materi</option>
            {materiOpsi.map((materi) => <option key={materi.id} value={materi.id}>{materi.nama_materi}</option>)}
          </select>
        </div>
      </div>
      {materiTerpilih && <p className="mt-2 text-xs font-medium text-violet-700">Materi terpilih: {materiTerpilih.nama_materi}</p>}
      {materiOpsi.length === 0 && <p className="mt-2 text-xs text-slate-500">Materi tidak ditemukan. Ubah kata pencarian atau kategori.</p>}
    </div>
  );
}

export default function FormKelas({ nilai, onChange, onSubmit, saving, bentrok, error, kembali, opsi }: {
  nilai: NilaiKelas;
  onChange: (n: NilaiKelas) => void;
  onSubmit: (e: React.FormEvent) => void;
  saving?: boolean;
  bentrok: string[];
  error?: string;
  kembali: string;
  opsi: OpsiKelas;
}) {
  const [tanggalBaru, setTanggalBaru] = useState("");
  const perbaruiTanggal = (tanggal: string[]) => {
    const tanggalTerpilih = [...new Set(tanggal)].sort();
    const jadwal = tanggalTerpilih.map((item) => nilai.jadwal.find((j) => j.tanggal === item) ?? {
      tanggal: item,
      modeSesi: "manual" as const,
      sesiId: null,
      jamMulai: "",
      jamSelesai: "",
      kategoriId: null,
      materiId: "",
    });
    onChange({ ...nilai, tanggal: tanggalTerpilih, jadwal, hari: [...new Set(tanggalTerpilih.map(hariDariTanggal))] });
  };
  const tambahTanggal = () => {
    if (!tanggalBaru) return;
    perbaruiTanggal([...nilai.tanggal, tanggalBaru]);
    setTanggalBaru("");
  };
  const perbaruiJadwal = (tanggal: string, perubahan: Partial<JadwalTanggal>) => {
    onChange({ ...nilai, jadwal: nilai.jadwal.map((item) => item.tanggal === tanggal ? { ...item, ...perubahan } : item) });
  };
  const jumlahMateri = new Set(nilai.jadwal.map((item) => item.materiId).filter(Boolean)).size;
  const label = "mb-2 flex items-center gap-2 text-sm font-semibold text-slate-800";
  const input = "w-full rounded-xl border border-orange-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-orange-400 focus:ring-4 focus-orange-200/60";

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6 rounded-2xl border border-orange-200 bg-white p-6 shadow-xl shadow-orange-300/40">
      <div>
        <label htmlFor="nama-kelas" className={label}><BookOpen size={18} className="text-orange-500" /> Nama kelas</label>
        <input id="nama-kelas" value={nilai.nama} onChange={(e) => onChange({ ...nilai, nama: e.target.value })} placeholder="Contoh: Kelas Pagi A" className={input} />
      </div>

      <div>
        <label htmlFor="tanggal-kelas" className={label}><CalendarDays size={18} className="text-sky-500" /> Tanggal kelas <span className="font-normal text-slate-400">(bisa lebih dari satu)</span></label>
        <div className="flex flex-col gap-3 sm:flex-row">
          <input id="tanggal-kelas" type="date" value={tanggalBaru} onChange={(e) => setTanggalBaru(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); tambahTanggal(); } }} className={input} />
          <button type="button" onClick={tambahTanggal} disabled={!tanggalBaru} className="rounded-xl border border-sky-500 px-5 py-2.5 text-sm font-medium text-sky-700 hover:bg-sky-50 disabled:opacity-50">Tambah tanggal</button>
        </div>
        {nilai.tanggal.length > 0 ? (
          <div className="mt-3 flex flex-wrap gap-2">
            {nilai.tanggal.map((tanggal) => (
              <span key={tanggal} className="inline-flex items-center gap-2 rounded-full bg-sky-50 px-3 py-1.5 text-sm text-sky-700">
                {new Date(`${tanggal}T00:00:00`).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })} · {hariDariTanggal(tanggal)}
                <button type="button" onClick={() => perbaruiTanggal(nilai.tanggal.filter((item) => item !== tanggal))} aria-label={`Hapus tanggal ${tanggal}`} className="rounded-full p-0.5 hover:bg-sky-100">×</button>
              </span>
            ))}
          </div>
        ) : <p className="mt-2 text-xs text-slate-500">Belum ada tanggal dipilih.</p>}
      </div>

      <div>
        <p className={label}><Clock size={18} className="text-orange-500" /> Jadwal dan materi per tanggal</p>
        <p className="mb-3 text-sm text-slate-500">Isi jam dan pilih materi untuk setiap tanggal. Tanggal dengan materi sama digabung menjadi satu kelas; materi berbeda otomatis menjadi kelas terpisah.</p>
        {nilai.jadwal.length > 0 && <p className="mb-3 rounded-xl bg-orange-50 px-4 py-2.5 text-sm font-medium text-orange-700">{nilai.jadwal.length} jadwal · {jumlahMateri} materi · {jumlahMateri} kelas akan disimpan</p>}
        {nilai.jadwal.length === 0 && <p className="rounded-xl border border-dashed border-orange-200 bg-orange-50/40 px-4 py-4 text-sm text-slate-500">Tambahkan tanggal terlebih dahulu untuk mengatur jadwal dan materi.</p>}
        <div className="space-y-3">
          {nilai.jadwal.map((item) => (
            <div key={item.tanggal} className="rounded-xl border border-orange-200 bg-orange-50/30 p-4">
              <p className="text-sm font-semibold text-slate-900">{new Date(`${item.tanggal}T00:00:00`).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })} · {hariDariTanggal(item.tanggal)}</p>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor={`jam-mulai-${item.tanggal}`} className="mb-2 block text-xs font-medium text-slate-700">Jam mulai</label>
                  <input id={`jam-mulai-${item.tanggal}`} type="time" value={item.jamMulai ?? ""} onChange={(e) => perbaruiJadwal(item.tanggal, { jamMulai: e.target.value })} className={input} />
                </div>
                <div>
                  <label htmlFor={`jam-selesai-${item.tanggal}`} className="mb-2 block text-xs font-medium text-slate-700">Jam selesai</label>
                  <input id={`jam-selesai-${item.tanggal}`} type="time" value={item.jamSelesai ?? ""} onChange={(e) => perbaruiJadwal(item.tanggal, { jamSelesai: e.target.value })} className={input} />
                </div>
              </div>
              <PilihanMateri item={item} opsi={opsi} onChange={(perubahan) => perbaruiJadwal(item.tanggal, perubahan)} />
            </div>
          ))}
        </div>
      </div>

      <p className="rounded-xl bg-sky-50 px-4 py-2.5 text-sm text-sky-700">Status kelas diperbarui otomatis berdasarkan tanggal dan jam: akan datang sebelum dimulai, aktif selama kelas berlangsung, dan selesai setelah jam selesai.</p>

      <div>
        <label htmlFor="lokasi-kelas" className={label}><MapPin size={18} className="text-emerald-500" /> BLC</label>
        <select id="lokasi-kelas" value={nilai.lokasiBlcId || ""} onChange={(e) => onChange({ ...nilai, lokasiBlcId: Number(e.target.value) })} className={input}>
          <option value="">Pilih BLC</option>{opsi.blc.map((b) => <option key={b.id} value={b.id}>{b.nama_blc}</option>)}
        </select>
      </div>

      <div>
        <label htmlFor="kapasitas-kelas" className={label}><Users size={18} className="text-orange-500" /> Kapasitas kelas</label>
        <input id="kapasitas-kelas" type="number" min={1} max={500} value={nilai.kapasitas} onChange={(e) => onChange({ ...nilai, kapasitas: Number(e.target.value) })} className={input} />
        <p className="mt-2 text-xs text-slate-500">Default 15 peserta per kelas. Kapasitas yang sama diterapkan pada setiap kelas yang dihasilkan.</p>
      </div>

      {bentrok.length > 0 && <p className="flex items-center gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700"><AlertTriangle size={16} /> Jadwal bentrok pada hari {bentrok.join(", ")}. Pilih jam atau hari yang masih kosong.</p>}
      {error && bentrok.length === 0 && <p className="flex items-center gap-2 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700"><AlertTriangle size={16} /> {error}</p>}

      <div className="flex justify-end gap-3 border-t border-orange-100 pt-5">
        <Link href={kembali} className="rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50">Batal</Link>
        <button type="submit" disabled={saving} className="inline-flex items-center gap-2 rounded-xl bg-green-600 px-5 py-2.5 text-sm font-medium text-white shadow-md shadow-green-600/30 hover:bg-green-700 disabled:opacity-60"><Save size={18} /> {saving ? "Menyimpan..." : "Simpan"}</button>
      </div>
    </form>
  );
}
