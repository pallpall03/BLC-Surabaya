"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertCircle, CheckCircle2, LoaderCircle, Pencil, Plus, RefreshCw, Search, Tags, Trash2, X,
} from "lucide-react";
import { useCrudNotification } from "@/components/CrudNotification";
import { useKonfirmasi } from "@/app/instruktur/components/konfirmasi";
import HeaderHalaman from "../../master_ujian/components/headerhalaman";
import {
  deleteKategoriMateri, getKategoriMateri, saveKategoriMateri,
  type KategoriMateri, type KategoriMateriInput,
} from "../api";

const inputCls = "w-full rounded-xl border border-orange-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition focus:border-orange-400 focus:ring-4 focus:ring-orange-200/60";
const labelCls = "mb-1.5 block text-sm font-medium text-slate-700";

const formKosong = (): KategoriMateriInput => ({ nama: "", deskripsi: null, urutan: 0, is_aktif: true });

export default function KategoriMateriPage() {
  const { showNotification } = useCrudNotification();
  const konfirmasi = useKonfirmasi();
  const [data, setData] = useState<KategoriMateri[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [cari, setCari] = useState("");
  const [panel, setPanel] = useState<{ id: number | null } | null>(null);
  const [form, setForm] = useState<KategoriMateriInput>(formKosong);
  const [menghapusId, setMenghapusId] = useState<number | null>(null);

  const muat = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await getKategoriMateri();
      setData(res.data ?? []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Kategori materi gagal dimuat.");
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
        const res = await getKategoriMateri();
        if (aktif) setData(res.data ?? []);
      } catch (e) {
        if (aktif) setError(e instanceof Error ? e.message : "Kategori materi gagal dimuat.");
      } finally {
        if (aktif) setLoading(false);
      }
    });
    return () => { aktif = false; };
  }, []);

  const tampil = useMemo(() => {
    const q = cari.trim().toLowerCase();
    return data.filter((item) => !q || item.nama.toLowerCase().includes(q));
  }, [data, cari]);

  const bukaTambah = () => {
    setForm(formKosong());
    setPanel({ id: null });
  };

  const bukaUbah = (item: KategoriMateri) => {
    setForm({ nama: item.nama, deskripsi: item.deskripsi, urutan: item.urutan, is_aktif: item.is_aktif });
    setPanel({ id: item.id });
  };

  const simpan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.nama.trim()) {
      showNotification({ type: "error", title: "Data belum lengkap", message: "Nama kategori wajib diisi." });
      return;
    }
    setSaving(true);
    try {
      await saveKategoriMateri(panel?.id ?? null, { ...form, nama: form.nama.trim() });
      showNotification({ type: "success", title: "Kategori disimpan", message: form.nama.trim() });
      setPanel(null);
      await muat();
    } catch (e) {
      showNotification({ type: "error", title: "Kategori gagal disimpan", message: e instanceof Error ? e.message : "Coba lagi." });
    } finally {
      setSaving(false);
    }
  };

  const hapus = async (item: KategoriMateri) => {
    if (!await konfirmasi({ judul: "Hapus kategori materi?", pesan: `Kategori "${item.nama}" akan dihapus. Materi di dalamnya tidak akan dihapus.`, jenis: "hapus" })) return;
    setMenghapusId(item.id);
    try {
      await deleteKategoriMateri(item.id);
      setData((prev) => prev.filter((x) => x.id !== item.id));
      showNotification({ type: "success", title: "Kategori dihapus", message: item.nama });
    } catch (e) {
      showNotification({ type: "error", title: "Kategori gagal dihapus", message: e instanceof Error ? e.message : "Coba lagi." });
    } finally {
      setMenghapusId(null);
    }
  };

  return (
    <main className="min-h-screen bg-orange-50/60 px-4 py-8 sm:px-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <HeaderHalaman
          icon={Tags}
          judul="Manajemen Kategori Materi"
          deskripsi="Kategori aktif menentukan materi yang dapat dipilih saat membuat kelas."
          kembali="/instruktur/master_pelatihan"
          aksi={<button type="button" onClick={bukaTambah} className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-orange-700 shadow-sm transition hover:bg-orange-50"><Plus size={18} /> Tambah kategori</button>}
        />

        <section className="rounded-2xl border border-orange-200 bg-white shadow-xl shadow-orange-300/30">
          <div className="flex flex-wrap items-center gap-3 border-b border-orange-100 p-4">
            <div className="relative min-w-[220px] flex-1">
              <Search size={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-orange-400" />
              <input type="search" value={cari} onChange={(e) => setCari(e.target.value)} aria-label="Cari kategori" placeholder="Cari kategori materi" className={`${inputCls} pl-10`} />
            </div>
            <button type="button" onClick={() => void muat()} disabled={loading} aria-label="Muat ulang kategori" className="rounded-xl border border-orange-200 p-2.5 text-orange-600 hover:bg-orange-50 disabled:opacity-40"><RefreshCw size={17} className={loading ? "animate-spin" : ""} /></button>
          </div>

          {loading ? (
            <div className="flex items-center justify-center gap-2 px-4 py-16 text-sm text-slate-500" role="status"><LoaderCircle size={20} className="animate-spin text-orange-500" /> Memuat kategori…</div>
          ) : error ? (
            <div className="flex flex-col items-center gap-3 px-4 py-16 text-center" role="alert"><AlertCircle size={30} className="text-red-500" /><p className="font-medium text-slate-800">Data gagal dimuat</p><p className="text-sm text-slate-500">{error}</p><button type="button" onClick={() => void muat()} className="rounded-xl bg-orange-500 px-4 py-2 text-sm font-medium text-white">Coba lagi</button></div>
          ) : tampil.length === 0 ? (
            <div className="px-4 py-16 text-center"><Tags size={34} className="mx-auto text-orange-400" /><p className="mt-3 font-medium text-slate-800">Belum ada kategori</p><p className="mt-1 text-sm text-slate-500">Tambahkan kategori untuk mengelompokkan materi pelatihan.</p></div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-sm">
                <thead className="bg-orange-50 text-orange-900"><tr><th className="px-4 py-3 font-medium">Kategori</th><th className="px-4 py-3 font-medium">Urutan</th><th className="px-4 py-3 font-medium">Materi</th><th className="px-4 py-3 font-medium">Status</th><th className="px-4 py-3 text-right font-medium">Aksi</th></tr></thead>
                <tbody className="divide-y divide-orange-100">
                  {tampil.map((item) => (
                    <tr key={item.id} className="align-top hover:bg-orange-50/60">
                      <td className="px-4 py-4"><p className="font-medium text-slate-900">{item.nama}</p><p className="mt-1 max-w-md text-xs text-slate-500">{item.deskripsi || "Tanpa deskripsi"}</p></td>
                      <td className="px-4 py-4 text-slate-600">{item.urutan}</td>
                      <td className="px-4 py-4 text-slate-600">{item.jumlah_materi}</td>
                      <td className="px-4 py-4"><span className={`rounded-full px-2.5 py-1 text-xs font-medium ${item.is_aktif ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>{item.is_aktif ? "Aktif" : "Nonaktif"}</span></td>
                      <td className="px-4 py-4"><div className="flex justify-end gap-2"><button type="button" onClick={() => bukaUbah(item)} aria-label={`Ubah ${item.nama}`} className="rounded-lg p-2 text-slate-400 hover:bg-sky-50 hover:text-sky-600"><Pencil size={16} /></button><button type="button" onClick={() => void hapus(item)} disabled={menghapusId === item.id} aria-label={`Hapus ${item.nama}`} className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-40">{menghapusId === item.id ? <LoaderCircle size={16} className="animate-spin" /> : <Trash2 size={16} />}</button></div></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>

      {panel && (
        <div className="fixed inset-0 z-[1090] flex items-center justify-center bg-slate-900/45 p-4" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget && !saving) setPanel(null); }}>
          <form onSubmit={simpan} role="dialog" aria-modal="true" aria-labelledby="form-kategori-judul" className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-5 flex items-start justify-between gap-4"><div><h2 id="form-kategori-judul" className="text-lg font-semibold text-slate-900">{panel.id ? "Ubah kategori" : "Tambah kategori"}</h2><p className="mt-1 text-sm text-slate-500">Atur kategori materi pelatihan.</p></div><button type="button" onClick={() => setPanel(null)} aria-label="Tutup formulir" className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"><X size={18} /></button></div>
            <div className="space-y-4">
              <div><label htmlFor="kategori-nama" className={labelCls}>Nama kategori</label><input id="kategori-nama" autoFocus value={form.nama} onChange={(e) => setForm({ ...form, nama: e.target.value })} className={inputCls} placeholder="Contoh: Aplikasi Perkantoran" /></div>
              <div><label htmlFor="kategori-deskripsi" className={labelCls}>Deskripsi</label><textarea id="kategori-deskripsi" rows={3} value={form.deskripsi ?? ""} onChange={(e) => setForm({ ...form, deskripsi: e.target.value || null })} className={inputCls} /></div>
              <div className="grid gap-4 sm:grid-cols-2"><div><label htmlFor="kategori-urutan" className={labelCls}>Urutan</label><input id="kategori-urutan" type="number" min={0} value={form.urutan} onChange={(e) => setForm({ ...form, urutan: Number(e.target.value) })} className={inputCls} /></div><label className="flex items-end gap-2 pb-3 text-sm text-slate-700"><input type="checkbox" checked={form.is_aktif} onChange={(e) => setForm({ ...form, is_aktif: e.target.checked })} className="h-4 w-4 accent-orange-500" /> Kategori aktif</label></div>
            </div>
            <div className="mt-6 flex justify-end gap-3 border-t border-orange-100 pt-5"><button type="button" onClick={() => setPanel(null)} className="rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50">Batal</button><button type="submit" disabled={saving} className="inline-flex items-center gap-2 rounded-xl bg-green-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-green-700 disabled:opacity-60">{saving ? <LoaderCircle size={17} className="animate-spin" /> : <CheckCircle2 size={17} />}{saving ? "Menyimpan…" : "Simpan"}</button></div>
          </form>
        </div>
      )}
    </main>
  );
}
