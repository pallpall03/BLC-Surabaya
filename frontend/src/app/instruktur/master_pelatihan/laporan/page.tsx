"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle, Award, BarChart3, BookOpen, CheckCircle2, FileQuestion, LoaderCircle,
  RefreshCw, Users, X, XCircle,
} from "lucide-react";
import { useCrudNotification } from "@/components/CrudNotification";
import HeaderHalaman from "../../master_ujian/components/headerhalaman";
import {
  getLaporanPelatihan, getLaporanUjian,
  type LaporanPelatihan, type LaporanUjian, type LaporanUjianDetail,
} from "../api";

const nilai = (value: number | null) => value === null ? "—" : value.toFixed(1).replace(".", ",");

export default function LaporanPelatihanPage() {
  const { showNotification } = useCrudNotification();
  const [data, setData] = useState<LaporanPelatihan | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [detail, setDetail] = useState<LaporanUjianDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState("");

  const muat = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await getLaporanPelatihan();
      setData(res.data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Laporan pelatihan gagal dimuat.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let aktif = true;
    void Promise.resolve().then(async () => {
      if (!aktif) return;
      setLoading(true);
      try {
        const res = await getLaporanPelatihan();
        if (aktif) setData(res.data);
      } catch (e) {
        if (aktif) setError(e instanceof Error ? e.message : "Laporan pelatihan gagal dimuat.");
      } finally {
        if (aktif) setLoading(false);
      }
    });
    return () => { aktif = false; };
  }, []);

  const bukaDetail = async (ujian: LaporanUjian) => {
    setDetailLoading(true);
    setDetailError("");
    setDetail({ ujian: { id: ujian.id, judul: ujian.judul, tipe: ujian.tipe, materi_id: ujian.materi_id, materi: ujian.materi }, hasil: [] });
    try {
      const res = await getLaporanUjian(ujian.id);
      setDetail(res.data);
    } catch (e) {
      const pesan = e instanceof Error ? e.message : "Detail ujian gagal dimuat.";
      setDetailError(pesan);
      showNotification({ type: "error", title: "Detail gagal dimuat", message: pesan });
    } finally {
      setDetailLoading(false);
    }
  };

  const ringkasan = data?.ringkasan;
  const kartu = [
    { label: "Materi", value: ringkasan?.jumlah_materi ?? 0, icon: BookOpen, color: "bg-orange-100 text-orange-700" },
    { label: "Kelas", value: ringkasan?.jumlah_kelas ?? 0, icon: Users, color: "bg-sky-100 text-sky-700" },
    { label: "Peserta", value: ringkasan?.jumlah_peserta ?? 0, icon: Users, color: "bg-violet-100 text-violet-700" },
    { label: "Hasil ujian", value: ringkasan?.jumlah_hasil ?? 0, icon: FileQuestion, color: "bg-emerald-100 text-emerald-700" },
    { label: "Rata-rata nilai", value: nilai(ringkasan?.rata_rata ?? null), icon: Award, color: "bg-amber-100 text-amber-700" },
  ];

  return (
    <main className="min-h-screen bg-orange-50/60 px-4 py-8 sm:px-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <HeaderHalaman icon={BarChart3} judul="Laporan Hasil Pelatihan" deskripsi="Rekap ujian dan materi hanya untuk kelas yang diampu oleh akun instruktur ini." kembali="/instruktur/master_pelatihan" aksi={<button type="button" onClick={() => void muat()} disabled={loading} className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-orange-700 shadow-sm hover:bg-orange-50 disabled:opacity-60"><RefreshCw size={17} className={loading ? "animate-spin" : ""} /> Muat ulang</button>} />

        {loading ? (
          <div className="flex items-center justify-center gap-2 rounded-2xl border border-orange-200 bg-white py-16 text-sm text-slate-500" role="status"><LoaderCircle size={20} className="animate-spin text-orange-500" /> Memuat laporan…</div>
        ) : error ? (
          <div className="flex flex-col items-center gap-3 rounded-2xl border border-red-200 bg-red-50 py-16 text-center" role="alert"><AlertCircle size={30} className="text-red-500" /><p className="font-medium text-slate-800">Laporan gagal dimuat</p><p className="text-sm text-red-600">{error}</p><button type="button" onClick={() => void muat()} className="rounded-xl bg-orange-500 px-4 py-2 text-sm font-medium text-white">Coba lagi</button></div>
        ) : data && (
          <>
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">{kartu.map((item) => { const Icon = item.icon; return <div key={item.label} className="rounded-2xl border border-orange-200 bg-white p-5 shadow-lg shadow-orange-300/20"><span className={`flex h-10 w-10 items-center justify-center rounded-xl ${item.color}`}><Icon size={20} /></span><p className="mt-4 text-2xl font-semibold text-slate-900">{item.value}</p><p className="mt-1 text-xs text-slate-500">{item.label}</p></div>; })}</div>

            <section className="overflow-hidden rounded-2xl border border-orange-200 bg-white shadow-xl shadow-orange-300/30"><div className="border-b border-orange-100 p-5"><h2 className="text-lg font-semibold text-slate-900">Rekap per materi</h2><p className="mt-1 text-sm text-slate-500">Kapasitas kelas dan hasil ujian untuk setiap materi.</p></div>{data.materi.length === 0 ? <p className="px-5 py-12 text-center text-sm text-slate-500">Belum ada data materi pada kelas Anda.</p> : <div className="overflow-x-auto"><table className="w-full min-w-[840px] text-left text-sm"><thead className="bg-orange-50 text-orange-900"><tr><th className="px-4 py-3 font-medium">Materi</th><th className="px-4 py-3 font-medium">Kelas</th><th className="px-4 py-3 font-medium">Peserta</th><th className="px-4 py-3 font-medium">Kapasitas</th><th className="px-4 py-3 font-medium">Sisa kursi</th><th className="px-4 py-3 font-medium">Ujian</th><th className="px-4 py-3 font-medium">Rata-rata</th></tr></thead><tbody className="divide-y divide-orange-100">{data.materi.map((item) => <tr key={item.materi_id} className="hover:bg-orange-50/60"><td className="px-4 py-4 font-medium text-slate-900">{item.nama_materi}</td><td className="px-4 py-4 text-slate-600">{item.jumlah_kelas}</td><td className="px-4 py-4 text-slate-600">{item.jumlah_peserta}</td><td className="px-4 py-4 text-slate-600">{item.kapasitas}</td><td className="px-4 py-4"><span className={`rounded-full px-2.5 py-1 text-xs font-medium ${item.sisa_kapasitas > 0 ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"}`}>{item.sisa_kapasitas}</span></td><td className="px-4 py-4 text-slate-600">{item.jumlah_ujian}</td><td className="px-4 py-4 font-semibold text-slate-800">{nilai(item.rata_rata)}</td></tr>)}</tbody></table></div>}</section>

            <section className="overflow-hidden rounded-2xl border border-orange-200 bg-white shadow-xl shadow-orange-300/30"><div className="border-b border-orange-100 p-5"><h2 className="text-lg font-semibold text-slate-900">Rekap hasil ujian</h2><p className="mt-1 text-sm text-slate-500">Klik sebuah ujian untuk melihat nilai peserta.</p></div>{data.ujian.length === 0 ? <p className="px-5 py-12 text-center text-sm text-slate-500">Belum ada ujian yang dijadwalkan pada kelas Anda.</p> : <div className="overflow-x-auto"><table className="w-full min-w-[900px] text-left text-sm"><thead className="bg-orange-50 text-orange-900"><tr><th className="px-4 py-3 font-medium">Ujian</th><th className="px-4 py-3 font-medium">Materi</th><th className="px-4 py-3 font-medium">Kelas</th><th className="px-4 py-3 font-medium">Peserta</th><th className="px-4 py-3 font-medium">Hasil</th><th className="px-4 py-3 font-medium">Rata-rata</th><th className="px-4 py-3 font-medium">Lulus</th><th className="px-4 py-3 font-medium">Belum lulus</th><th className="px-4 py-3 text-right font-medium">Aksi</th></tr></thead><tbody className="divide-y divide-orange-100">{data.ujian.map((item) => <tr key={item.id} className="hover:bg-orange-50/60"><td className="px-4 py-4"><p className="font-medium text-slate-900">{item.judul}</p><span className={`mt-1 inline-block rounded-full px-2 py-0.5 text-[11px] font-medium ${item.tipe === "pretest" ? "bg-sky-50 text-sky-700" : "bg-violet-50 text-violet-700"}`}>{item.tipe === "pretest" ? "Pretest" : "Posttest"}</span></td><td className="px-4 py-4 text-slate-600">{item.materi ?? "-"}</td><td className="px-4 py-4 text-slate-600">{item.jumlah_kelas}</td><td className="px-4 py-4 text-slate-600">{item.jumlah_peserta}</td><td className="px-4 py-4 text-slate-600">{item.jumlah_hasil}</td><td className="px-4 py-4 font-semibold text-slate-800">{nilai(item.rata_rata)}</td><td className="px-4 py-4 text-emerald-700">{item.jumlah_lulus}</td><td className="px-4 py-4 text-red-600">{item.jumlah_tidak_lulus}</td><td className="px-4 py-4 text-right"><button type="button" onClick={() => void bukaDetail(item)} className="rounded-lg bg-orange-50 px-3 py-2 text-xs font-medium text-orange-700 hover:bg-orange-100">Lihat peserta</button></td></tr>)}</tbody></table></div>}</section>
          </>
        )}
      </div>

      {detail && (
        <div className="fixed inset-0 z-[1090] flex items-center justify-center bg-slate-900/45 p-4" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget && !detailLoading) setDetail(null); }}>
          <section role="dialog" aria-modal="true" aria-labelledby="detail-ujian-judul" className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
            <div className="flex items-start justify-between gap-4 border-b border-orange-100 p-5"><div><h2 id="detail-ujian-judul" className="text-lg font-semibold text-slate-900">{detail.ujian.judul}</h2><p className="mt-1 text-sm text-slate-500">{detail.ujian.materi ?? "Materi belum dipilih"} · {detail.ujian.tipe === "pretest" ? "Pretest" : "Posttest"}</p></div><button type="button" onClick={() => setDetail(null)} aria-label="Tutup detail" className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"><X size={18} /></button></div>
            {detailLoading ? <div className="flex items-center justify-center gap-2 py-16 text-sm text-slate-500" role="status"><LoaderCircle size={20} className="animate-spin text-orange-500" /> Memuat nilai peserta…</div> : detailError ? <p role="alert" className="m-5 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{detailError}</p> : detail.hasil.length === 0 ? <p className="py-16 text-center text-sm text-slate-500">Belum ada peserta yang mengumpulkan ujian ini.</p> : <div className="overflow-x-auto"><table className="w-full min-w-[680px] text-left text-sm"><thead className="bg-orange-50 text-orange-900"><tr><th className="px-4 py-3 font-medium">Peserta</th><th className="px-4 py-3 font-medium">Kelas</th><th className="px-4 py-3 font-medium">Nilai</th><th className="px-4 py-3 font-medium">Status</th><th className="px-4 py-3 font-medium">Waktu selesai</th></tr></thead><tbody className="divide-y divide-orange-100">{detail.hasil.map((item) => <tr key={item.id}><td className="px-4 py-4"><p className="font-medium text-slate-900">{item.nama_peserta}</p><p className="mt-0.5 text-xs text-slate-400">ID {item.peserta_id}</p></td><td className="px-4 py-4 text-slate-600">{item.nama_kelas ?? "-"}</td><td className="px-4 py-4 font-semibold text-slate-900">{item.nilai}</td><td className="px-4 py-4"><span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${item.lulus ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"}`}>{item.lulus ? <CheckCircle2 size={13} /> : <XCircle size={13} />}{item.lulus ? "Lulus" : "Belum lulus"}</span></td><td className="px-4 py-4 text-slate-600">{new Date(item.waktu_selesai * 1000).toLocaleString("id-ID")}</td></tr>)}</tbody></table></div>}
          </section>
        </div>
      )}
    </main>
  );
}
