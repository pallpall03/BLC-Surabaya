"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertCircle, BookOpen, CheckCircle2, FileText, FolderOpen, Layers3, LoaderCircle,
  Pencil, Plus, RefreshCw, Search, Trash2, X,
} from "lucide-react";
import { useCrudNotification } from "@/components/CrudNotification";
import { useKonfirmasi } from "@/app/instruktur/components/konfirmasi";
import HeaderHalaman from "../../master_ujian/components/headerhalaman";
import {
  deleteMasterMateri, deleteMateriModul, getKategoriMateri, getMasterMateri,
  getRepositoryMateri, saveMasterMateri, saveMateriModul,
  type KategoriMateri, type MasterMateri, type MasterMateriInput, type MateriModul, type MateriModulInput, type RepositoryMateri,
} from "../api";

const inputCls = "w-full rounded-xl border border-orange-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition focus:border-orange-400 focus:ring-4 focus:ring-orange-200/60 disabled:bg-slate-100";
const labelCls = "mb-1.5 block text-sm font-medium text-slate-700";

const materiKosong = (): MasterMateriInput => ({
  id: "", nama_materi: "", kategori_materi_id: null, deskripsi: null, id_index: null, is_aktif: true,
});

const modulKosong = (urutan: number): MateriModulInput => ({ nama: "", deskripsi: null, urutan, is_aktif: true });

export default function MateriPage() {
  const { showNotification } = useCrudNotification();
  const konfirmasi = useKonfirmasi();
  const [materi, setMateri] = useState<MasterMateri[]>([]);
  const [kategori, setKategori] = useState<KategoriMateri[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [cari, setCari] = useState("");
  const [filterKategori, setFilterKategori] = useState("");
  const [panelMateri, setPanelMateri] = useState<{ item: MasterMateri | null } | null>(null);
  const [formMateri, setFormMateri] = useState<MasterMateriInput>(materiKosong);
  const [panelModul, setPanelModul] = useState<{ materi: MasterMateri; item: MateriModul | null } | null>(null);
  const [formModul, setFormModul] = useState<MateriModulInput>(modulKosong(1));
  const [fileRepo, setFileRepo] = useState<RepositoryMateri[]>([]);
  const [fileRepoLoading, setFileRepoLoading] = useState(false);
  const [fileTerpilih, setFileTerpilih] = useState<number[]>([]);
  const [menghapus, setMenghapus] = useState<string | null>(null);

  const muat = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [materiRes, kategoriRes] = await Promise.all([getMasterMateri(), getKategoriMateri()]);
      setMateri(materiRes.data ?? []);
      setKategori(kategoriRes.data ?? []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Materi gagal dimuat.");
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
        const [materiRes, kategoriRes] = await Promise.all([getMasterMateri(), getKategoriMateri()]);
        if (aktif) {
          setMateri(materiRes.data ?? []);
          setKategori(kategoriRes.data ?? []);
        }
      } catch (e) {
        if (aktif) setError(e instanceof Error ? e.message : "Materi gagal dimuat.");
      } finally {
        if (aktif) setLoading(false);
      }
    });
    return () => { aktif = false; };
  }, []);

  const tampil = useMemo(() => {
    const q = cari.trim().toLowerCase();
    return materi.filter((item) =>
      (!q || item.nama_materi.toLowerCase().includes(q) || item.id.toLowerCase().includes(q)) &&
      (!filterKategori || String(item.kategori_materi_id ?? "") === filterKategori)
    );
  }, [materi, cari, filterKategori]);

  const bukaTambahMateri = () => {
    setFormMateri(materiKosong());
    setPanelMateri({ item: null });
  };

  const bukaUbahMateri = (item: MasterMateri) => {
    setFormMateri({
      id: item.id,
      nama_materi: item.nama_materi,
      kategori_materi_id: item.kategori_materi_id,
      deskripsi: item.deskripsi,
      id_index: item.id_index,
      is_aktif: item.is_aktif,
    });
    setPanelMateri({ item });
  };

  const simpanMateri = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!panelMateri) return;
    if (!formMateri.id.trim() || !formMateri.nama_materi.trim()) {
      showNotification({ type: "error", title: "Data belum lengkap", message: "Kode dan nama materi wajib diisi." });
      return;
    }
    setSaving(true);
    try {
      await saveMasterMateri(panelMateri.item?.id ?? null, {
        ...formMateri,
        id: formMateri.id.trim(),
        nama_materi: formMateri.nama_materi.trim(),
      });
      showNotification({ type: "success", title: "Materi disimpan", message: formMateri.nama_materi.trim() });
      setPanelMateri(null);
      await muat();
    } catch (e) {
      showNotification({ type: "error", title: "Materi gagal disimpan", message: e instanceof Error ? e.message : "Coba lagi." });
    } finally {
      setSaving(false);
    }
  };

  const hapusMateri = async (item: MasterMateri) => {
    if (!await konfirmasi({ judul: "Hapus materi?", pesan: `Materi "${item.nama_materi}" beserta seluruh modulnya akan dihapus.`, jenis: "hapus" })) return;
    setMenghapus(item.id);
    try {
      await deleteMasterMateri(item.id);
      setMateri((prev) => prev
        .filter((x) => x.id !== item.id)
        .sort((a, b) => (a.id_index ?? Number.MAX_SAFE_INTEGER) - (b.id_index ?? Number.MAX_SAFE_INTEGER) || a.id.localeCompare(b.id))
        .map((materiItem, index) => ({ ...materiItem, id_index: index + 1 })));
      showNotification({ type: "success", title: "Materi dihapus", message: item.nama_materi });
    } catch (e) {
      showNotification({ type: "error", title: "Materi gagal dihapus", message: e instanceof Error ? e.message : "Coba lagi." });
    } finally {
      setMenghapus(null);
    }
  };

  const muatFileRepo = async (materiId: string, modulId: number | null) => {
    setFileRepoLoading(true);
    setFileRepo([]);
    setFileTerpilih([]);
    try {
      const res = await getRepositoryMateri();
      const files = (res.data ?? []).filter((f) => f.materi_id === materiId);
      setFileRepo(files);
      if (modulId !== null) {
        setFileTerpilih(files.filter((f) => f.materi_modul_id === modulId).map((f) => f.id));
      }
    } catch {
      showNotification({ type: "error", title: "File repository gagal dimuat", message: "Pilihan file tidak tersedia, coba buka ulang formulir." });
    } finally {
      setFileRepoLoading(false);
    }
  };

  const bukaTambahModul = (item: MasterMateri) => {
    setFormModul(modulKosong(Math.max(0, ...item.modul.map((m) => m.urutan)) + 1));
    setPanelModul({ materi: item, item: null });
    void muatFileRepo(item.id, null);
  };

  const bukaUbahModul = (materiItem: MasterMateri, item: MateriModul) => {
    setFormModul({ nama: item.nama, deskripsi: item.deskripsi, urutan: item.urutan, is_aktif: item.is_aktif });
    setPanelModul({ materi: materiItem, item });
    void muatFileRepo(materiItem.id, item.id);
  };

  const simpanModul = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!panelModul) return;
    if (!formModul.nama.trim()) {
      showNotification({ type: "error", title: "Data belum lengkap", message: "Nama modul wajib diisi." });
      return;
    }
    setSaving(true);
    try {
      await saveMateriModul(panelModul.materi.id, panelModul.item?.id ?? null, {
        ...formModul,
        nama: formModul.nama.trim(),
        repository_ids: fileTerpilih,
      });
      showNotification({ type: "success", title: "Modul disimpan", message: formModul.nama.trim() });
      setPanelModul(null);
      await muat();
    } catch (e) {
      showNotification({ type: "error", title: "Modul gagal disimpan", message: e instanceof Error ? e.message : "Coba lagi." });
    } finally {
      setSaving(false);
    }
  };

  const hapusModul = async (materiItem: MasterMateri, item: MateriModul) => {
    if (!await konfirmasi({ judul: "Hapus modul?", pesan: `Modul "${item.nama}" akan dihapus dari materi ${materiItem.nama_materi}.`, jenis: "hapus" })) return;
    try {
      await deleteMateriModul(item.id);
      showNotification({ type: "success", title: "Modul dihapus", message: item.nama });
      await muat();
    } catch (e) {
      showNotification({ type: "error", title: "Modul gagal dihapus", message: e instanceof Error ? e.message : "Coba lagi." });
    }
  };

  return (
    <main className="min-h-screen bg-orange-50/60 px-4 py-8 sm:px-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <HeaderHalaman
          icon={BookOpen}
          judul="Manajemen Materi & Modul"
          deskripsi="Materi aktif akan tersedia pada Daftar Kelas dan pembuatan pretest/posttest."
          kembali="/instruktur/master_pelatihan"
          aksi={<button type="button" onClick={bukaTambahMateri} className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-orange-700 shadow-sm hover:bg-orange-50"><Plus size={18} /> Tambah materi</button>}
        />

        <section className="rounded-2xl border border-orange-200 bg-white p-4 shadow-xl shadow-orange-300/30">
          <div className="flex flex-wrap gap-3">
            <div className="relative min-w-[220px] flex-1"><Search size={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-orange-400" /><input type="search" value={cari} onChange={(e) => setCari(e.target.value)} aria-label="Cari materi" placeholder="Cari kode atau nama materi" className={`${inputCls} pl-10`} /></div>
            <select value={filterKategori} onChange={(e) => setFilterKategori(e.target.value)} aria-label="Filter kategori" className={`${inputCls} sm:w-56`}><option value="">Semua kategori</option>{kategori.map((item) => <option key={item.id} value={item.id}>{item.nama}</option>)}</select>
            <button type="button" onClick={() => void muat()} disabled={loading} aria-label="Muat ulang materi" className="rounded-xl border border-orange-200 p-2.5 text-orange-600 hover:bg-orange-50 disabled:opacity-40"><RefreshCw size={17} className={loading ? "animate-spin" : ""} /></button>
          </div>
        </section>

        {loading ? (
          <div className="flex items-center justify-center gap-2 rounded-2xl border border-orange-200 bg-white py-16 text-sm text-slate-500" role="status"><LoaderCircle size={20} className="animate-spin text-orange-500" /> Memuat materi…</div>
        ) : error ? (
          <div className="flex flex-col items-center gap-3 rounded-2xl border border-red-200 bg-red-50 py-16 text-center" role="alert"><AlertCircle size={30} className="text-red-500" /><p className="font-medium text-slate-800">Materi gagal dimuat</p><p className="text-sm text-red-600">{error}</p><button type="button" onClick={() => void muat()} className="rounded-xl bg-orange-500 px-4 py-2 text-sm font-medium text-white">Coba lagi</button></div>
        ) : tampil.length === 0 ? (
          <div className="rounded-2xl border border-orange-200 bg-white py-16 text-center"><FolderOpen size={36} className="mx-auto text-orange-400" /><p className="mt-3 font-medium text-slate-800">Belum ada materi</p><p className="mt-1 text-sm text-slate-500">Tambahkan materi dan modul untuk kelas pelatihan.</p></div>
        ) : (
          <div className="space-y-5">
            {tampil.map((item) => (
              <article key={item.id} className="overflow-hidden rounded-2xl border border-orange-200 bg-white shadow-xl shadow-orange-300/30">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-orange-100 p-5">
                  <div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><span className="rounded-lg bg-orange-100 px-2 py-1 font-mono text-xs font-semibold text-orange-700">{item.id}</span><span className={`rounded-full px-2.5 py-1 text-xs font-medium ${item.is_aktif ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"}`}>{item.is_aktif ? "Aktif" : "Nonaktif"}</span>{item.kategori && <span className="rounded-full bg-violet-50 px-2.5 py-1 text-xs font-medium text-violet-700">{item.kategori.nama}</span>}</div><h2 className="mt-3 text-lg font-semibold text-slate-900">{item.nama_materi}</h2><p className="mt-1 max-w-2xl text-sm text-slate-500">{item.deskripsi || "Belum ada deskripsi materi."}</p></div>
                  <div className="flex flex-wrap gap-2"><button type="button" onClick={() => bukaTambahModul(item)} className="inline-flex items-center gap-1.5 rounded-xl border border-orange-200 px-3 py-2 text-sm font-medium text-orange-700 hover:bg-orange-50"><Plus size={15} /> Modul</button><button type="button" onClick={() => bukaUbahMateri(item)} aria-label={`Ubah ${item.nama_materi}`} className="rounded-lg p-2 text-slate-400 hover:bg-sky-50 hover:text-sky-600"><Pencil size={17} /></button><button type="button" onClick={() => void hapusMateri(item)} disabled={menghapus === item.id} aria-label={`Hapus ${item.nama_materi}`} className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-40">{menghapus === item.id ? <LoaderCircle size={17} className="animate-spin" /> : <Trash2 size={17} />}</button></div>
                </div>
                <div className="grid gap-4 p-5 sm:grid-cols-3"><div className="rounded-xl bg-orange-50 p-4"><p className="flex items-center gap-2 text-xs text-slate-500"><Layers3 size={15} /> Jumlah modul</p><p className="mt-2 text-2xl font-semibold text-slate-900">{item.jumlah_modul}</p></div><div className="rounded-xl bg-sky-50 p-4"><p className="flex items-center gap-2 text-xs text-slate-500"><FileText size={15} /> File repository</p><p className="mt-2 text-2xl font-semibold text-slate-900">{item.jumlah_file}</p></div><div className="rounded-xl bg-emerald-50 p-4"><p className="flex items-center gap-2 text-xs text-slate-500"><CheckCircle2 size={15} /> Urutan materi</p><p className="mt-2 text-2xl font-semibold text-slate-900">{item.id_index ?? "-"}</p></div></div>
                <div className="border-t border-orange-100 px-5 py-4"><h3 className="mb-3 text-sm font-semibold text-slate-800">Daftar modul</h3>{item.modul.length === 0 ? <p className="rounded-xl bg-slate-50 px-4 py-5 text-center text-sm text-slate-500">Belum ada modul pada materi ini.</p> : <div className="space-y-2">{item.modul.map((modul) => <div key={modul.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-orange-100 px-4 py-3"><div><p className="text-sm font-medium text-slate-800">{modul.urutan}. {modul.nama}</p><p className="mt-0.5 text-xs text-slate-500">{modul.deskripsi || "Tanpa deskripsi"}{!modul.is_aktif && " · Nonaktif"}</p></div><div className="flex gap-1"><button type="button" onClick={() => bukaUbahModul(item, modul)} aria-label={`Ubah modul ${modul.nama}`} className="rounded-lg p-2 text-slate-400 hover:bg-sky-50 hover:text-sky-600"><Pencil size={15} /></button><button type="button" onClick={() => void hapusModul(item, modul)} aria-label={`Hapus modul ${modul.nama}`} className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"><Trash2 size={15} /></button></div></div>)}</div>}</div>
              </article>
            ))}
          </div>
        )}
      </div>

      {panelMateri && (
        <div className="fixed inset-0 z-[1090] flex items-center justify-center bg-slate-900/45 p-4" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget && !saving) setPanelMateri(null); }}>
          <form onSubmit={simpanMateri} role="dialog" aria-modal="true" aria-labelledby="form-materi-judul" className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-5 flex items-start justify-between gap-4"><div><h2 id="form-materi-judul" className="text-lg font-semibold text-slate-900">{panelMateri.item ? "Ubah materi" : "Tambah materi"}</h2><p className="mt-1 text-sm text-slate-500">Materi aktif tampil sebagai pilihan pada Daftar Kelas.</p></div><button type="button" onClick={() => setPanelMateri(null)} aria-label="Tutup formulir" className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"><X size={18} /></button></div>
            <div className="grid gap-4 sm:grid-cols-2"><div><label htmlFor="materi-id" className={labelCls}>Kode materi</label><input id="materi-id" autoFocus value={formMateri.id} onChange={(e) => setFormMateri({ ...formMateri, id: e.target.value })} disabled={!!panelMateri.item} className={inputCls} placeholder="Contoh: APL-01" /><p className="mt-1 text-xs text-slate-400">Maksimal 50 karakter, tanpa spasi.</p></div><div><label htmlFor="materi-urutan" className={labelCls}>Urutan</label><input id="materi-urutan" type="number" min={0} value={formMateri.id_index ?? ""} onChange={(e) => setFormMateri({ ...formMateri, id_index: e.target.value === "" ? null : Number(e.target.value) })} className={inputCls} /></div><div className="sm:col-span-2"><label htmlFor="materi-nama" className={labelCls}>Nama materi</label><input id="materi-nama" value={formMateri.nama_materi} onChange={(e) => setFormMateri({ ...formMateri, nama_materi: e.target.value })} className={inputCls} placeholder="Contoh: Aplikasi Perkantoran" /></div><div><label htmlFor="materi-kategori" className={labelCls}>Kategori</label><select id="materi-kategori" value={formMateri.kategori_materi_id ?? ""} onChange={(e) => setFormMateri({ ...formMateri, kategori_materi_id: e.target.value ? Number(e.target.value) : null })} className={inputCls}><option value="">Tanpa kategori</option>{kategori.map((item) => <option key={item.id} value={item.id} disabled={!item.is_aktif}>{item.nama}{!item.is_aktif ? " (nonaktif, tidak tampil di Daftar Kelas)" : ""}</option>)}</select></div><label className="flex items-end gap-2 pb-3 text-sm text-slate-700"><input type="checkbox" checked={formMateri.is_aktif} onChange={(e) => setFormMateri({ ...formMateri, is_aktif: e.target.checked })} className="h-4 w-4 accent-orange-500" /> Materi aktif</label><div className="sm:col-span-2"><label htmlFor="materi-deskripsi" className={labelCls}>Deskripsi</label><textarea id="materi-deskripsi" rows={4} value={formMateri.deskripsi ?? ""} onChange={(e) => setFormMateri({ ...formMateri, deskripsi: e.target.value || null })} className={inputCls} /></div></div>
            <div className="mt-6 flex justify-end gap-3 border-t border-orange-100 pt-5"><button type="button" onClick={() => setPanelMateri(null)} className="rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50">Batal</button><button type="submit" disabled={saving} className="inline-flex items-center gap-2 rounded-xl bg-green-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-green-700 disabled:opacity-60">{saving ? <LoaderCircle size={17} className="animate-spin" /> : <CheckCircle2 size={17} />}{saving ? "Menyimpan…" : "Simpan"}</button></div>
          </form>
        </div>
      )}

      {panelModul && (
        <div className="fixed inset-0 z-[1090] flex items-center justify-center bg-slate-900/45 p-4" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget && !saving) setPanelModul(null); }}>
          <form onSubmit={simpanModul} role="dialog" aria-modal="true" aria-labelledby="form-modul-judul" className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-5 flex items-start justify-between gap-4"><div><h2 id="form-modul-judul" className="text-lg font-semibold text-slate-900">{panelModul.item ? "Ubah modul" : "Tambah modul"}</h2><p className="mt-1 text-sm text-slate-500">{panelModul.materi.nama_materi}</p></div><button type="button" onClick={() => setPanelModul(null)} aria-label="Tutup formulir" className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"><X size={18} /></button></div>
            <div className="space-y-4"><div><label htmlFor="modul-nama" className={labelCls}>Nama modul</label><input id="modul-nama" autoFocus value={formModul.nama} onChange={(e) => setFormModul({ ...formModul, nama: e.target.value })} className={inputCls} placeholder="Contoh: Pengenalan aplikasi" /></div><div><label htmlFor="modul-deskripsi" className={labelCls}>Deskripsi</label><textarea id="modul-deskripsi" rows={4} value={formModul.deskripsi ?? ""} onChange={(e) => setFormModul({ ...formModul, deskripsi: e.target.value || null })} className={inputCls} /></div><div className="grid gap-4 sm:grid-cols-2"><div><label htmlFor="modul-urutan" className={labelCls}>Urutan</label><input id="modul-urutan" type="number" min={0} value={formModul.urutan} onChange={(e) => setFormModul({ ...formModul, urutan: Number(e.target.value) })} className={inputCls} /></div><label className="flex items-end gap-2 pb-3 text-sm text-slate-700"><input type="checkbox" checked={formModul.is_aktif} onChange={(e) => setFormModul({ ...formModul, is_aktif: e.target.checked })} className="h-4 w-4 accent-orange-500" /> Modul aktif</label></div>
              <div>
                <span className={labelCls}>File repository (opsional)</span>
                <p className="mb-2 text-xs text-slate-400">Pilih file yang sudah diunggah di Repository Materi untuk ditautkan ke modul ini. File yang tidak dicentang kembali menjadi materi umum.</p>
                {fileRepoLoading ? (
                  <p className="flex items-center gap-2 rounded-xl bg-slate-50 px-4 py-4 text-sm text-slate-500" role="status"><LoaderCircle size={16} className="animate-spin text-orange-500" /> Memuat file repository…</p>
                ) : fileRepo.length === 0 ? (
                  <p className="rounded-xl bg-slate-50 px-4 py-4 text-sm text-slate-500">Belum ada file repository untuk materi ini. Unggah dulu lewat menu Repository Materi.</p>
                ) : (
                  <div className="max-h-52 space-y-1 overflow-y-auto rounded-xl border border-orange-100 p-2">
                    {fileRepo.map((file) => (
                      <label key={file.id} className="flex cursor-pointer items-start gap-3 rounded-lg px-2 py-2 hover:bg-orange-50">
                        <input
                          type="checkbox"
                          checked={fileTerpilih.includes(file.id)}
                          onChange={() => setFileTerpilih((prev) => prev.includes(file.id) ? prev.filter((x) => x !== file.id) : [...prev, file.id])}
                          className="mt-0.5 h-4 w-4 accent-orange-500"
                        />
                        <span className="min-w-0">
                          <span className="block truncate text-sm font-medium text-slate-800">{file.nama_file}</span>
                          <span className="block text-xs text-slate-500">
                            {file.modul && file.modul.id !== panelModul.item?.id ? `Saat ini tertaut ke modul: ${file.modul.nama}` : "Materi umum"}
                          </span>
                        </span>
                      </label>
                    ))}
                  </div>
                )}
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-3 border-t border-orange-100 pt-5"><button type="button" onClick={() => setPanelModul(null)} className="rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50">Batal</button><button type="submit" disabled={saving} className="inline-flex items-center gap-2 rounded-xl bg-green-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-green-700 disabled:opacity-60">{saving ? <LoaderCircle size={17} className="animate-spin" /> : <CheckCircle2 size={17} />}{saving ? "Menyimpan…" : "Simpan"}</button></div>
          </form>
        </div>
      )}
    </main>
  );
}
