"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertCircle, Download, File, FolderDown, LoaderCircle, RefreshCw, Search, Trash2, UploadCloud,
} from "lucide-react";
import { useCrudNotification } from "@/components/CrudNotification";
import { useKonfirmasi } from "@/app/instruktur/components/konfirmasi";
import HeaderHalaman from "../../master_ujian/components/headerhalaman";
import {
  deleteRepositoryMateri, fetchRepositoryFile, getMasterMateri, getRepositoryMateri, repositoryViewUrl,
  uploadRepositoryMateri, type MasterMateri, type RepositoryMateri,
} from "../api";

const inputCls = "w-full rounded-xl border border-orange-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition focus:border-orange-400 focus:ring-4 focus:ring-orange-200/60";
const labelCls = "mb-1.5 block text-sm font-medium text-slate-700";

const ukuranFile = (bytes: number) => {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

export default function RepositoryMateriPage() {
  const { showNotification } = useCrudNotification();
  const konfirmasi = useKonfirmasi();
  const [materi, setMateri] = useState<MasterMateri[]>([]);
  const [files, setFiles] = useState<RepositoryMateri[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [cari, setCari] = useState("");
  const [materiUpload, setMateriUpload] = useState("");
  const [materiFilter, setMateriFilter] = useState("");
  const [judulModul, setJudulModul] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [menghapusId, setMenghapusId] = useState<number | null>(null);
  const [mengunduhId, setMengunduhId] = useState<number | null>(null);

  const muat = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [materiRes, fileRes] = await Promise.all([getMasterMateri(), getRepositoryMateri()]);
      setMateri(materiRes.data ?? []);
      setFiles(fileRes.data ?? []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Repository materi gagal dimuat.");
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
        const [materiRes, fileRes] = await Promise.all([getMasterMateri(), getRepositoryMateri()]);
        if (aktif) {
          setMateri(materiRes.data ?? []);
          setFiles(fileRes.data ?? []);
        }
      } catch (e) {
        if (aktif) setError(e instanceof Error ? e.message : "Repository materi gagal dimuat.");
      } finally {
        if (aktif) setLoading(false);
      }
    });
    return () => { aktif = false; };
  }, []);

  const tampil = useMemo(() => {
    const q = cari.trim().toLowerCase();
    return files.filter((item) =>
      (!materiFilter || item.materi_id === materiFilter) &&
      (!q || item.nama_file.toLowerCase().includes(q) || item.materi.nama_materi.toLowerCase().includes(q))
    );
  }, [files, materiFilter, cari]);

  const unggah = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!materiUpload || !file) {
      showNotification({ type: "error", title: "Data belum lengkap", message: "Pilih materi dan file yang akan diunggah." });
      return;
    }
    setUploading(true);
    try {
      const form = new FormData();
      form.set("materi_id", materiUpload);
      if (judulModul.trim()) form.set("judul_modul", judulModul.trim());
      form.set("file", file);
      await uploadRepositoryMateri(form);
      showNotification({ type: "success", title: "File diunggah", message: judulModul.trim() || file.name });
      setFile(null);
      setJudulModul("");
      await muat();
    } catch (e) {
      showNotification({ type: "error", title: "File gagal diunggah", message: e instanceof Error ? e.message : "Coba lagi." });
    } finally {
      setUploading(false);
    }
  };

  const hapus = async (item: RepositoryMateri) => {
    if (!await konfirmasi({ judul: "Hapus file?", pesan: `File "${item.nama_file}" akan dihapus dari repository materi.`, jenis: "hapus" })) return;
    setMenghapusId(item.id);
    try {
      await deleteRepositoryMateri(item.id);
      setFiles((prev) => prev.filter((x) => x.id !== item.id));
      showNotification({ type: "success", title: "File dihapus", message: item.nama_file });
    } catch (e) {
      showNotification({ type: "error", title: "File gagal dihapus", message: e instanceof Error ? e.message : "Coba lagi." });
    } finally {
      setMenghapusId(null);
    }
  };

  const unduh = async (item: RepositoryMateri, e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    if (mengunduhId !== null) return;
    setMengunduhId(item.id);
    const tab = item.bisa_pdf ? window.open("", "_blank") : null;
    try {
      const res = await fetchRepositoryFile(item.id);
      if (!res.ok) throw new Error(res.status === 404 ? "File tidak ditemukan." : `API error ${res.status}`);
      const blob = await res.blob();
      const pdf = blob.type === "application/pdf";
      const nama = pdf ? `${item.original_name.replace(/\.[^.]+$/, "")}.pdf` : item.original_name;
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = nama;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      if (tab) {
        if (pdf) {
          tab.location.href = repositoryViewUrl(item.id);
        } else {
          tab.close();
          showNotification({ type: "error", title: "PDF tidak tersedia", message: "Format file ini tidak didukung untuk konversi PDF." });
        }
      } else if (item.bisa_pdf) {
        showNotification({ type: "error", title: "Tab baru diblokir", message: "Izinkan pop-up situs ini agar PDF terbuka setelah unduh." });
      }
    } catch (err) {
      tab?.close();
      showNotification({ type: "error", title: "File gagal diunduh", message: err instanceof Error ? err.message : "Coba lagi." });
    } finally {
      setMengunduhId(null);
    }
  };

  return (
    <main className="min-h-screen bg-orange-50/60 px-4 py-8 sm:px-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <HeaderHalaman icon={FolderDown} judul="Repository Materi" deskripsi="Unggah bahan ajar dan unduh file berdasarkan materi atau modul pelatihan." kembali="/instruktur/master_pelatihan" />

        <section className="rounded-2xl border border-orange-200 bg-white p-6 shadow-xl shadow-orange-300/30">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-900"><UploadCloud size={20} className="text-orange-500" /> Unggah materi</h2>
          <form onSubmit={unggah} className="mt-5 grid gap-4 md:grid-cols-2">
            <div><label htmlFor="repo-materi" className={labelCls}>Materi</label><select id="repo-materi" value={materiUpload} onChange={(e) => setMateriUpload(e.target.value)} className={inputCls}><option value="">Pilih materi</option>{materi.map((item) => <option key={item.id} value={item.id}>{item.nama_materi}</option>)}</select></div>
            <div><label htmlFor="repo-judul" className={labelCls}>Judul modul (opsional)</label><input id="repo-judul" value={judulModul} onChange={(e) => setJudulModul(e.target.value)} className={inputCls} placeholder="Contoh: Pengenalan CorelDraw" /><p className="mt-1 text-xs text-slate-400">Jika diisi, file otomatis menjadi modul baru dengan judul ini. Kosongkan untuk materi umum.</p></div>
            <div className="md:col-span-2"><label htmlFor="repo-file" className={labelCls}>File</label><input id="repo-file" type="file" required onChange={(e) => setFile(e.target.files?.[0] ?? null)} className="block w-full rounded-xl border border-dashed border-orange-300 bg-orange-50/50 px-3 py-2.5 text-sm text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-orange-500 file:px-3 file:py-2 file:text-white" accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.png,.jpg,.jpeg,.txt,.zip" /><p className="mt-1 text-xs text-slate-400">PDF, Office, gambar, TXT, atau ZIP · maksimal 20 MB.</p></div>
            <div className="md:col-span-2 flex justify-end"><button type="submit" disabled={uploading} className="inline-flex items-center gap-2 rounded-xl bg-green-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-green-700 disabled:opacity-60">{uploading ? <LoaderCircle size={17} className="animate-spin" /> : <UploadCloud size={17} />}{uploading ? "Mengunggah…" : "Unggah file"}</button></div>
          </form>
        </section>

        <section className="rounded-2xl border border-orange-200 bg-white shadow-xl shadow-orange-300/30">
          <div className="flex flex-wrap items-center gap-3 border-b border-orange-100 p-4"><div className="relative min-w-[220px] flex-1"><Search size={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-orange-400" /><input type="search" value={cari} onChange={(e) => setCari(e.target.value)} aria-label="Cari file" placeholder="Cari nama file atau materi" className={`${inputCls} pl-10`} /></div><select value={materiFilter} onChange={(e) => setMateriFilter(e.target.value)} aria-label="Filter materi" className={`${inputCls} sm:w-64`}><option value="">Semua materi</option>{materi.map((item) => <option key={item.id} value={item.id}>{item.nama_materi}</option>)}</select><button type="button" onClick={() => void muat()} disabled={loading} aria-label="Muat ulang repository" className="rounded-xl border border-orange-200 p-2.5 text-orange-600 hover:bg-orange-50 disabled:opacity-40"><RefreshCw size={17} className={loading ? "animate-spin" : ""} /></button></div>
          {loading ? <div className="flex items-center justify-center gap-2 px-4 py-16 text-sm text-slate-500" role="status"><LoaderCircle size={20} className="animate-spin text-orange-500" /> Memuat repository…</div> : error ? <div className="flex flex-col items-center gap-3 px-4 py-16 text-center" role="alert"><AlertCircle size={30} className="text-red-500" /><p className="font-medium text-slate-800">Repository gagal dimuat</p><p className="text-sm text-slate-500">{error}</p><button type="button" onClick={() => void muat()} className="rounded-xl bg-orange-500 px-4 py-2 text-sm font-medium text-white">Coba lagi</button></div> : tampil.length === 0 ? <div className="px-4 py-16 text-center"><FolderDown size={36} className="mx-auto text-orange-400" /><p className="mt-3 font-medium text-slate-800">Belum ada file</p><p className="mt-1 text-sm text-slate-500">Unggah materi pertama melalui formulir di atas.</p></div> : <div className="overflow-x-auto"><table className="w-full min-w-[760px] text-left text-sm"><thead className="bg-orange-50 text-orange-900"><tr><th className="px-4 py-3 font-medium">File</th><th className="px-4 py-3 font-medium">Materi / modul</th><th className="px-4 py-3 font-medium">Ukuran</th><th className="px-4 py-3 font-medium">Diunggah</th><th className="px-4 py-3 text-right font-medium">Aksi</th></tr></thead><tbody className="divide-y divide-orange-100">{tampil.map((item) => <tr key={item.id} className="hover:bg-orange-50/60"><td className="px-4 py-4"><p className="flex items-center gap-2 font-medium text-slate-900"><File size={16} className="text-orange-400" />{item.nama_file}</p><p className="mt-1 text-xs text-slate-400">{item.original_name}</p></td><td className="px-4 py-4"><p className="text-slate-700">{item.materi.nama_materi}</p><p className="mt-1 text-xs text-slate-500">{item.modul?.nama ?? "Materi umum"}</p></td><td className="px-4 py-4 text-slate-600">{ukuranFile(item.ukuran)}</td><td className="px-4 py-4 text-slate-600">{new Date(item.created_at).toLocaleDateString("id-ID")}</td><td className="px-4 py-4"><div className="flex justify-end gap-2"><a href={repositoryViewUrl(item.id)} onClick={(e) => void unduh(item, e)} className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 underline decoration-emerald-300 underline-offset-4 hover:text-emerald-800">{mengunduhId === item.id ? <LoaderCircle size={14} className="animate-spin" /> : <Download size={14} />} Unduh</a><button type="button" onClick={() => void hapus(item)} disabled={menghapusId === item.id} aria-label={`Hapus ${item.nama_file}`} className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-40">{menghapusId === item.id ? <LoaderCircle size={15} className="animate-spin" /> : <Trash2 size={15} />}</button></div></td></tr>)}</tbody></table></div>}
        </section>
      </div>
    </main>
  );
}
