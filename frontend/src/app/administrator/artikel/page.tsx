"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import AdminModalPortal from "../components/AdminModalPortal";
import { useAdminAction } from "../components/AdminActionDialog";
import {
  AlertTriangle,
  Bold,
  Check,
  Eye,
  EyeOff,
  ImagePlus,
  Italic,
  Link2,
  List,
  ListOrdered,
  Pencil,
  Plus,
  Redo,
  Search,
  Table2,
  Tags,
  Trash2,
  Underline,
  Undo,
  Upload,
  X,
} from "lucide-react";
import {
  BATAS_RINGKASAN,
  ambilArtikelAdmin,
  ambilKategori,
  formatTanggal,
  hapusArtikel,
  hapusKategori,
  sekarang,
  simpanArtikel,
  simpanKategori,
  toggleAktifArtikel,
  type Artikel,
  type Kategori,
  type StatusArtikel,
} from "./data";

const BARIS = 10;
const inputClass =
  "w-full min-w-0 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-violet-500 focus:ring-2 focus:ring-violet-100";
const teksBiasa = (html: string) =>
  html
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();

export default function HalamanArtikel() {
  const { mintaAksi, dialogAksi } = useAdminAction();
  const [artikel, setArtikel] = useState<Artikel[]>([]);
  const [kategori, setKategori] = useState<Kategori[]>([]);
  const [memuat, setMemuat] = useState(true);
  const [dariCache, setDariCache] = useState(false);
  const [mengubahStatusId, setMengubahStatusId] = useState<number | null>(null);
  const [notifikasi, setNotifikasi] = useState<{ tipe: "sukses" | "galat"; pesan: string } | null>(null);

  const [tab, setTab] = useState<"semua" | StatusArtikel>("semua");
  const [filterKat, setFilterKat] = useState<number | "">("");
  const [cari, setCari] = useState("");
  const [halaman, setHalaman] = useState(1);

  // Modal Tambah / Ubah Artikel
  const [modal, setModal] = useState<{ id?: number } | null>(null);
  const [judul, setJudul] = useState("");
  const [kategoriIds, setKategoriIds] = useState<number[]>([]);
  const [ringkasan, setRingkasan] = useState("");
  const [isi, setIsi] = useState("");
  const [penulis, setPenulis] = useState("Super Admin");
  const [dipublikasi, setDipublikasi] = useState("");
  const [status, setStatus] = useState<StatusArtikel>("aktif");
  const [foto, setFoto] = useState<string | null>(null);
  const [fileGambar, setFileGambar] = useState<File | null>(null);
  const [hapusGambar, setHapusGambar] = useState(false);
  const [galat, setGalat] = useState("");
  const [menyimpan, setMenyimpan] = useState(false);

  // Modal Preview Artikel
  const [previewData, setPreviewData] = useState<{
    judul: string;
    kategoriNames: string;
    penulis: string;
    tanggal: string | null;
    foto: string | null;
    isi: string;
  } | null>(null);

  // Modal Kelola Kategori
  const [modalKat, setModalKat] = useState(false);
  const [editKat, setEditKat] = useState<number | null>(null);
  const [namaKat, setNamaKat] = useState("");
  const [galatKat, setGalatKat] = useState("");
  const [menyimpanKat, setMenyimpanKat] = useState(false);

  const editorRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const objectUrlRef = useRef<string | null>(null);

  useEffect(() => {
    Promise.all([ambilArtikelAdmin(), ambilKategori()])
      .then(([resArtikel, resKat]) => {
        setArtikel(resArtikel.data);
        setDariCache(resArtikel.dariCache);
        setKategori(resKat);
      })
      .finally(() => setMemuat(false));
  }, []);

  // Isi ulang konten editor hanya saat modal dibuka/berganti artikel agar kursor tidak loncat saat mengetik.
  useEffect(() => {
    if (modal && editorRef.current) {
      editorRef.current.innerHTML = isi;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [modal]);

  useEffect(() => {
    return () => {
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
      }
    };
  }, []);

  function tampilkanNotifikasi(tipe: "sukses" | "galat", pesan: string) {
    setNotifikasi({ tipe, pesan });
    window.setTimeout(() => {
      setNotifikasi((curr) => (curr?.pesan === pesan ? null : curr));
    }, 4000);
  }

  const daftarNamaKategori = useMemo(
    () => (ids: number[]) =>
      ids
        .map((id) => kategori.find((k) => k.id === id)?.nama)
        .filter((n): n is string => Boolean(n)),
    [kategori]
  );

  const jumlahPerKategori = (id: number) =>
    artikel.filter((a) => a.kategoriIds.includes(id)).length;

  const hasil = useMemo(() => {
    const q = cari.trim().toLowerCase();
    return artikel
      .filter(
        (a) =>
          (tab === "semua" || a.status === tab) &&
          (filterKat === "" || a.kategoriIds.includes(filterKat)) &&
          (!q ||
            a.judul.toLowerCase().includes(q) ||
            a.ringkasan.toLowerCase().includes(q) ||
            a.penulis.toLowerCase().includes(q))
      )
      .sort((a, b) => (b.dipublikasi ?? b.diubah).localeCompare(a.dipublikasi ?? a.diubah));
  }, [artikel, tab, filterKat, cari]);

  const totalHalaman = Math.max(1, Math.ceil(hasil.length / BARIS));
  const halamanAman = Math.min(halaman, totalHalaman);
  const awal = (halamanAman - 1) * BARIS;
  const tampil = hasil.slice(awal, awal + BARIS);

  function resetPreviewUrl() {
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
  }

  function bukaTambah() {
    resetPreviewUrl();
    setJudul("");
    setKategoriIds(kategori[0] ? [kategori[0].id] : []);
    setRingkasan("");
    setIsi("");
    setPenulis("Super Admin");
    setDipublikasi(sekarang());
    setStatus("aktif");
    setFoto(null);
    setFileGambar(null);
    setHapusGambar(false);
    setGalat("");
    setModal({});
  }

  function bukaUbah(a: Artikel) {
    resetPreviewUrl();
    setJudul(a.judul);
    setKategoriIds(a.kategoriIds);
    setRingkasan(a.ringkasan);
    setIsi(a.isi);
    setPenulis(a.penulis || "Super Admin");
    setDipublikasi(a.dipublikasi ?? "");
    setStatus(a.status);
    setFoto(a.foto);
    setFileGambar(null);
    setHapusGambar(false);
    setGalat("");
    setModal({ id: a.id });
  }

  function formatEditor(perintah: string, nilai?: string) {
    editorRef.current?.focus();
    document.execCommand(perintah, false, nilai);
    setIsi(editorRef.current?.innerHTML ?? "");
  }

  function tambahLink() {
    const url = window.prompt("Masukkan URL tautan (https://...):");
    if (url) formatEditor("createLink", url);
  }

  function tambahGambarNarasi() {
    const url = window.prompt("Masukkan URL gambar:");
    if (url) formatEditor("insertImage", url);
  }

  function tambahTabel() {
    const html =
      '<table border="1" style="border-collapse:collapse;width:100%"><tbody><tr><td>&nbsp;</td><td>&nbsp;</td></tr><tr><td>&nbsp;</td><td>&nbsp;</td></tr></tbody></table><p></p>';
    formatEditor("insertHTML", html);
  }

  function pilihFoto(file?: File) {
    if (!file) return;
    if (!/^image\/(jpeg|png|gif|webp)$/.test(file.type)) {
      setGalat("Foto harus berformat JPEG, PNG, GIF, atau WebP.");
      return;
    }
    if (file.size > 4 * 1024 * 1024) {
      setGalat("Ukuran foto maksimal 4 MB.");
      return;
    }
    resetPreviewUrl();
    const url = URL.createObjectURL(file);
    objectUrlRef.current = url;
    setGalat("");
    setFileGambar(file);
    setHapusGambar(false);
    setFoto(url);
  }

  function handleHapusFoto() {
    resetPreviewUrl();
    setFoto(null);
    setFileGambar(null);
    setHapusGambar(true);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  async function handleSimpan() {
    const html = editorRef.current?.innerHTML ?? isi;
    const teksNarasi = teksBiasa(html);
    if (!judul.trim()) return setGalat("Judul artikel wajib diisi.");
    if (!kategoriIds.length) return setGalat("Pilih minimal satu kategori artikel.");
    if (!teksNarasi) return setGalat("Narasi artikel wajib diisi.");

    const ringkasanFinal = (ringkasan.trim() || teksNarasi).slice(0, BATAS_RINGKASAN);

    setMenyimpan(true);
    setGalat("");
    try {
      const hasilSimpan = await simpanArtikel(
        {
          judul: judul.trim(),
          kategoriId: kategoriIds[0],
          kategoriIds,
          ringkasan: ringkasanFinal,
          isi: html,
          foto,
          fileGambar,
          hapusGambar,
          penulis: penulis.trim() || "Super Admin",
          status,
          dipublikasi: dipublikasi || null,
        },
        modal?.id
      );
      setArtikel((lama) =>
        modal?.id ? lama.map((a) => (a.id === modal.id ? hasilSimpan : a)) : [hasilSimpan, ...lama]
      );
      setModal(null);
      resetPreviewUrl();
      tampilkanNotifikasi(
        "sukses",
        modal?.id ? "Artikel berhasil diperbarui." : "Artikel baru berhasil ditambahkan."
      );
    } catch (e) {
      setGalat(e instanceof Error ? e.message : "Gagal menyimpan artikel.");
    } finally {
      setMenyimpan(false);
    }
  }

  function handleHapus(a: Artikel) {
    mintaAksi({
      judul: "Hapus artikel?",
      deskripsi: `Artikel "${a.judul}" akan dihapus.`,
      tombol: "Ya, Hapus",
      judulBerhasil: "Artikel berhasil dihapus",
      jalankan: async () => {
        const hasil = await hapusArtikel(a.id);
        setArtikel((lama) => lama.filter((x) => x.id !== a.id));
        return hasil === "lokal"
          ? { lokal: true, pesan: "Penghapusan di server tidak dapat dipastikan. Perubahan hanya diterapkan ke cache lokal." }
          : { pesan: `Artikel "${a.judul}" telah dihapus.` };
      },
    });
  }

  async function handleToggleStatus(a: Artikel) {
    const statusBaru: StatusArtikel = a.status === "aktif" ? "nonaktif" : "aktif";
    setMengubahStatusId(a.id);
    try {
      const hasilSimpan = await toggleAktifArtikel(a.id, statusBaru);
      setArtikel((lama) => lama.map((item) => (item.id === a.id ? hasilSimpan : item)));
      tampilkanNotifikasi(
        "sukses",
        `Artikel "${a.judul}" diubah menjadi ${statusBaru === "aktif" ? "Aktif" : "Nonaktif"}.`
      );
    } catch (e) {
      tampilkanNotifikasi("galat", e instanceof Error ? e.message : "Gagal mengubah status artikel.");
    } finally {
      setMengubahStatusId(null);
    }
  }

  async function handleSimpanKategori() {
    const nama = namaKat.trim();
    if (!nama) return setGalatKat("Nama kategori wajib diisi.");
    if (kategori.some((k) => k.nama.toLowerCase() === nama.toLowerCase() && k.id !== editKat)) {
      return setGalatKat("Nama kategori sudah ada.");
    }

    setMenyimpanKat(true);
    setGalatKat("");
    try {
      const hasilSimpan = await simpanKategori(nama, editKat ?? undefined);
      setKategori((lama) =>
        editKat ? lama.map((k) => (k.id === editKat ? hasilSimpan : k)) : [...lama, hasilSimpan]
      );
      setNamaKat("");
      setEditKat(null);
    } catch (e) {
      setGalatKat(e instanceof Error ? e.message : "Gagal menyimpan kategori.");
    } finally {
      setMenyimpanKat(false);
    }
  }

  function handleHapusKategori(k: Kategori) {
    const jumlah = jumlahPerKategori(k.id);
    if (jumlah > 0) {
      setGalatKat(`Kategori "${k.nama}" masih digunakan oleh ${jumlah} artikel.`);
      return;
    }
    setGalatKat("");
    mintaAksi({
      judul: "Hapus kategori?",
      deskripsi: `Kategori "${k.nama}" akan dihapus.`,
      tombol: "Ya, Hapus",
      judulBerhasil: "Kategori berhasil dihapus",
      jalankan: async () => {
        const hasil = await hapusKategori(k.id);
        setKategori((lama) => lama.filter((x) => x.id !== k.id));
        setKategoriIds((lama) => lama.filter((id) => id !== k.id));
        if (filterKat === k.id) setFilterKat("");
        return hasil === "lokal"
          ? { lokal: true, pesan: "Penghapusan di server tidak dapat dipastikan. Perubahan hanya diterapkan ke cache lokal." }
          : { pesan: `Kategori "${k.nama}" telah dihapus.` };
      },
    });
  }

  const tabStatus = [
    { kode: "semua" as const, label: "Semua", jumlah: artikel.length },
    { kode: "aktif" as const, label: "Aktif", jumlah: artikel.filter((a) => a.status === "aktif").length },
    { kode: "nonaktif" as const, label: "Nonaktif", jumlah: artikel.filter((a) => a.status === "nonaktif").length },
  ];

  const jumlahKata = useMemo(() => {
    const t = teksBiasa(isi);
    return t ? t.split(/\s+/).length : 0;
  }, [isi]);

  return (
    <div className="space-y-5">
      {dariCache && (
        <div className="flex items-center gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
          <AlertTriangle size={18} className="shrink-0 text-amber-600" />
          <span>
            Koneksi ke server sedang tidak tersedia. Data yang ditampilkan berasal dari cache browser lokal.
          </span>
        </div>
      )}

      {notifikasi && (
        <div
          className={`flex items-center justify-between rounded-2xl border px-4 py-3 text-sm font-medium ${
            notifikasi.tipe === "sukses"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          <span>{notifikasi.pesan}</span>
          <button
            type="button"
            onClick={() => setNotifikasi(null)}
            className="rounded-lg p-1 hover:bg-black/5"
          >
            <X size={15} />
          </button>
        </div>
      )}

      <section className="card rounded-2xl border border-slate-200 bg-white shadow-sm">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-6 py-5">
          <div>
            <h2 className="text-lg font-semibold text-slate-800">Pengelolaan Artikel</h2>
            <p className="text-sm text-slate-500">Kelola artikel berita, pelatihan, dan kategori website</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setModalKat(true);
                setEditKat(null);
                setNamaKat("");
                setGalatKat("");
              }}
              className="flex shrink-0 items-center gap-2 rounded-xl border border-violet-200 bg-white px-4 py-2.5 text-sm font-medium text-violet-700 transition hover:bg-violet-50"
            >
              <Tags size={16} />
              Kelola Kategori
            </button>
            <button
              type="button"
              onClick={bukaTambah}
              className="flex shrink-0 items-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-violet-700"
            >
              <Plus size={16} />
              Tambah Artikel
            </button>
          </div>
        </div>

        {/* Filter & Search Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-6 py-4">
          <div className="flex flex-wrap gap-2">
            {tabStatus.map((t) => (
              <button
                key={t.kode}
                type="button"
                onClick={() => {
                  setTab(t.kode);
                  setHalaman(1);
                }}
                className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
                  tab === t.kode
                    ? "bg-violet-600 text-white shadow-sm"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                {t.label} ({t.jumlah})
              </button>
            ))}
          </div>

          <div className="grid w-full min-w-0 gap-2 sm:w-auto sm:grid-cols-[minmax(230px,1fr)_auto]">
            <div className="relative min-w-0">
              <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                value={cari}
                onChange={(e) => {
                  setCari(e.target.value);
                  setHalaman(1);
                }}
                placeholder="Cari judul atau penulis..."
                className={`${inputClass} pl-10`}
              />
            </div>
            <select
              value={filterKat}
              onChange={(e) => {
                setFilterKat(e.target.value ? Number(e.target.value) : "");
                setHalaman(1);
              }}
              className={`${inputClass} sm:w-48`}
            >
              <option value="">Semua kategori</option>
              {kategori.map((k) => (
                <option key={k.id} value={k.id}>
                  {k.nama}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Tabel Artikel */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[960px] text-left text-sm">
            <thead>
              <tr className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                <th className="w-12 px-4 py-3.5">No</th>
                <th className="px-4 py-3.5">Artikel</th>
                <th className="px-4 py-3.5">Kategori</th>
                <th className="px-4 py-3.5">Penulis</th>
                <th className="px-4 py-3.5">Status</th>
                <th className="px-4 py-3.5">Dipublikasikan</th>
                <th className="px-6 py-3.5 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {memuat ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    Memuat data artikel...
                  </td>
                </tr>
              ) : tampil.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    Tidak ada artikel yang sesuai filter.
                  </td>
                </tr>
              ) : (
                tampil.map((a, i) => {
                  const namaKat = daftarNamaKategori(a.kategoriIds);
                  const sedangToggle = mengubahStatusId === a.id;
                  return (
                    <tr key={a.id} className="transition hover:bg-slate-50/80">
                      <td className="px-4 py-3.5 text-slate-400">{awal + i + 1}</td>
                      <td className="max-w-md px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          {a.foto ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={a.foto}
                              alt={a.judul}
                              className="h-11 w-14 shrink-0 rounded-lg border border-slate-200 object-cover"
                            />
                          ) : (
                            <div className="flex h-11 w-14 shrink-0 items-center justify-center rounded-lg border border-dashed border-slate-200 bg-slate-50 text-[10px] font-medium text-slate-400">
                              No Foto
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-slate-800">{a.judul}</p>
                            <p className="truncate text-xs text-slate-500">
                              {a.ringkasan || teksBiasa(a.isi).slice(0, 80) || "-"}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex flex-wrap gap-1.5">
                          {namaKat.length > 0 ? (
                            namaKat.map((nama) => (
                              <span
                                key={nama}
                                className="rounded-full bg-violet-50 px-2.5 py-0.5 text-xs font-medium text-violet-700"
                              >
                                {nama}
                              </span>
                            ))
                          ) : (
                            <span className="text-xs text-slate-400">Tanpa kategori</span>
                          )}
                        </div>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-slate-600">{a.penulis}</td>
                      <td className="whitespace-nowrap px-4 py-3.5">
                        <button
                          type="button"
                          disabled={sedangToggle}
                          onClick={() => handleToggleStatus(a)}
                          title="Klik untuk mengubah status aktif/nonaktif"
                          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition disabled:opacity-50 ${
                            a.status === "aktif"
                              ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                              : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                          }`}
                        >
                          {a.status === "aktif" ? <Eye size={13} /> : <EyeOff size={13} />}
                          {sedangToggle ? "Menyimpan..." : a.status === "aktif" ? "Aktif" : "Nonaktif"}
                        </button>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3.5 text-slate-600">
                        {a.dipublikasi ? formatTanggal(a.dipublikasi) : "-"}
                      </td>
                      <td className="whitespace-nowrap px-6 py-3.5">
                        <div className="flex justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              setPreviewData({
                                judul: a.judul,
                                kategoriNames: namaKat.join(", ") || "Tanpa kategori",
                                penulis: a.penulis,
                                tanggal: a.dipublikasi,
                                foto: a.foto,
                                isi: a.isi,
                              })
                            }
                            title="Preview artikel"
                            className="rounded-lg border border-slate-200 bg-white p-2 text-slate-600 transition hover:bg-slate-100"
                          >
                            <Eye size={15} />
                          </button>
                          <button
                            type="button"
                            onClick={() => bukaUbah(a)}
                            title="Ubah artikel"
                            className="rounded-lg bg-amber-50 p-2 text-amber-700 transition hover:bg-amber-100"
                          >
                            <Pencil size={15} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleHapus(a)}
                            title="Hapus artikel"
                            className="rounded-lg bg-red-50 p-2 text-red-600 transition hover:bg-red-100"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-6 py-4 text-sm text-slate-500">
          <span>
            Menampilkan {hasil.length ? awal + 1 : 0}–{Math.min(awal + BARIS, hasil.length)} dari {hasil.length} artikel
          </span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              disabled={halamanAman === 1}
              onClick={() => setHalaman(halamanAman - 1)}
              className="rounded-lg px-3 py-1.5 font-medium transition hover:bg-slate-100 disabled:opacity-40"
            >
              Sebelumnya
            </button>
            <span className="px-3 py-1.5 font-medium text-slate-700">
              {halamanAman} / {totalHalaman}
            </span>
            <button
              type="button"
              disabled={halamanAman === totalHalaman}
              onClick={() => setHalaman(halamanAman + 1)}
              className="rounded-lg px-3 py-1.5 font-medium transition hover:bg-slate-100 disabled:opacity-40"
            >
              Berikutnya
            </button>
          </div>
        </div>
      </section>

      {/* ==================================================
          MODAL TAMBAH / UBAH ARTIKEL
      ================================================== */}
      {modal && (
        <AdminModalPortal>
        <div className="fixed inset-0 z-[1055] flex items-center justify-center bg-slate-900/50 p-3 backdrop-blur-sm sm:p-5">
          <div role="dialog" aria-modal="true" aria-labelledby="artikel-modal-title" className="flex max-h-[calc(100dvh-2rem)] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex shrink-0 items-center justify-between border-b border-slate-100 px-6 py-4">
              <div>
                <h3 id="artikel-modal-title" className="text-base font-semibold text-slate-800">
                  {modal.id ? "Ubah Artikel" : "Tambah Artikel Baru"}
                </h3>
                <p className="text-xs text-slate-500">
                  Lengkapi detail artikel, pilih satu atau lebih kategori, lalu simpan.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModal(null)}
                aria-label="Tutup modal"
                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600"
              >
                <X size={18} />
              </button>
            </div>

            <div className="min-h-0 flex-1 space-y-5 overflow-y-auto p-6">
              {/* Judul */}
              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-slate-700">
                  Judul Artikel <span className="text-red-500">*</span>
                </label>
                <input
                  value={judul}
                  onChange={(e) => setJudul(e.target.value)}
                  className={inputClass}
                  placeholder="Contoh: Pelatihan Literasi Digital untuk Pelajar Surabaya"
                />
              </div>

              {/* Metadata Grid: Penulis, Tanggal Publikasi, Status */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-slate-700">Penulis</label>
                  <input
                    value={penulis}
                    onChange={(e) => setPenulis(e.target.value)}
                    className={inputClass}
                    placeholder="Nama penulis"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-slate-700">Tanggal Publikasi</label>
                  <input
                    type="date"
                    value={dipublikasi}
                    onChange={(e) => setDipublikasi(e.target.value)}
                    className={inputClass}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-sm font-medium text-slate-700">Status Publikasi</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as StatusArtikel)}
                    className={inputClass}
                  >
                    <option value="aktif">Aktif (Tampil di Website)</option>
                    <option value="nonaktif">Nonaktif (Draft)</option>
                  </select>
                </div>
              </div>

              {/* Kategori (Multi-select Pill Checkboxes) */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium text-slate-700">
                    Kategori Artikel <span className="text-red-500">*</span>
                    <span className="ml-1.5 text-xs font-normal text-slate-400">
                      (bisa pilih lebih dari 1)
                    </span>
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setModalKat(true);
                      setEditKat(null);
                      setNamaKat("");
                      setGalatKat("");
                    }}
                    className="text-xs font-semibold text-violet-600 hover:text-violet-700"
                  >
                    + Kelola Kategori
                  </button>
                </div>

                {kategori.length === 0 ? (
                  <p className="rounded-xl border border-dashed border-slate-200 p-3 text-sm text-slate-400">
                    Belum ada kategori. Klik &ldquo;+ Kelola Kategori&rdquo; untuk menambah kategori baru.
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {kategori.map((k) => {
                      const dipilih = kategoriIds.includes(k.id);
                      return (
                        <button
                          key={k.id}
                          type="button"
                          onClick={() =>
                            setKategoriIds((old) =>
                              dipilih ? old.filter((id) => id !== k.id) : [...old, k.id]
                            )
                          }
                          className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-sm font-medium transition ${
                            dipilih
                              ? "border-violet-500 bg-violet-50 text-violet-700 shadow-sm"
                              : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50"
                          }`}
                        >
                          <span
                            className={`flex h-4 w-4 items-center justify-center rounded border text-[10px] ${
                              dipilih
                                ? "border-violet-600 bg-violet-600 text-white"
                                : "border-slate-300 bg-white"
                            }`}
                          >
                            {dipilih && <Check size={11} strokeWidth={3} />}
                          </span>
                          {k.nama}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Ringkasan */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium text-slate-700">
                    Ringkasan Singkat
                    <span className="ml-1.5 text-xs font-normal text-slate-400">(opsional)</span>
                  </label>
                  <span className="text-xs text-slate-400">
                    {ringkasan.length}/{BATAS_RINGKASAN} karakter
                  </span>
                </div>
                <textarea
                  rows={2}
                  maxLength={BATAS_RINGKASAN}
                  value={ringkasan}
                  onChange={(e) => setRingkasan(e.target.value)}
                  className={inputClass}
                  placeholder="Kosongkan agar otomatis diambil dari awal narasi artikel..."
                />
              </div>

              {/* Foto Utama */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-700">Foto Utama Artikel</label>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/gif,image/webp"
                  onChange={(e) => pilihFoto(e.target.files?.[0])}
                  className="hidden"
                />

                {foto ? (
                  <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3 sm:flex-row sm:items-center">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={foto}
                      alt="Preview foto artikel"
                      className="h-32 w-48 shrink-0 rounded-lg border border-slate-200 bg-white object-cover"
                    />
                    <div className="min-w-0 flex-1 space-y-2">
                      <p className="truncate text-sm font-medium text-slate-700">
                        {fileGambar ? fileGambar.name : "Foto terpasang"}
                      </p>
                      <p className="text-xs text-slate-500">
                        {fileGambar
                          ? `${(fileGambar.size / 1024).toFixed(0)} KB · Siap diunggah ke server`
                          : "Format JPEG, PNG, GIF, atau WebP (maks. 4 MB)"}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
                        >
                          Ganti Foto
                        </button>
                        <button
                          type="button"
                          onClick={handleHapusFoto}
                          className="rounded-lg bg-red-50 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-100"
                        >
                          Hapus Foto
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-200 bg-slate-50/70 px-4 py-6 text-center transition hover:border-violet-300 hover:bg-violet-50/30"
                  >
                    <Upload size={22} className="text-slate-400" />
                    <div>
                      <p className="text-sm font-medium text-slate-700">Klik untuk unggah foto artikel</p>
                      <p className="text-xs text-slate-400">JPEG, PNG, GIF, atau WebP · Maksimal 4 MB</p>
                    </div>
                  </button>
                )}
              </div>

              {/* Narasi Rich Text Editor */}
              <div className="space-y-1.5">
                <label className="block text-sm font-medium text-slate-700">
                  Narasi Artikel <span className="text-red-500">*</span>
                </label>
                <div className="overflow-hidden rounded-xl border border-slate-200">
                  <div className="flex flex-wrap items-center gap-1 border-b border-slate-200 bg-slate-50 p-2">
                    {[
                      { label: "Tebal", icon: <Bold size={15} />, cmd: "bold" },
                      { label: "Miring", icon: <Italic size={15} />, cmd: "italic" },
                      { label: "Garis bawah", icon: <Underline size={15} />, cmd: "underline" },
                      { label: "Daftar poin", icon: <List size={15} />, cmd: "insertUnorderedList" },
                      { label: "Daftar angka", icon: <ListOrdered size={15} />, cmd: "insertOrderedList" },
                    ].map((b) => (
                      <button
                        key={b.cmd}
                        type="button"
                        title={b.label}
                        onClick={() => formatEditor(b.cmd)}
                        className="rounded-lg border border-slate-200 bg-white p-2 text-slate-700 transition hover:bg-violet-50 hover:text-violet-700"
                      >
                        {b.icon}
                      </button>
                    ))}
                    <span className="mx-1 h-5 border-l border-slate-200" />
                    <button
                      type="button"
                      title="Tambah tautan"
                      onClick={tambahLink}
                      className="rounded-lg border border-slate-200 bg-white p-2 text-slate-700 transition hover:bg-violet-50"
                    >
                      <Link2 size={15} />
                    </button>
                    <button
                      type="button"
                      title="Tambah gambar dari URL"
                      onClick={tambahGambarNarasi}
                      className="rounded-lg border border-slate-200 bg-white p-2 text-slate-700 transition hover:bg-violet-50"
                    >
                      <ImagePlus size={15} />
                    </button>
                    <button
                      type="button"
                      title="Tambah tabel 2x2"
                      onClick={tambahTabel}
                      className="rounded-lg border border-slate-200 bg-white p-2 text-slate-700 transition hover:bg-violet-50"
                    >
                      <Table2 size={15} />
                    </button>
                    <span className="mx-1 h-5 border-l border-slate-200" />
                    <button
                      type="button"
                      title="Undo"
                      onClick={() => formatEditor("undo")}
                      className="rounded-lg border border-slate-200 bg-white p-2 text-slate-700 transition hover:bg-violet-50"
                    >
                      <Undo size={15} />
                    </button>
                    <button
                      type="button"
                      title="Redo"
                      onClick={() => formatEditor("redo")}
                      className="rounded-lg border border-slate-200 bg-white p-2 text-slate-700 transition hover:bg-violet-50"
                    >
                      <Redo size={15} />
                    </button>
                  </div>

                  <div
                    ref={editorRef}
                    contentEditable
                    suppressContentEditableWarning
                    onInput={(e) => setIsi(e.currentTarget.innerHTML)}
                    className="min-h-[260px] max-h-[420px] overflow-y-auto bg-white p-4 text-sm leading-7 text-slate-800 outline-none [&_a]:text-violet-600 [&_a]:underline [&_img]:my-2 [&_img]:max-w-full [&_ol]:list-decimal [&_ol]:pl-5 [&_table]:my-3 [&_td]:border [&_td]:border-slate-300 [&_td]:p-2 [&_ul]:list-disc [&_ul]:pl-5"
                  />

                  <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50 px-3.5 py-2 text-xs text-slate-400">
                    <span>Tulis atau tempel isi artikel di atas</span>
                    <span>{jumlahKata} kata</span>
                  </div>
                </div>
              </div>

              {galat && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-600">
                  {galat}
                </div>
              )}
            </div>

            <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-slate-100 bg-slate-50 px-6 py-4">
              <button
                type="button"
                onClick={() =>
                  setPreviewData({
                    judul: judul || "Judul Artikel",
                    kategoriNames: daftarNamaKategori(kategoriIds).join(", ") || "Tanpa kategori",
                    penulis: penulis || "Super Admin",
                    tanggal: dipublikasi || (status === "aktif" ? sekarang() : null),
                    foto,
                    isi: editorRef.current?.innerHTML ?? isi,
                  })
                }
                className="flex items-center gap-2 rounded-xl border border-violet-200 bg-white px-4 py-2 text-sm font-medium text-violet-700 transition hover:bg-violet-50"
              >
                <Eye size={16} />
                Preview
              </button>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setModal(null)}
                  className="rounded-xl px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-200"
                >
                  Batal
                </button>
                <button
                  type="button"
                  disabled={menyimpan}
                  onClick={handleSimpan}
                  className="rounded-xl bg-violet-600 px-5 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-violet-700 disabled:opacity-60"
                >
                  {menyimpan ? "Menyimpan..." : "Simpan Artikel"}
                </button>
              </div>
            </div>
          </div>
        </div>
        </AdminModalPortal>
      )}

      {/* ==================================================
          MODAL PREVIEW ARTIKEL
      ================================================== */}
      {previewData && (
        <AdminModalPortal>
        <div className="fixed inset-0 z-[1070] flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm">
          <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex shrink-0 items-center justify-between border-b border-slate-100 px-6 py-4">
              <span className="font-semibold text-slate-800">Preview Artikel</span>
              <button
                type="button"
                onClick={() => setPreviewData(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X size={18} />
              </button>
            </div>
            <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-6">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span className="rounded-full bg-violet-50 px-2.5 py-1 font-medium text-violet-700">
                  {previewData.kategoriNames}
                </span>
                <span>·</span>
                <span>{previewData.penulis}</span>
                <span>·</span>
                <span>{previewData.tanggal ? formatTanggal(previewData.tanggal) : "Draft"}</span>
              </div>
              <h1 className="text-2xl font-bold text-slate-900">{previewData.judul}</h1>
              {previewData.foto && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={previewData.foto}
                  alt={previewData.judul}
                  className="max-h-80 w-full rounded-xl border border-slate-200 object-cover"
                />
              )}
              <div
                className="prose prose-slate max-w-none text-sm leading-7"
                dangerouslySetInnerHTML={{
                  __html: previewData.isi || "<p>Narasi artikel akan tampil di sini.</p>",
                }}
              />
            </div>
            <div className="shrink-0 border-t border-slate-100 bg-slate-50 px-6 py-3.5 text-right">
              <button
                type="button"
                onClick={() => setPreviewData(null)}
                className="rounded-xl bg-violet-600 px-4 py-2 text-sm font-medium text-white hover:bg-violet-700"
              >
                Tutup Preview
              </button>
            </div>
          </div>
        </div>
        </AdminModalPortal>
      )}

      {/* ==================================================
          MODAL KELOLA KATEGORI ARTIKEL
      ================================================== */}
      {modalKat && (
        <AdminModalPortal>
        <div className="fixed inset-0 z-[1060] flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
          <div className="flex max-h-[85vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex shrink-0 items-center justify-between border-b border-slate-100 px-6 py-4">
              <div>
                <h3 className="text-base font-semibold text-slate-800">Kelola Kategori Artikel</h3>
                <p className="text-xs text-slate-500">Tambah, ubah, atau hapus kategori artikel</p>
              </div>
              <button
                type="button"
                onClick={() => setModalKat(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X size={18} />
              </button>
            </div>

            <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-6">
              <div className="flex gap-2">
                <input
                  value={namaKat}
                  onChange={(e) => setNamaKat(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      void handleSimpanKategori();
                    }
                  }}
                  placeholder={editKat ? "Ubah nama kategori..." : "Nama kategori baru..."}
                  className={inputClass}
                />
                <button
                  type="button"
                  disabled={menyimpanKat}
                  onClick={handleSimpanKategori}
                  className="shrink-0 rounded-xl bg-violet-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-violet-700 disabled:opacity-60"
                >
                  {menyimpanKat ? "..." : editKat ? "Simpan" : "Tambah"}
                </button>
                {editKat && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditKat(null);
                      setNamaKat("");
                      setGalatKat("");
                    }}
                    className="shrink-0 rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-600 hover:bg-slate-50"
                  >
                    Batal
                  </button>
                )}
              </div>

              {galatKat && (
                <p className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-600">
                  {galatKat}
                </p>
              )}

              <div className="divide-y divide-slate-100 overflow-hidden rounded-xl border border-slate-200">
                {kategori.map((k) => {
                  const dipakai = jumlahPerKategori(k.id);
                  return (
                    <div key={k.id} className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-slate-50">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-slate-800">{k.nama}</p>
                        <p className="text-xs text-slate-400">Digunakan oleh {dipakai} artikel</p>
                      </div>
                      <div className="flex shrink-0 gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setEditKat(k.id);
                            setNamaKat(k.nama);
                            setGalatKat("");
                          }}
                          title="Ubah kategori"
                          className="rounded-lg bg-amber-50 p-2 text-amber-700 transition hover:bg-amber-100"
                        >
                          <Pencil size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleHapusKategori(k)}
                          title="Hapus kategori"
                          className="rounded-lg bg-red-50 p-2 text-red-600 transition hover:bg-red-100"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  );
                })}
                {kategori.length === 0 && (
                  <p className="p-6 text-center text-sm text-slate-400">Belum ada kategori.</p>
                )}
              </div>
            </div>

            <div className="shrink-0 border-t border-slate-100 bg-slate-50 px-6 py-3.5 text-right">
              <button
                type="button"
                onClick={() => setModalKat(false)}
                className="rounded-xl px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-200"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
        </AdminModalPortal>
      )}
      {dialogAksi}
    </div>
  );
}
