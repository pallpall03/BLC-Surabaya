"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  BadgeCheck, ChevronLeft, ChevronRight, CircleDashed, Fingerprint, LayoutGrid, LayoutList,
  MapPin, Mars, Pencil, Plus, Search, SearchX, Trash2, Users, Venus, X,
  type LucideIcon,
} from "lucide-react";

import HeaderHalaman from "@/components/instruktur/HeaderHalaman";
import { useCrudNotification } from "@/components/CrudNotification";
import { useKonfirmasi } from "@/components/instruktur/konfirmasi";
import {
  deletePeserta, getDaftarPeserta, getPesertaOpsi, setStatusPeserta, validasiPeserta,
  type Peserta, type PesertaMeta, type PesertaOpsi,
} from "@/lib/api";

type StatusFilter = "semua" | "valid" | "non";

const WARNA_AVATAR = [
  "bg-light-primary text-primary", "bg-light-info text-info", "bg-light-success text-success",
  "bg-light-warning text-warning", "bg-light-danger text-danger", "bg-light-dark text-dark",
];

function Avatar({ nama, besar }: { nama: string; besar?: boolean }) {
  const inisial = nama.split(" ").filter(Boolean).slice(0, 2).map((k) => k[0].toUpperCase()).join("");
  const warna = WARNA_AVATAR[[...nama].reduce((a, c) => a + c.charCodeAt(0), 0) % WARNA_AVATAR.length];
  return (
    <span className={`symbol symbol-circle ${besar ? "symbol-60px" : "symbol-40px"}`}>
      <span className={`symbol-label fw-bold ${warna} ${besar ? "fs-3" : "fs-6"}`}>{inisial}</span>
    </span>
  );
}

function StatusBadge({ ok, status }: { ok: boolean; status?: string }) {
  if (status === "ditolak") {
    return (
      <span className="badge badge-light-danger d-inline-flex align-items-center gap-1 fs-8 py-2 px-3">
        <X size={14} /> Ditolak
      </span>
    );
  }
  if (status === "menunggu" && !ok) {
    return (
      <span className="badge badge-light-warning d-inline-flex align-items-center gap-1 fs-8 py-2 px-3">
        <CircleDashed size={14} /> Menunggu validasi
      </span>
    );
  }
  return ok ? (
    <span className="badge badge-light-success d-inline-flex align-items-center gap-1 fs-8 py-2 px-3">
      <BadgeCheck size={14} /> Tervalidasi
    </span>
  ) : (
    <span className="badge badge-light d-inline-flex align-items-center gap-1 fs-8 py-2 px-3">
      <CircleDashed size={14} /> Non validasi
    </span>
  );
}

function JenisKelamin({ jk, panjang }: { jk: "L" | "P"; panjang?: boolean }) {
  return jk === "L" ? (
    <span className="badge badge-light-info d-inline-flex align-items-center gap-1 fs-8 py-2 px-3">
      <Mars size={14} /> {panjang ? "Laki-laki" : "L"}
    </span>
  ) : (
    <span className="badge badge-light-danger d-inline-flex align-items-center gap-1 fs-8 py-2 px-3">
      <Venus size={14} /> {panjang ? "Perempuan" : "P"}
    </span>
  );
}

function Aksi({ p, onValidasi, onTolak, onHapus }: { p: Peserta; onValidasi: () => void; onTolak: () => void; onHapus: () => void }) {
  return (
    <div className="d-flex align-items-center justify-content-end gap-2">
      <button type="button" onClick={onValidasi}
        className={`btn btn-sm ${p.tervalidasi ? "btn-light" : "btn-success"}`}>
        {p.tervalidasi ? "Batalkan" : "Validasi"}
      </button>
      {p.status !== "ditolak" && (
        <button type="button" onClick={onTolak} className="btn btn-sm btn-light-danger">
          Tolak
        </button>
      )}
      <Link href={`/instruktur/daftar_peserta/${p.id}/ubah`} aria-label={`Ubah ${p.nama}`} title="Ubah"
        className="btn btn-icon btn-sm btn-light btn-active-light-primary">
        <Pencil size={16} />
      </Link>
      <button type="button" onClick={onHapus} aria-label={`Hapus ${p.nama}`} title="Hapus"
        className="btn btn-icon btn-sm btn-light btn-active-light-danger">
        <Trash2 size={16} />
      </button>
    </div>
  );
}

export default function DaftarPesertaPage() {
  const { showNotification } = useCrudNotification();
  const konfirmasi = useKonfirmasi();
  const [data, setData] = useState<Peserta[]>([]);
  const [cari, setCari] = useState("");
  const [areaId, setAreaId] = useState<number | undefined>();
  const [cariArea, setCariArea] = useState("");
  const [bukaArea, setBukaArea] = useState(false);
  const [status, setStatus] = useState<StatusFilter>("semua");
  const [tampilan, setTampilan] = useState<"tabel" | "kartu">("tabel");
  const [perPage, setPerPage] = useState(10);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [meta, setMeta] = useState<PesertaMeta | null>(null);
  const [statistikApi, setStatistikApi] = useState({ semua: 0, tervalidasi: 0, belum: 0 });
  const [opsi, setOpsi] = useState<PesertaOpsi | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getDaftarPeserta({
        search: cari || undefined,
        status,
        page,
        per_page: perPage,
        lokasi_blc_id: areaId,
      });
      setData(res.data ?? []);
      setMeta(res.meta ?? null);
      if (res.statistik) setStatistikApi(res.statistik);
    } catch (e) {
      showNotification({
        type: "error",
        title: "Peserta gagal dimuat",
        message: e instanceof Error ? e.message : "Gagal memuat data peserta",
      });
    } finally {
      setLoading(false);
    }
  }, [cari, areaId, status, page, perPage, showNotification]);

  const fetchOpsi = useCallback(async () => {
    try {
      const res = await getPesertaOpsi();
      setOpsi(res.data);
    } catch (e) {
      showNotification({
        type: "error",
        title: "Pilihan BLC gagal dimuat",
        message: e instanceof Error ? e.message : "Gagal memuat pilihan BLC",
      });
    }
  }, [showNotification]);

  useEffect(() => {
    void Promise.resolve().then(fetchData);
  }, [fetchData]);

  useEffect(() => {
    void Promise.resolve().then(fetchOpsi);
  }, [fetchOpsi]);

  const daftarArea = useMemo(() => opsi?.blc ?? [], [opsi]);

  const saranArea = useMemo(
    () => daftarArea.filter((a) => a.nama_blc.toLowerCase().includes(cariArea.trim().toLowerCase())),
    [daftarArea, cariArea]
  );

  const totalData = meta?.total ?? data.length;
  const totalHalaman = Math.max(1, meta?.last_page ?? Math.ceil(totalData / perPage));
  const halaman = Math.min(page, totalHalaman);
  const mulai = (halaman - 1) * perPage;
  const baris = data;
  const adaFilter = cari !== "" || areaId !== undefined || status !== "semua";

  const ubah = <T,>(setter: (v: T) => void) => (v: T) => {
    setter(v);
    setPage(1);
  };
  const reset = () => {
    setCari("");
    setAreaId(undefined);
    setCariArea("");
    setStatus("semua");
    setPage(1);
  };
  const pilihArea = (a?: { id: number; nama_blc: string }) => {
    setAreaId(a?.id);
    setCariArea(a?.nama_blc ?? "");
    setBukaArea(false);
    setPage(1);
  };

  const handleToggleValidasi = async (p: Peserta) => {
    try {
      await validasiPeserta(p.id, !p.tervalidasi);
      await fetchData();
      showNotification({
        type: "success",
        title: p.tervalidasi ? "Validasi dibatalkan" : "Peserta tervalidasi",
        message: p.tervalidasi ? "Validasi peserta dibatalkan." : "Peserta berhasil divalidasi.",
      });
    } catch (e) {
      showNotification({
        type: "error",
        title: "Validasi gagal diubah",
        message: e instanceof Error ? e.message : "Gagal mengubah validasi",
      });
    }
  };

  const handleTolak = async (p: Peserta) => {
    if (!await konfirmasi({ judul: "Tolak sebagai peserta BLC?", pesan: `${p.nama} tidak akan menjadi peserta BLC. Status bisa diubah lagi lewat tombol Validasi.`, jenis: "hapus" })) return;
    try {
      await setStatusPeserta(p.id, "ditolak");
      await fetchData();
      showNotification({ type: "success", title: "Peserta ditolak", message: `${p.nama} tidak menjadi peserta BLC.` });
    } catch (e) {
      showNotification({
        type: "error",
        title: "Gagal menolak peserta",
        message: e instanceof Error ? e.message : "Gagal mengubah status peserta",
      });
    }
  };

  const handleHapus = async (p: Peserta) => {
    if (!await konfirmasi({ judul: "Hapus peserta?", pesan: `Data ${p.nama} akan dihapus dari daftar peserta.`, jenis: "hapus" })) return;
    try {
      await deletePeserta(p.id);
      await fetchData();
      showNotification({ type: "success", title: "Peserta dihapus", message: `${p.nama} berhasil dihapus.` });
    } catch (e) {
      showNotification({
        type: "error",
        title: "Peserta gagal dihapus",
        message: e instanceof Error ? e.message : "Gagal menghapus peserta",
      });
    }
  };

  const statistik: {
    kunci: StatusFilter;
    label: string;
    nilai: number;
    icon: LucideIcon;
    warna: string;
    aktif: string;
  }[] = [
    {
      kunci: "semua",
      label: "Semua peserta",
      nilai: statistikApi.semua,
      icon: Users,
      warna: "bg-orange-100 text-orange-600",
      aktif: "border-orange-400 ring-4 ring-orange-200/60",
    },
    {
      kunci: "valid",
      label: "Tervalidasi",
      nilai: statistikApi.tervalidasi,
      icon: BadgeCheck,
      warna: "bg-emerald-100 text-emerald-600",
      aktif: "border-emerald-400 ring-4 ring-emerald-200/60",
    },
    {
      kunci: "non",
      label: "Belum validasi",
      nilai: statistikApi.belum,
      icon: CircleDashed,
      warna: "bg-slate-100 text-slate-500",
      aktif: "border-slate-400 ring-4 ring-slate-200",
    },
  ];

  return (
    <>
      <HeaderHalaman icon={Users} judul="Daftar peserta" deskripsi="Kelola data peserta dan pantau status validasinya." />

      <div className="row g-5 g-xl-6 mb-6">
        {statistik.map(({ kunci, label, nilai, icon: Icon, warna, aktif }) => (
          <div className="col-sm-4" key={kunci}>
            <button type="button" onClick={() => ubah(setStatus)(kunci)} aria-pressed={status === kunci}
              className={`card card-body flex-row align-items-center gap-4 w-100 text-start border border-2 ${status === kunci ? aktif : "border-gray-200"}`}>
              <span className="symbol symbol-50px">
                <span className={`symbol-label ${warna}`}><Icon size={24} /></span>
              </span>
              <span className="d-flex flex-column">
                <span className="fs-2x fw-bold text-gray-900 lh-1">{nilai}</span>
                <span className="fs-7 text-gray-500 mt-1">{label}</span>
              </span>
            </button>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="card-header border-0 pt-6">
          <div className="card-title flex-wrap gap-3">
            <div className="d-flex align-items-center position-relative my-1">
              <Search size={18} className="position-absolute ms-5 text-gray-500" style={{ pointerEvents: "none" }} />
              <input type="search" value={cari} onChange={(e) => ubah(setCari)(e.target.value)}
                placeholder="Cari nama atau NIK peserta" aria-label="Cari nama atau NIK peserta"
                className="form-control form-control-solid w-250px ps-14" />
            </div>

            <div className="relative w-full sm:w-56">
              <MapPin
                className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-orange-400"
                size={18}
              />
              <input
                type="text"
                value={cariArea}
                onChange={(e) => {
                  setCariArea(e.target.value);
                  setAreaId(undefined);
                  setPage(1);
                  setBukaArea(true);
                }}
                onFocus={() => setBukaArea(true)}
                onBlur={() => setBukaArea(false)}
                placeholder="Cari area BLC"
                aria-label="Cari area BLC"
                className="w-full rounded-xl border border-orange-100 bg-orange-50/40 py-2.5 pl-10 pr-9 text-sm outline-none transition placeholder:text-slate-400 hover:border-orange-300 focus:border-orange-400 focus:bg-white focus:ring-4 focus:ring-orange-200/60"
              />
              {cariArea && (
                <button
                  type="button"
                  aria-label="Hapus area"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    pilihArea();
                  }}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-1 text-slate-400 hover:bg-orange-100 hover:text-orange-600"
                >
                  <X size={14} />
                </button>
              )}
              {bukaArea && (
                <ul className="absolute z-20 mt-1.5 max-h-56 w-full overflow-auto rounded-xl border border-orange-100 bg-white py-1 shadow-xl shadow-orange-200/50">
                  <li>
                    <button
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        pilihArea();
                      }}
                      className="flex w-full items-center justify-between px-3 py-2 text-left text-sm text-slate-600 hover:bg-orange-50"
                    >
                      Semua area
                    </button>
                  </li>
                  {saranArea.map((a) => (
                    <li key={a.id}>
                      <button
                        type="button"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          pilihArea(a);
                        }}
                        className={`flex w-full items-center justify-between px-3 py-2 text-left text-sm hover:bg-orange-50 ${
                          areaId === a.id ? "font-medium text-orange-700" : "text-slate-700"
                        }`}
                      >
                        {a.nama_blc}
                      </button>
                    </li>
                  ))}
                  {saranArea.length === 0 && (
                    <li className="px-3 py-2 text-sm text-slate-400">Area tidak ditemukan</li>
                  )}
                </ul>
              )}
            </div>
          </div>

          <div className="card-toolbar flex-wrap gap-3">
            <div className="btn-group" role="group" aria-label="Pilih tampilan">
              {([["tabel", LayoutList, "Tabel"], ["kartu", LayoutGrid, "Kartu"]] as const).map(([k, Icon, label]) => (
                <button key={k} type="button" onClick={() => setTampilan(k)} aria-pressed={tampilan === k}
                  className={`btn btn-sm d-inline-flex align-items-center gap-2 ${tampilan === k ? "btn-primary" : "btn-light"}`}>
                  <Icon size={16} /> {label}
                </button>
              ))}
            </div>

            {adaFilter && (
              <button type="button" onClick={reset} className="btn btn-sm btn-light d-inline-flex align-items-center gap-1">
                <X size={16} /> Reset
              </button>
            )}

            <Link href="/instruktur/daftar_peserta/tambah_peserta" className="btn btn-sm btn-primary d-inline-flex align-items-center gap-2">
              <Plus size={18} /> Tambah peserta
            </Link>
          </div>
        </div>

        <div className="card-body py-4" aria-busy={loading}>
          {loading ? (
            <div className="instruktur-loading" role="status">
              <span className="instruktur-spinner" aria-hidden="true" />
              <span className="fw-semibold text-gray-800">Memuat data peserta…</span>
            </div>
          ) : baris.length === 0 ? (
            <div className="d-flex flex-column align-items-center gap-3 text-center py-15">
              <span className="symbol symbol-80px symbol-circle">
                <span className="symbol-label bg-light-primary text-primary"><SearchX size={32} /></span>
              </span>
              <p className="fs-5 fw-bold text-gray-900 mb-0">Tidak ada peserta yang cocok</p>
              <p className="fs-7 text-gray-500 mb-0">Ubah kata kunci atau reset filter untuk melihat semua peserta.</p>
              {adaFilter && <button type="button" onClick={reset} className="btn btn-sm btn-primary mt-2">Reset filter</button>}
            </div>
          ) : tampilan === "tabel" ? (
            <div className="table-responsive instruktur-peserta-table-wrap">
              <table className="table align-middle instruktur-peserta-table">
                <thead>
                  <tr>
                    <th scope="col" style={{ width: "24%" }}>Peserta</th>
                    <th scope="col" style={{ width: "18%" }}>NIK</th>
                    <th scope="col" style={{ width: "16%" }}>BLC</th>
                    <th scope="col" style={{ width: 82 }} className="text-center">L/P</th>
                    <th scope="col" style={{ width: "18%" }} className="text-center">Status</th>
                    <th scope="col" style={{ width: 225 }} className="text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {baris.map((p) => (
                    <tr key={p.id}>
                      <td>
                        <span className="fw-bold text-gray-900">{p.nama}</span>
                      </td>
                      <td>
                        <span className="instruktur-peserta-nik">{p.nik}</span>
                      </td>
                      <td>
                        <span className="d-inline-flex align-items-center gap-2 text-gray-700 fw-semibold">
                          <MapPin size={14} className="text-primary flex-shrink-0" />
                          <span>{p.blc}</span>
                        </span>
                      </td>
                      <td className="text-center"><JenisKelamin jk={p.jk} /></td>
                      <td className="text-center"><StatusBadge ok={p.tervalidasi} status={p.status} /></td>
                      <td><Aksi p={p} onValidasi={() => void handleToggleValidasi(p)} onTolak={() => void handleTolak(p)} onHapus={() => handleHapus(p)} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="row g-5">
              {baris.map((p) => (
                <div className="col-md-6 col-xl-4" key={p.id}>
                  <article className="card card-bordered h-100">
                    <div className="card-body">
                      <div className="d-flex align-items-center gap-3">
                        <Avatar nama={p.nama} besar />
                        <div className="min-w-0">
                          <h3 className="fs-5 fw-bold text-gray-900 mb-1 text-truncate">{p.nama}</h3>
                          <p className="d-flex align-items-center gap-1 fs-8 text-gray-500 mb-0"><Fingerprint size={13} /> {p.nik}</p>
                        </div>
                      </div>
                      <div className="d-flex flex-wrap align-items-center gap-2 mt-5">
                        <span className="badge badge-light d-inline-flex align-items-center gap-1 fs-8 py-2 px-3">
                          <MapPin size={13} className="text-primary" />{p.blc}
                        </span>
                        <JenisKelamin jk={p.jk} panjang />
                        <StatusBadge ok={p.tervalidasi} status={p.status} />
                      </div>
                    </div>
                    <div className="card-footer py-3">
                      <Aksi p={p} onValidasi={() => void handleToggleValidasi(p)} onTolak={() => void handleTolak(p)} onHapus={() => handleHapus(p)} />
                    </div>
                  </article>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card-footer d-flex flex-wrap align-items-center justify-content-between gap-3">
          <div className="d-flex align-items-center gap-2 fs-7 text-gray-600">
            <span>Tampilkan</span>
            <select value={perPage} onChange={(e) => ubah(setPerPage)(Number(e.target.value))} aria-label="Jumlah baris per halaman"
              className="form-select form-select-sm form-select-solid w-75px">
              {[10, 25, 50].map((n) => <option key={n}>{n}</option>)}
            </select>
            <span>baris, {totalData === 0 ? 0 : mulai + 1}–{Math.min(mulai + perPage, totalData)} dari {totalData}</span>
          </div>
          <div className="d-flex align-items-center gap-2 fs-7 text-gray-600">
            <button type="button" onClick={() => setPage(halaman - 1)} disabled={loading || halaman <= 1} aria-label="Halaman sebelumnya"
              className="btn btn-icon btn-sm btn-light"><ChevronLeft size={18} /></button>
            <span>{halaman} / {totalHalaman}</span>
            <button type="button" onClick={() => setPage(halaman + 1)} disabled={loading || halaman >= totalHalaman} aria-label="Halaman berikutnya"
              className="btn btn-icon btn-sm btn-light"><ChevronRight size={18} /></button>
          </div>
        </div>
      </div>
    </>
  );
}
