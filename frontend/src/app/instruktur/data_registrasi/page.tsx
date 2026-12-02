"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertCircle, LoaderCircle, RefreshCw, Search, ShieldCheck, UserCheck, UserPlus,
} from "lucide-react";
import HeaderHalaman from "../master_ujian/components/headerhalaman";
import { getAkunTimBlc, getRegistrasiPeserta, type AkunTimBlc, type RegistrasiPeserta } from "./api";

const inputCls = "w-full rounded-xl border border-orange-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition focus:border-orange-400 focus:ring-4 focus:ring-orange-200/60";

const tanggal = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString("id-ID") : "-");

function BadgeStatus({ aktif }: { aktif: boolean }) {
  return aktif
    ? <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">Aktif</span>
    : <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-500">Nonaktif</span>;
}

export default function DataRegistrasiPage() {
  const [tab, setTab] = useState<"peserta" | "akun">("peserta");
  const [peserta, setPeserta] = useState<RegistrasiPeserta[]>([]);
  const [akun, setAkun] = useState<AkunTimBlc[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cariPeserta, setCariPeserta] = useState("");
  const [cariAkun, setCariAkun] = useState("");

  const muat = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [resPeserta, resAkun] = await Promise.all([getRegistrasiPeserta(), getAkunTimBlc()]);
      setPeserta(resPeserta.data ?? []);
      setAkun(resAkun.data ?? []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Data registrasi gagal dimuat.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let aktif = true;
    void Promise.resolve().then(async () => {
      try {
        const [resPeserta, resAkun] = await Promise.all([getRegistrasiPeserta(), getAkunTimBlc()]);
        if (aktif) {
          setPeserta(resPeserta.data ?? []);
          setAkun(resAkun.data ?? []);
        }
      } catch (e) {
        if (aktif) setError(e instanceof Error ? e.message : "Data registrasi gagal dimuat.");
      } finally {
        if (aktif) setLoading(false);
      }
    });
    return () => { aktif = false; };
  }, []);

  const tampilPeserta = useMemo(() => {
    const q = cariPeserta.trim().toLowerCase();
    return peserta.filter((item) => !q || [item.nama, item.email, item.username, item.nik].some((v) => (v ?? "").toLowerCase().includes(q)));
  }, [peserta, cariPeserta]);

  const tampilAkun = useMemo(() => {
    const q = cariAkun.trim().toLowerCase();
    return akun.filter((item) => !q || [item.nama, item.email, item.username, item.role_nama, item.tim_blc?.nama_lengkap, item.tim_blc?.nama_lokasi].some((v) => (v ?? "").toLowerCase().includes(q)));
  }, [akun, cariAkun]);

  const tabCls = (aktif: boolean) =>
    `inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition ${aktif ? "bg-orange-500 text-white shadow-md shadow-orange-300/50" : "border border-orange-200 bg-white text-slate-600 hover:bg-orange-50"}`;

  return (
    <main className="min-h-screen bg-orange-50/60 px-4 py-8 sm:px-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <HeaderHalaman icon={UserCheck} judul="Data Registrasi & Akun" deskripsi="Pantau registrasi akun peserta dan akun buatan admin beserta tautan data Tim BLC. Hanya baca — perubahan dilakukan di halaman register dan Manajemen User admin." />

        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => setTab("peserta")} className={tabCls(tab === "peserta")}><UserPlus size={16} /> Registrasi Peserta ({peserta.length})</button>
          <button type="button" onClick={() => setTab("akun")} className={tabCls(tab === "akun")}><ShieldCheck size={16} /> Akun Admin & Tim BLC ({akun.length})</button>
        </div>

        <section className="rounded-2xl border border-orange-200 bg-white shadow-xl shadow-orange-300/30">
          <div className="flex flex-wrap items-center gap-3 border-b border-orange-100 p-4">
            <div className="relative min-w-[220px] flex-1">
              <Search size={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-orange-400" />
              {tab === "peserta"
                ? <input type="search" value={cariPeserta} onChange={(e) => setCariPeserta(e.target.value)} aria-label="Cari registrasi peserta" placeholder="Cari nama, email, username, atau NIK" className={`${inputCls} pl-10`} />
                : <input type="search" value={cariAkun} onChange={(e) => setCariAkun(e.target.value)} aria-label="Cari akun admin" placeholder="Cari nama, role, atau data Tim BLC" className={`${inputCls} pl-10`} />}
            </div>
            <button type="button" onClick={() => void muat()} disabled={loading} aria-label="Muat ulang data" className="rounded-xl border border-orange-200 p-2.5 text-orange-600 hover:bg-orange-50 disabled:opacity-40"><RefreshCw size={17} className={loading ? "animate-spin" : ""} /></button>
          </div>

          {loading ? (
            <div className="flex items-center justify-center gap-2 px-4 py-16 text-sm text-slate-500" role="status"><LoaderCircle size={20} className="animate-spin text-orange-500" /> Memuat data…</div>
          ) : error ? (
            <div className="flex flex-col items-center gap-3 px-4 py-16 text-center" role="alert"><AlertCircle size={30} className="text-red-500" /><p className="font-medium text-slate-800">Data gagal dimuat</p><p className="text-sm text-slate-500">{error}</p><button type="button" onClick={() => void muat()} className="rounded-xl bg-orange-500 px-4 py-2 text-sm font-medium text-white">Coba lagi</button></div>
          ) : tab === "peserta" ? (
            tampilPeserta.length === 0 ? (
              <div className="px-4 py-16 text-center"><UserPlus size={36} className="mx-auto text-orange-400" /><p className="mt-3 font-medium text-slate-800">Belum ada registrasi peserta</p><p className="mt-1 text-sm text-slate-500">Akun yang mendaftar sendiri lewat halaman register akan muncul di sini.</p></div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[760px] text-left text-sm">
                  <thead className="bg-orange-50 text-orange-900"><tr><th className="px-4 py-3 font-medium">Peserta</th><th className="px-4 py-3 font-medium">NIK</th><th className="px-4 py-3 font-medium">Email</th><th className="px-4 py-3 font-medium">Status</th><th className="px-4 py-3 font-medium">Tanggal registrasi</th></tr></thead>
                  <tbody className="divide-y divide-orange-100">
                    {tampilPeserta.map((item) => (
                      <tr key={item.id} className="hover:bg-orange-50/60">
                        <td className="px-4 py-4"><p className="font-medium text-slate-900">{item.nama ?? "-"}</p><p className="mt-1 text-xs text-slate-400">{item.username ?? "-"}</p></td>
                        <td className="px-4 py-4 text-slate-600">{item.nik ?? "-"}</td>
                        <td className="px-4 py-4 text-slate-600">{item.email ?? "-"}</td>
                        <td className="px-4 py-4"><BadgeStatus aktif={item.is_aktif} /></td>
                        <td className="px-4 py-4 text-slate-600">{tanggal(item.created_at)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
          ) : tampilAkun.length === 0 ? (
            <div className="px-4 py-16 text-center"><ShieldCheck size={36} className="mx-auto text-orange-400" /><p className="mt-3 font-medium text-slate-800">Belum ada akun admin</p><p className="mt-1 text-sm text-slate-500">Akun yang dibuat admin lewat Manajemen User akan muncul di sini.</p></div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[860px] text-left text-sm">
                <thead className="bg-orange-50 text-orange-900"><tr><th className="px-4 py-3 font-medium">Akun</th><th className="px-4 py-3 font-medium">Role</th><th className="px-4 py-3 font-medium">Status</th><th className="px-4 py-3 font-medium">Data Tim BLC</th><th className="px-4 py-3 font-medium">Dibuat</th></tr></thead>
                <tbody className="divide-y divide-orange-100">
                  {tampilAkun.map((item) => (
                    <tr key={item.id} className="hover:bg-orange-50/60">
                      <td className="px-4 py-4"><p className="font-medium text-slate-900">{item.nama ?? "-"}</p><p className="mt-1 text-xs text-slate-400">{item.username ?? item.email ?? "-"}</p></td>
                      <td className="px-4 py-4 text-slate-600">{item.role_nama ?? item.role ?? "-"}</td>
                      <td className="px-4 py-4"><BadgeStatus aktif={item.is_aktif} /></td>
                      <td className="px-4 py-4">
                        {item.tim_blc ? (
                          <><p className="text-slate-700">{item.tim_blc.nama_lengkap}</p><p className="mt-1 text-xs text-slate-500">{item.tim_blc.role ?? "-"} · {item.tim_blc.nama_lokasi ?? "Lokasi belum diatur"}</p></>
                        ) : (
                          <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700">Belum tertaut</span>
                        )}
                      </td>
                      <td className="px-4 py-4 text-slate-600">{tanggal(item.created_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}