"use client";

import { useState } from "react";
import Link from "next/link";
import { AlertTriangle, BookOpen, CalendarDays, Check, Clock, FolderOpen, MapPin, Save, Search, Tag, Users, X } from "lucide-react";
import type { JadwalTanggal, OpsiKelas } from "../api";
import { hariDariTanggal } from "../data";

export type { OpsiKelas } from "../api";
export type NilaiKelas = {
  nama: string;
  tanggal: string[];
  jadwal: JadwalTanggal[];
  hari: string[];
  kategori: number | null;
  materi: string;
  lokasiBlcId: number;
  kapasitas: number;
};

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
  const [cariKategori, setCariKategori] = useState("");
  const [cariMateri, setCariMateri] = useState("");
  const [tanggalBaru, setTanggalBaru] = useState("");
  const perbaruiTanggal = (tanggal: string[]) => {
    const tanggalTerpilih = [...new Set(tanggal)].sort();
    const jadwal = tanggalTerpilih.map((item) => nilai.jadwal.find((j) => j.tanggal === item) ?? {
      tanggal: item,
      modeSesi: "manual" as const,
      sesiId: null,
      jamMulai: "",
      jamSelesai: "",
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
  const label = "mb-2 flex items-center gap-2 text-sm font-semibold text-slate-800";
  const input = "w-full rounded-xl border border-orange-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-orange-400 focus:ring-4 focus-orange-200/60";
  const normalisasi = (teks: string) => teks.toLocaleLowerCase("id-ID").trim();
  const kategoriTampil = opsi.kategori.filter((kategori) => normalisasi(kategori.nama).includes(normalisasi(cariKategori)));
  const materiKategori = nilai.kategori === null
    ? opsi.materi
    : opsi.materi.filter((materi) => materi.kategori_materi_id === nilai.kategori);
  const materiTampil = materiKategori.filter((materi) => normalisasi(materi.nama_materi).includes(normalisasi(cariMateri)));
  const materiTerpilih = opsi.materi.find((materi) => materi.id === nilai.materi);
  const kategoriTerpilih = opsi.kategori.find((kategori) => kategori.id === nilai.kategori);
  const pilihKategori = (kategori: number | null) => {
    if (kategori !== nilai.kategori) {
      setCariMateri("");
      onChange({ ...nilai, kategori, materi: "" });
    }
  };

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
                <button type="button" onClick={() => perbaruiTanggal(nilai.tanggal.filter((item) => item !== tanggal))} aria-label={`Hapus tanggal ${tanggal}`} className="rounded-full p-0.5 hover:bg-sky-100"><X size={14} /></button>
              </span>
            ))}
          </div>
        ) : <p className="mt-2 text-xs text-slate-500">Belum ada tanggal dipilih.</p>}
      </div>

      <div>
        <p className={label}><Clock size={18} className="text-orange-500" /> Jam per tanggal</p>
        <p className="mb-3 text-sm text-slate-500">Isi jam mulai dan selesai secara terpisah untuk setiap tanggal. Satu tanggal boleh memiliki jam yang sama dengan tanggal lain.</p>
        {nilai.jadwal.length === 0 && <p className="rounded-xl border border-dashed border-orange-200 bg-orange-50/40 px-4 py-4 text-sm text-slate-500">Tambahkan tanggal terlebih dahulu untuk mengatur jam.</p>}
        <div className="space-y-3">
          {nilai.jadwal.map((item) => (
            <div key={item.tanggal} className="rounded-xl border border-orange-200 bg-orange-50/30 p-4">
              <p className="mb-3 text-sm font-semibold text-slate-900">{new Date(`${item.tanggal}T00:00:00`).toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })} · {hariDariTanggal(item.tanggal)}</p>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor={`jam-mulai-${item.tanggal}`} className="mb-2 block text-xs font-medium text-slate-700">Jam mulai</label>
                  <input id={`jam-mulai-${item.tanggal}`} type="time" value={item.jamMulai ?? ""} onChange={(e) => perbaruiJadwal(item.tanggal, { jamMulai: e.target.value })} className={input} />
                </div>
                <div>
                  <label htmlFor={`jam-selesai-${item.tanggal}`} className="mb-2 block text-xs font-medium text-slate-700">Jam selesai</label>
                  <input id={`jam-selesai-${item.tanggal}`} type="time" value={item.jamSelesai ?? ""} onChange={(e) => perbaruiJadwal(item.tanggal, { jamSelesai: e.target.value })} className={input} />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <p className="mt-3 rounded-xl bg-sky-50 px-4 py-2.5 text-sm text-sky-700">Status kelas diperbarui otomatis berdasarkan tanggal dan jam: akan datang sebelum dimulai, aktif selama kelas berlangsung, dan selesai setelah jam selesai.</p>

      <div>
        <p className={label}><Tag size={18} className="text-orange-500" /> Kategori materi</p>
        <div className="relative mb-3">
          <Search size={17} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={cariKategori}
            onChange={(e) => setCariKategori(e.target.value)}
            placeholder="Cari kategori materi..."
            aria-label="Cari kategori materi"
            autoComplete="off"
            className={`${input} pl-11 pr-11`}
          />
          {cariKategori && (
            <button type="button" onClick={() => setCariKategori("")} aria-label="Hapus pencarian kategori"
              className="absolute right-2 top-1/2 inline-flex -translate-y-1/2 items-center justify-center rounded-lg p-2 text-slate-400 hover:bg-orange-50 hover:text-orange-600">
              <X size={16} />
            </button>
          )}
        </div>
        <div className="d-flex flex-wrap gap-2" role="group" aria-label="Pilih kategori materi">
          {!cariKategori && (
            <button type="button" onClick={() => pilihKategori(null)} aria-pressed={nilai.kategori === null}
              className={`d-inline-flex align-items-center gap-2 rounded-xl border px-4 py-2.5 text-sm transition ${nilai.kategori === null ? "border-orange-500 bg-orange-50 font-medium text-orange-700 ring-4 ring-orange-200/60" : "border-orange-100 bg-orange-50/30 text-slate-600 hover:border-orange-300"}`}>
              <FolderOpen size={16} /> Semua kategori
              <span className="rounded-full bg-white px-2 py-0.5 text-xs text-orange-700">{opsi.materi.length}</span>
            </button>
          )}
          {kategoriTampil.map((kategori) => {
            const aktif = nilai.kategori === kategori.id;
            const jumlah = opsi.materi.filter((materi) => materi.kategori_materi_id === kategori.id).length;
            return (
              <button key={kategori.id} type="button" onClick={() => pilihKategori(kategori.id)} aria-pressed={aktif}
                className={`d-inline-flex align-items-center gap-2 rounded-xl border px-4 py-2.5 text-sm transition ${aktif ? "border-orange-500 bg-orange-50 font-medium text-orange-700 ring-4 ring-orange-200/60" : "border-orange-100 bg-orange-50/30 text-slate-600 hover:border-orange-300"}`}>
                <Tag size={15} /> {kategori.nama}
                <span className="rounded-full bg-white px-2 py-0.5 text-xs text-orange-700">{jumlah}</span>
              </button>
            );
          })}
        </div>
        {cariKategori && (
          <p className="mt-2 text-xs text-slate-500">
            {kategoriTampil.length} kategori ditemukan{cariKategori ? ` untuk “${cariKategori}”` : ""}.
          </p>
        )}
        {kategoriTampil.length === 0 && (
          <p className="rounded-xl border border-dashed border-orange-200 bg-orange-50/40 px-4 py-4 text-sm text-slate-500">
            Kategori “{cariKategori}” tidak ditemukan.
          </p>
        )}
        <p className="mt-2 text-xs text-slate-500">Pilih kategori untuk menampilkan materi yang sesuai.</p>
      </div>

      <div>
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <p className={`${label} mb-0`}><BookOpen size={18} className="text-violet-500" /> Materi</p>
          {kategoriTerpilih && <span className="rounded-full bg-orange-50 px-3 py-1 text-xs font-medium text-orange-700">{kategoriTerpilih.nama}</span>}
        </div>
        <div className="relative mb-3">
          <Search size={17} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={cariMateri}
            onChange={(e) => setCariMateri(e.target.value)}
            placeholder="Cari materi..."
            aria-label="Cari materi"
            autoComplete="off"
            className={`${input} pl-11 pr-11`}
          />
          {cariMateri && (
            <button type="button" onClick={() => setCariMateri("")} aria-label="Hapus pencarian materi"
              className="absolute right-2 top-1/2 inline-flex -translate-y-1/2 items-center justify-center rounded-lg p-2 text-slate-400 hover:bg-orange-50 hover:text-orange-600">
              <X size={16} />
            </button>
          )}
        </div>
        {materiTerpilih && (
          <p className="mb-3 rounded-xl bg-violet-50 px-4 py-2.5 text-sm text-violet-700">
            Materi terpilih: <span className="font-semibold">{materiTerpilih.nama_materi}</span>
          </p>
        )}
        <div className="grid gap-3 sm:grid-cols-2">
          {materiTampil.map((m) => (
            <button key={m.id} type="button" onClick={() => onChange({ ...nilai, materi: m.id })} aria-pressed={nilai.materi === m.id}
              className={`flex items-center justify-between rounded-xl border px-4 py-3 text-sm transition hover:-translate-y-0.5 ${nilai.materi === m.id ? "border-violet-400 bg-violet-50 font-medium text-violet-700" : "border-orange-100 bg-orange-50/30 text-slate-700 hover:border-violet-300"}`}>
              {m.nama_materi} {nilai.materi === m.id && <Check size={16} />}
            </button>
          ))}
        </div>
        {cariMateri && materiTampil.length > 0 && (
          <p className="mt-2 text-xs text-slate-500">{materiTampil.length} materi ditemukan untuk “{cariMateri}”.</p>
        )}
        {materiTampil.length === 0 && (
          <p className="rounded-xl border border-dashed border-orange-200 bg-orange-50/40 px-4 py-4 text-sm text-slate-500">
            {materiKategori.length === 0
              ? "Belum ada materi aktif pada kategori ini. Tambahkan materi melalui Master Pelatihan."
              : `Materi tidak ditemukan${cariMateri ? ` untuk “${cariMateri}”` : ""}.`}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="lokasi-kelas" className={label}><MapPin size={18} className="text-emerald-500" /> BLC</label>
        <select id="lokasi-kelas" value={nilai.lokasiBlcId || ""} onChange={(e) => onChange({ ...nilai, lokasiBlcId: Number(e.target.value) })} className={input}>
          <option value="">Pilih BLC</option>{opsi.blc.map((b) => <option key={b.id} value={b.id}>{b.nama_blc}</option>)}
        </select>
      </div>

      <div>
        <label htmlFor="kapasitas-kelas" className={label}><Users size={18} className="text-orange-500" /> Kapasitas kelas</label>
        <input id="kapasitas-kelas" type="number" min={1} max={500} value={nilai.kapasitas} onChange={(e) => onChange({ ...nilai, kapasitas: Number(e.target.value) })} className={input} />
        <p className="mt-2 text-xs text-slate-500">Default 15 peserta. Jumlah peserta aktif tidak boleh melebihi kapasitas.</p>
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
