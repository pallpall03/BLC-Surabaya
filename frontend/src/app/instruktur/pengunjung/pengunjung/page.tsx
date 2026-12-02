"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Briefcase, Building2, ChevronLeft, ChevronRight, FileDown, GraduationCap,
  HeartHandshake, Pencil, Plus, Search, SearchX, Trash2, Users, UsersRound, X, type LucideIcon,
} from "lucide-react";
import { useKonfirmasi } from "@/components/instruktur/konfirmasi";
import HeaderHalaman from "@/components/instruktur/HeaderHalaman";
import {
  createPengunjung, deletePengunjung, getPengunjung, getPengunjungOpsi, updatePengunjung,
  type Pengunjung, type PengunjungInput, type PengunjungOpsi,
} from "@/lib/api";

type Grup = "semua" | "Pelajar" | "Pekerja" | "Non Pekerja" | "Organisasi";

const GRUP: Record<Exclude<Grup, "semua">, string[]> = {
  Pelajar: ["SD", "SMP", "SMA/SMK", "Mahasiswa"],
  Pekerja: ["PNS", "Karyawan", "Guru", "Wiraswasta"],
  "Non Pekerja": ["BK", "IRT", "Pensiunan"],
  Organisasi: ["UKM", "PKK", "Kartar", "Pendidik PAUD", "KIM", "Kader (KSH)"],
};
const GRUP_LIST = Object.keys(GRUP) as Exclude<Grup, "semua">[];
const grupDari = (kat: string | null) => GRUP_LIST.find((g) => GRUP[g].includes(kat ?? ""));
const IKON: Record<Grup, LucideIcon> = {
  semua: UsersRound, Pelajar: GraduationCap, Pekerja: Briefcase,
  "Non Pekerja": HeartHandshake, Organisasi: Building2,
};

const tanggalLokal = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
const fmt = (t: string | null) => t ? t.split("-").reverse().join("/") : "-";
const hitung = (rows: Pengunjung[]) => ({
  total: rows.length,
  L: rows.filter((d) => d.jenis_kelamin === "L").length,
  P: rows.filter((d) => d.jenis_kelamin === "P").length,
});
const inputCls = "w-full rounded-xl border border-orange-100 bg-orange-50/40 px-3 py-2.5 text-sm outline-none transition hover:border-orange-300 focus:border-orange-400 focus:bg-white focus:ring-4 focus:ring-orange-200/60";

export default function PengunjungPage() {
  const konfirmasi = useKonfirmasi();
  const [data, setData] = useState<Pengunjung[]>([]);
  const [opsi, setOpsi] = useState<PengunjungOpsi>({ blc: [], sesi: [], kategori: [] });
  const [mulai, setMulai] = useState(() => tanggalLokal().slice(0, 8) + "01");
  const [sampai, setSampai] = useState(tanggalLokal);
  const [blc, setBlc] = useState("");
  const [sesi, setSesi] = useState("");
  const [loading, setLoading] = useState(true);
  const [grup, setGrup] = useState<Grup>("semua");
  const [sub, setSub] = useState("");
  const [cari, setCari] = useState("");
  const [perPage, setPerPage] = useState(10);
  const [page, setPage] = useState(1);
  const [dipilih, setDipilih] = useState<Set<number>>(new Set());
  const [pesan, setPesan] = useState("");
  const [formTerbuka, setFormTerbuka] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [menyimpan, setMenyimpan] = useState(false);
  const [form, setForm] = useState<PengunjungInput>({
    nama: "", lokasi_blc_id: 0, sesi_id: 0, instansi: "", email: "", telepon: "",
    pesan: "", jenis_kelamin: null, tanggal_lahir: null, alamat: "", kategori: null, rating: null,
  });

  const toast = useCallback((t: string) => {
    setPesan(t);
    setTimeout(() => setPesan(""), 3500);
  }, []);

  const muatData = useCallback(async () => {
    if (!mulai || !sampai || mulai > sampai) return;
    setLoading(true);
    try {
      const res = await getPengunjung({
        mulai, sampai,
        lokasi_blc_id: blc ? Number(blc) : undefined,
        sesi_id: sesi ? Number(sesi) : undefined,
      });
      setData(res.data ?? []);
      setDipilih(new Set());
    } catch (e) {
      toast(e instanceof Error ? e.message : "Gagal memuat data pengunjung.");
    } finally {
      setLoading(false);
    }
  }, [mulai, sampai, blc, sesi, toast]);

  useEffect(() => {
    getPengunjungOpsi().then((res) => setOpsi(res.data)).catch(() => toast("Gagal memuat pilihan BLC dan sesi."));
  }, [toast]);

  useEffect(() => {
    void Promise.resolve().then(muatData);
  }, [muatData]);

  const hasil = useMemo(() => {
    const q = cari.trim().toLowerCase();
    return data.filter((d) =>
      (grup === "semua" || grupDari(d.kategori) === grup) &&
      (!sub || d.kategori === sub) &&
      (!q || [d.nama, d.alamat, d.instansi, d.email, d.telepon].some((v) => v?.toLowerCase().includes(q)))
    );
  }, [data, grup, sub, cari]);

  const ringkas = useMemo(() => {
    const per = { semua: hitung(data) } as Record<Grup, ReturnType<typeof hitung>>;
    GRUP_LIST.forEach((g) => { per[g] = hitung(data.filter((d) => grupDari(d.kategori) === g)); });
    return per;
  }, [data]);

  const totalHalaman = Math.max(1, Math.ceil(hasil.length / perPage));
  const halaman = Math.min(page, totalHalaman);
  const mulaiIdx = (halaman - 1) * perPage;
  const baris = hasil.slice(mulaiIdx, mulaiIdx + perPage);

  const terapkanFilter = () => {
    if (!mulai || !sampai) return toast("Isi tanggal mulai dan sampai.");
    if (mulai > sampai) return toast("Tanggal mulai tidak boleh melewati tanggal sampai.");
    setPage(1);
    setGrup("semua");
    setSub("");
    setCari("");
  };

  const bukaTambah = () => {
    setEditId(null);
    setForm({
      nama: "", lokasi_blc_id: blc ? Number(blc) : opsi.blc[0]?.id ?? 0,
      sesi_id: sesi ? Number(sesi) : opsi.sesi[0]?.id ?? 0,
      instansi: "", email: "", telepon: "", pesan: "", jenis_kelamin: null,
      tanggal_lahir: null, alamat: "", kategori: null, rating: null,
    });
    setFormTerbuka(true);
  };

  const bukaEdit = (d: Pengunjung) => {
    setEditId(d.id);
    setForm({
      nama: d.nama, lokasi_blc_id: d.lokasi_blc_id ?? 0, sesi_id: d.sesi_id ?? 0,
      instansi: d.instansi ?? "", email: d.email ?? "", telepon: d.telepon ?? "",
      pesan: d.pesan, jenis_kelamin: d.jenis_kelamin, tanggal_lahir: d.tanggal_lahir,
      alamat: d.alamat ?? "", kategori: d.kategori, rating: d.rating,
    });
    setFormTerbuka(true);
  };

  const ubahForm = (kolom: keyof PengunjungInput, nilai: string) => {
    setForm((f) => ({
      ...f,
      [kolom]: kolom === "lokasi_blc_id" || kolom === "sesi_id"
        ? Number(nilai)
        : kolom === "rating" ? (nilai ? Number(nilai) : null) : nilai,
    }));
  };

  const simpan = async () => {
    if (!form.nama.trim()) return toast("Nama wajib diisi.");
    if (!form.lokasi_blc_id || !form.sesi_id) return toast("Pilih BLC dan sesi kunjungan.");
    setMenyimpan(true);
    try {
      const payload = {
        ...form,
        nama: form.nama.trim(),
        instansi: form.instansi || null,
        email: form.email || null,
        telepon: form.telepon || null,
        alamat: form.alamat || null,
        pesan: form.pesan || "-",
      };
      if (editId) await updatePengunjung(editId, payload);
      else await createPengunjung(payload);
      setFormTerbuka(false);
      toast(editId ? "Data pengunjung diperbarui." : "Pengunjung berhasil didaftarkan.");
      await muatData();
    } catch (e) {
      toast(e instanceof Error ? e.message : "Gagal menyimpan pengunjung.");
    } finally {
      setMenyimpan(false);
    }
  };

  const hapus = async (ids: number[]) => {
    if (ids.length === 0) return;
    if (!await konfirmasi({ judul: "Hapus data pengunjung?", pesan: `${ids.length} data pengunjung yang dipilih akan dihapus.`, jenis: "hapus" })) return;
    try {
      await Promise.all(ids.map(deletePengunjung));
      toast("Data pengunjung dihapus.");
      await muatData();
    } catch (e) {
      toast(e instanceof Error ? e.message : "Gagal menghapus pengunjung.");
    }
  };

  const toggle = (id: number) => setDipilih((s) => {
    const n = new Set(s);
    if (n.has(id)) n.delete(id); else n.add(id);
    return n;
  });
  const semuaHalaman = baris.length > 0 && baris.every((b) => dipilih.has(b.id));
  const togglePage = () => setDipilih((s) => {
    const n = new Set(s);
    if (semuaHalaman) baris.forEach((b) => n.delete(b.id));
    else baris.forEach((b) => n.add(b.id));
    return n;
  });
  const GRUP_TONE: Record<Grup, string> = {
    semua: "orange",
    Pelajar: "blue",
    Pekerja: "amber",
    "Non Pekerja": "rose",
    Organisasi: "green",
  };

  return (
    <>
      <div className="print:hidden">
        <HeaderHalaman
          icon={Users}
          judul="Pengunjung"
          deskripsi="Data Buku Tamu untuk seluruh BLC, dapat dikelola langsung."
          aksi={
            <button
              type="button"
              onClick={bukaTambah}
              className="btn btn-light fw-bold d-inline-flex align-items-center gap-2 text-orange-600 shadow-sm"
            >
              <Plus size={16} /> Daftarkan pengunjung
            </button>
          }
        />
      </div>

      <div className="row g-4 mb-5 print:hidden">
        {(["semua", ...GRUP_LIST] as Grup[]).map((g) => {
          const Icon = IKON[g];
          const r = ringkas[g];
          const tone = GRUP_TONE[g];
          const aktif = grup === g;
          return (
            <div className="col-6 col-md-4 col-xl" key={g}>
              <button
                type="button"
                onClick={() => { setGrup(g); setSub(""); setPage(1); }}
                aria-pressed={aktif}
                className={`card instruktur-kpi-card tone-${tone} w-100 h-100 text-start transition ${
                  aktif ? "ring-2 ring-orange-400" : ""
                }`}
              >
                <div className="card-body p-4">
                  <span className={`instruktur-kpi-icon tone-${tone} mb-3`} aria-hidden="true">
                    <Icon size={20} />
                  </span>
                  <strong className="d-block fs-2x fw-bold text-gray-900 lh-1 mb-1">
                    {r.total}
                  </strong>
                  <span className="d-block fs-7 fw-semibold text-gray-600 mb-3">
                    {g === "semua" ? "Total keseluruhan" : g}
                  </span>
                  <div className="d-flex flex-wrap gap-2">
                    <span className="badge bg-light text-gray-700 fw-semibold px-2.5 py-1 fs-8">
                      L {r.L}
                    </span>
                    <span className="badge bg-light text-gray-700 fw-semibold px-2.5 py-1 fs-8">
                      P {r.P}
                    </span>
                  </div>
                </div>
              </button>
            </div>
          );
        })}
      </div>

      {grup !== "semua" && (
        <div className="card mb-5 print:hidden">
          <div className="card-body py-3 px-4 d-flex flex-wrap align-items-center gap-2">
            <span className="fw-semibold text-gray-700 fs-7 me-1">{grup}:</span>
            {GRUP[grup].map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => { setSub(sub === s ? "" : s); setPage(1); }}
                aria-pressed={sub === s}
                className={`btn btn-sm rounded-pill ${
                  sub === s ? "btn-primary" : "btn-light"
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>
      )}

      <section className="card mb-5 print:hidden">
        <div className="card-body p-4">
          <div className="row g-3 align-items-end">
            <div className="col-sm-6 col-lg">
              <label className="form-label fw-semibold text-gray-700 fs-7 mb-1">Tanggal mulai</label>
              <input
                type="date"
                value={mulai}
                onChange={(e) => { setMulai(e.target.value); setPage(1); }}
                className="form-control form-control-sm"
              />
            </div>
            <div className="col-sm-6 col-lg">
              <label className="form-label fw-semibold text-gray-700 fs-7 mb-1">Tanggal sampai</label>
              <input
                type="date"
                value={sampai}
                onChange={(e) => { setSampai(e.target.value); setPage(1); }}
                className="form-control form-control-sm"
              />
            </div>
            <div className="col-sm-6 col-lg">
              <label className="form-label fw-semibold text-gray-700 fs-7 mb-1">BLC</label>
              <select
                value={blc}
                onChange={(e) => { setBlc(e.target.value); setPage(1); }}
                className="form-select form-select-sm"
              >
                <option value="">Semua BLC</option>
                {opsi.blc.map((b) => <option key={b.id} value={b.id}>{b.nama}</option>)}
              </select>
            </div>
            <div className="col-sm-6 col-lg">
              <label className="form-label fw-semibold text-gray-700 fs-7 mb-1">Sesi</label>
              <select
                value={sesi}
                onChange={(e) => { setSesi(e.target.value); setPage(1); }}
                className="form-select form-select-sm"
              >
                <option value="">Semua sesi</option>
                {opsi.sesi.map((s) => <option key={s.id} value={s.id}>Sesi {s.sesi} · {s.jam}</option>)}
              </select>
            </div>
            <div className="col-lg-auto">
              <button
                type="button"
                onClick={terapkanFilter}
                className="btn btn-sm btn-primary w-100 d-inline-flex align-items-center justify-content-center gap-2 px-4"
              >
                <Search size={15} /> Cari
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="card print:border-0 print:shadow-none">
        <div className="card-header border-0 pt-5 pb-3 d-flex flex-wrap align-items-center justify-content-between gap-3 print:hidden">
          <div>
            <h2 className="fs-4 fw-bold text-gray-900 mb-1">Daftar pengunjung</h2>
            <p className="fs-7 text-gray-500 mb-0">{fmt(mulai)} – {fmt(sampai)} · {hasil.length} data</p>
          </div>

          <div className="d-flex flex-wrap align-items-center gap-2">
            <div className="position-relative" style={{ minWidth: 240 }}>
              <Search className="position-absolute ms-3 text-gray-500" size={16} style={{ top: 10, pointerEvents: "none" }} />
              <input
                type="search"
                value={cari}
                onChange={(e) => { setCari(e.target.value); setPage(1); }}
                placeholder="Cari nama, alamat, atau instansi"
                aria-label="Cari pengunjung"
                className="form-control form-control-sm form-control-solid ps-10"
              />
            </div>
            {dipilih.size > 0 && (
              <button
                type="button"
                onClick={() => void hapus([...dipilih])}
                className="btn btn-sm btn-danger d-inline-flex align-items-center gap-2"
              >
                <Trash2 size={15} /> Hapus ({dipilih.size})
              </button>
            )}
            <button
              type="button"
              onClick={() => window.print()}
              className="btn btn-sm btn-light d-inline-flex align-items-center gap-2"
            >
              <FileDown size={15} /> Simpan ke PDF
            </button>
          </div>
        </div>

        <div className="card-body pt-2">
          {loading ? (
            <div className="instruktur-loading" role="status">
              <span className="instruktur-spinner" aria-hidden="true" />
              <span className="fw-semibold text-gray-800">Memuat data pengunjung…</span>
            </div>
          ) : baris.length === 0 ? (
            <div className="d-flex flex-column align-items-center gap-3 text-center py-14">
              <span className="symbol symbol-70px symbol-circle">
                <span className="symbol-label bg-light-primary text-primary">
                  <SearchX size={28} />
                </span>
              </span>
              <p className="fs-5 fw-bold text-gray-900 mb-0">Data tidak ditemukan</p>
              <p className="fs-7 text-gray-500 mb-0">Ubah filter atau daftarkan pengunjung baru.</p>
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table align-middle" style={{ minWidth: 1100 }}>
                <thead>
                  <tr>
                    <th className="w-40px text-center print:hidden">
                      <input type="checkbox" checked={semuaHalaman} onChange={togglePage} aria-label="Pilih halaman ini" className="form-check-input" />
                    </th>
                    {["Tanggal", "BLC", "Sesi", "Nama", "L/P", "Alamat", "Tgl lahir", "Kategori", "Instansi", "Aksi"].map((h) => (
                      <th key={h}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {baris.map((d) => (
                    <tr key={d.id} className={dipilih.has(d.id) ? "bg-orange-50" : ""}>
                      <td className="text-center print:hidden">
                        <input type="checkbox" checked={dipilih.has(d.id)} onChange={() => toggle(d.id)} aria-label={`Pilih ${d.nama}`} className="form-check-input" />
                      </td>
                      <td className="tabular-nums text-gray-700">{fmt(d.tanggal)}</td>
                      <td className="text-gray-700">{d.blc}</td>
                      <td className="tabular-nums text-gray-700">{d.sesi}</td>
                      <td className="fw-bold text-gray-900">{d.nama}</td>
                      <td>
                        <span className={`badge ${d.jenis_kelamin === "L" ? "badge-light-info" : "badge-light-danger"} px-2.5 py-1`}>
                          {d.jenis_kelamin ?? "-"}
                        </span>
                      </td>
                      <td className="text-gray-700" title={d.alamat ?? ""}>{d.alamat || "-"}</td>
                      <td className="tabular-nums text-gray-700">{fmt(d.tanggal_lahir)}</td>
                      <td>
                        <span className="badge badge-light-primary px-2.5 py-1">{d.kategori || "Belum diisi"}</span>
                      </td>
                      <td className="text-gray-700" title={d.instansi ?? ""}>{d.instansi || "-"}</td>
                      <td className="print:hidden">
                        <div className="d-flex gap-1">
                          <button type="button" onClick={() => bukaEdit(d)} aria-label={`Ubah ${d.nama}`} className="btn btn-icon btn-sm btn-light btn-active-light-primary">
                            <Pencil size={15} />
                          </button>
                          <button type="button" onClick={() => void hapus([d.id])} aria-label={`Hapus ${d.nama}`} className="btn btn-icon btn-sm btn-light btn-active-light-danger">
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="card-footer d-flex flex-wrap align-items-center justify-content-between gap-3 print:hidden">
          <div className="d-flex align-items-center gap-2 fs-7 text-gray-600">
            <span>Tampilkan</span>
            <select
              value={perPage}
              onChange={(e) => { setPerPage(Number(e.target.value)); setPage(1); }}
              className="form-select form-select-sm form-select-solid w-75px"
            >
              {[10, 25, 50].map((n) => <option key={n}>{n}</option>)}
            </select>
            <span>baris, {hasil.length === 0 ? 0 : mulaiIdx + 1}–{Math.min(mulaiIdx + perPage, hasil.length)} dari {hasil.length}</span>
          </div>
          <div className="d-flex align-items-center gap-2 fs-7 text-gray-600">
            <button
              type="button"
              onClick={() => setPage(halaman - 1)}
              disabled={halaman <= 1}
              aria-label="Sebelumnya"
              className="btn btn-icon btn-sm btn-light"
            >
              <ChevronLeft size={18} />
            </button>
            <span>{halaman} / {totalHalaman}</span>
            <button
              type="button"
              onClick={() => setPage(halaman + 1)}
              disabled={halaman >= totalHalaman}
              aria-label="Berikutnya"
              className="btn btn-icon btn-sm btn-light"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </section>

      <section className="hidden print:block">
        <h1 className="text-xl font-semibold">Laporan Pengunjung</h1>
        <p className="mb-4 text-sm">Periode {fmt(mulai)} – {fmt(sampai)} · {blc ? opsi.blc.find((b) => String(b.id) === blc)?.nama : "Semua BLC"}</p>
        <table className="w-full border-collapse text-sm"><thead><tr className="bg-slate-100">
          {["Kelompok", "Kategori", "Laki-laki", "Perempuan", "Jumlah"].map((h) => <th key={h} className="border border-slate-300 px-3 py-2 text-left">{h}</th>)}
        </tr></thead><tbody>{GRUP_LIST.flatMap((g) => GRUP[g].map((s, i) => {
          const r = hitung(data.filter((d) => d.kategori === s));
          return <tr key={g + s}><td className="border border-slate-300 px-3 py-1.5">{i === 0 ? g : ""}</td><td className="border border-slate-300 px-3 py-1.5">{s}</td><td className="border border-slate-300 px-3 py-1.5">{r.L}</td><td className="border border-slate-300 px-3 py-1.5">{r.P}</td><td className="border border-slate-300 px-3 py-1.5">{r.total}</td></tr>;
        }))}<tr className="bg-slate-100 font-semibold"><td className="border border-slate-300 px-3 py-2" colSpan={2}>TOTAL</td><td className="border border-slate-300 px-3 py-2">{ringkas.semua.L}</td><td className="border border-slate-300 px-3 py-2">{ringkas.semua.P}</td><td className="border border-slate-300 px-3 py-2">{ringkas.semua.total}</td></tr></tbody></table>
      </section>

      {formTerbuka && <div className="fixed inset-0 z-[70] flex items-center justify-center overflow-y-auto bg-slate-900/40 p-4 backdrop-blur-sm" onClick={() => setFormTerbuka(false)}>
        <div role="dialog" aria-modal="true" aria-labelledby="form-pengunjung" onClick={(e) => e.stopPropagation()} className="my-6 w-full max-w-3xl rounded-2xl bg-white p-6 shadow-2xl">
          <div className="mb-5 flex items-center justify-between"><h2 id="form-pengunjung" className="text-xl font-semibold text-slate-900">{editId ? "Ubah Pengunjung" : "Daftarkan Pengunjung"}</h2>
            <button type="button" onClick={() => setFormTerbuka(false)} aria-label="Tutup" className="rounded-lg p-2 text-slate-400 hover:bg-orange-50"><X size={20} /></button></div>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="sm:col-span-2"><span className="mb-1.5 block text-sm font-medium text-slate-700">Nama *</span><input value={form.nama} onChange={(e) => ubahForm("nama", e.target.value)} className={inputCls} autoFocus /></label>
            <label><span className="mb-1.5 block text-sm font-medium text-slate-700">BLC *</span><select value={form.lokasi_blc_id} onChange={(e) => ubahForm("lokasi_blc_id", e.target.value)} className={inputCls}><option value={0}>Pilih BLC</option>{opsi.blc.map((b) => <option key={b.id} value={b.id}>{b.nama}</option>)}</select></label>
            <label><span className="mb-1.5 block text-sm font-medium text-slate-700">Sesi *</span><select value={form.sesi_id} onChange={(e) => ubahForm("sesi_id", e.target.value)} className={inputCls}><option value={0}>Pilih sesi</option>{opsi.sesi.map((s) => <option key={s.id} value={s.id}>Sesi {s.sesi} · {s.jam}</option>)}</select></label>
            <label><span className="mb-1.5 block text-sm font-medium text-slate-700">Jenis kelamin</span><select value={form.jenis_kelamin ?? ""} onChange={(e) => ubahForm("jenis_kelamin", e.target.value)} className={inputCls}><option value="">Pilih</option><option value="L">Laki-laki</option><option value="P">Perempuan</option></select></label>
            <label><span className="mb-1.5 block text-sm font-medium text-slate-700">Tanggal lahir</span><input type="date" value={form.tanggal_lahir ?? ""} onChange={(e) => ubahForm("tanggal_lahir", e.target.value)} className={inputCls} /></label>
            <label><span className="mb-1.5 block text-sm font-medium text-slate-700">Kategori</span><select value={form.kategori ?? ""} onChange={(e) => ubahForm("kategori", e.target.value)} className={inputCls}><option value="">Pilih kategori</option>{opsi.kategori.map((k) => <option key={k} value={k}>{k}</option>)}</select></label>
            <label><span className="mb-1.5 block text-sm font-medium text-slate-700">Instansi</span><input value={form.instansi ?? ""} onChange={(e) => ubahForm("instansi", e.target.value)} className={inputCls} /></label>
            <label><span className="mb-1.5 block text-sm font-medium text-slate-700">Email</span><input type="email" value={form.email ?? ""} onChange={(e) => ubahForm("email", e.target.value)} className={inputCls} /></label>
            <label><span className="mb-1.5 block text-sm font-medium text-slate-700">Telepon</span><input type="tel" value={form.telepon ?? ""} onChange={(e) => ubahForm("telepon", e.target.value)} className={inputCls} /></label>
            <label><span className="mb-1.5 block text-sm font-medium text-slate-700">Rating</span><select value={form.rating ?? ""} onChange={(e) => ubahForm("rating", e.target.value)} className={inputCls}><option value="">Tanpa rating</option>{[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n}</option>)}</select></label>
            <label className="sm:col-span-2"><span className="mb-1.5 block text-sm font-medium text-slate-700">Alamat</span><input value={form.alamat ?? ""} onChange={(e) => ubahForm("alamat", e.target.value)} className={inputCls} /></label>
            <label className="sm:col-span-2"><span className="mb-1.5 block text-sm font-medium text-slate-700">Pesan / keperluan</span><textarea rows={3} value={form.pesan ?? ""} onChange={(e) => ubahForm("pesan", e.target.value)} className={inputCls} /></label>
          </div>
          <div className="mt-6 flex justify-end gap-3"><button type="button" onClick={() => setFormTerbuka(false)} className="rounded-xl border border-orange-200 px-5 py-2.5 text-sm font-medium text-slate-600 hover:bg-orange-50">Batal</button>
            <button type="button" onClick={() => void simpan()} disabled={menyimpan} className="rounded-xl bg-green-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-green-700 disabled:opacity-60">{menyimpan ? "Menyimpan..." : editId ? "Simpan perubahan" : "Daftarkan"}</button></div>
        </div>
      </div>}

      {pesan && <div role="status" className="fixed bottom-6 right-6 z-[80] rounded-xl bg-slate-900 px-4 py-3 text-sm text-white shadow-lg print:hidden">{pesan}</div>}
    </>
  );
}
