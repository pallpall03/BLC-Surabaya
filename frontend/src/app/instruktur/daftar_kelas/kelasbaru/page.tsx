"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, CalendarPlus, Clock, RotateCcw } from "lucide-react";
import HeaderHalaman from "../components/headerhalaman";
import JadwalKelas from "../components/jadwalkelas";
import FormKelas, { type NilaiKelas, type OpsiKelas } from "../components/formkelas";
import { cariBentrok, validasiKelas, type Kelas } from "../data";
<<<<<<< HEAD
import { getKelas, getKelasOpsi, createKelas } from "@/lib/api";

export default function BuatKelasPage() {
  const router = useRouter();
  const [nilai, setNilai] = useState<NilaiKelas>({ nama: "", sesi: 0, hari: [], materi: "", lokasiBlcId: 0 });
  const [opsi, setOpsi] = useState<OpsiKelas>({ sesi: [], materi: [], blc: [] });
=======
import { getKelas, createKelas } from "@/lib/api";
import { useCrudNotification } from "@/components/CrudNotification";

export default function BuatKelasPage() {
  const router = useRouter();
  const { showNotification } = useCrudNotification();
  const [nilai, setNilai] = useState<NilaiKelas>({ sesi: 1, hari: [], materi: "" });
>>>>>>> 8243e2e945cd328a787142c23a6d7858d8b15720
  const [error, setError] = useState("");
  const [loadError, setLoadError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const [saving, setSaving] = useState(false);
  const [kelasList, setKelasList] = useState<Kelas[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
<<<<<<< HEAD
    const fetchData = async () => {
      try {
        setLoading(true);
        const [kelasRes, opsiRes] = await Promise.all([getKelas(), getKelasOpsi()]);
        setKelasList(kelasRes.data);
        setOpsi(opsiRes.data);
        setNilai((n) => ({
          ...n,
          sesi: opsiRes.data.sesi[0]?.id ?? 0,
          lokasiBlcId: opsiRes.data.blc.length === 1 ? opsiRes.data.blc[0].id : 0,
        }));
      } catch (e) {
        setError(e instanceof Error ? e.message : "Gagal memuat data kelas");
      } finally {
        setLoading(false);
      }
=======
    let aktif = true;
    void getKelas()
      .then((res) => {
        if (aktif) setKelasList(res.data ?? []);
      })
      .catch(() => {
        if (aktif) setLoadError("Jadwal kelas belum berhasil dimuat. Coba lagi beberapa saat.");
      })
      .finally(() => {
        if (aktif) setLoading(false);
      });
    return () => {
      aktif = false;
>>>>>>> 8243e2e945cd328a787142c23a6d7858d8b15720
    };
  }, [reloadKey]);

  const muatUlang = () => {
    setLoading(true);
    setLoadError("");
    setReloadKey((value) => value + 1);
  };

  const bentrok = cariBentrok(kelasList, nilai.sesi, nilai.hari);

  const klikKosong = (hari: string, sesi: number) => {
    setError("");
    setNilai((n) => n.sesi !== sesi ? { ...n, sesi, hari: [hari] } : { ...n, hari: n.hari.includes(hari) ? n.hari.filter((h) => h !== hari) : [...n.hari, hari] });
  };

  const simpan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nilai.nama.trim()) return setError("Nama kelas wajib diisi.");
    if (!nilai.lokasiBlcId) return setError("Pilih BLC.");
    const pesan = validasiKelas(nilai.hari, nilai.materi, bentrok);
    if (pesan) {
      setError(pesan);
      showNotification({ type: "error", title: "Kelas gagal dibuat", message: pesan });
      return;
    }
    setSaving(true);
    try {
<<<<<<< HEAD
      await createKelas({ nama_kelas: nilai.nama.trim(), materi_id: nilai.materi, sesi_id: nilai.sesi, hari: nilai.hari, lokasi_blc_id: nilai.lokasiBlcId });
      router.push("/instruktur/daftar_kelas");
    } catch (e) {
      console.error(e);
      setError(e instanceof Error ? e.message : "Gagal membuat kelas");
=======
      await createKelas({ nama_kelas: "", materi_id: nilai.materi, sesi_id: nilai.sesi, hari: nilai.hari, lokasi_blc_id: 1 });
      showNotification({ type: "success", title: "Kelas dibuat", message: "Kelas baru berhasil disimpan." });
      router.push("/instruktur/daftar_kelas");
    } catch (e) {
      const pesan = e instanceof Error ? e.message : "Kelas belum berhasil disimpan. Coba lagi.";
      setError(pesan);
      showNotification({ type: "error", title: "Kelas gagal dibuat", message: pesan });
>>>>>>> 8243e2e945cd328a787142c23a6d7858d8b15720
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="instruktur-loading" role="status">
        <span className="instruktur-spinner" aria-hidden="true" />
        <span className="fw-semibold text-gray-800">Memuat jadwal kelas…</span>
      </div>
    );
  }

  return (
    <main className="instruktur-main">
      <div className="mx-auto w-full max-w-5xl">
        <HeaderHalaman icon={CalendarPlus} judul="Buat kelas baru" kembali="/instruktur/daftar_kelas"
          deskripsi="Lihat jadwal di bawah untuk memilih sesi dan hari yang masih kosong." />

<<<<<<< HEAD
      <section className="mb-6 rounded-2xl border border-orange-200 bg-white p-5 shadow-xl shadow-orange-300/40">
        <h2 className="mb-4 flex items-center gap-2 font-semibold text-slate-900"><Clock size={20} className="text-orange-500" /> Jadwal kelas aktif</h2>
        <JadwalKelas kelas={kelasList} dipilih={nilai} onKlikKosong={klikKosong} />
      </section>
=======
        <section className="instruktur-card mb-6 rounded-2xl border border-orange-200 bg-white p-5 shadow-xl shadow-orange-300/40">
          <h2 className="mb-4 flex items-center gap-2 font-semibold text-slate-900"><Clock size={20} className="text-orange-500" /> Jadwal kelas aktif</h2>
<<<<<<< HEAD
          <JadwalKelas kelas={kelasList} dipilih={nilai} onKlikKosong={klikKosong} sesi={opsi.sesi} />
        </section>

        <FormKelas nilai={nilai} onChange={(n) => { setError(""); setNilai(n); }} onSubmit={simpan}
          saving={saving} bentrok={bentrok} error={error} kembali="/instruktur/daftar_kelas" opsi={opsi} />
=======
          {loadError ? (
            <div className="d-flex flex-column align-items-center gap-3 py-8 text-center" role="alert">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-orange-100 text-orange-600">
                <AlertTriangle size={24} />
              </span>
              <div>
                <p className="fs-6 fw-semibold text-gray-900 mb-1">Jadwal kelas tidak dapat dimuat</p>
                <p className="fs-7 text-gray-500 mb-0">{loadError}</p>
              </div>
              <button type="button" className="btn btn-sm btn-primary d-inline-flex align-items-center gap-2" onClick={muatUlang}>
                <RotateCcw size={16} /> Coba lagi
              </button>
            </div>
          ) : (
            <JadwalKelas kelas={kelasList} dipilih={nilai} onKlikKosong={klikKosong} />
          )}
        </section>
>>>>>>> 7d8f78ec6c7639b6d7ec30d9477c0c69b54b5b29

        {!loadError && (
          <FormKelas nilai={nilai} onChange={(n) => { setError(""); setNilai(n); }} onSubmit={simpan}
            saving={saving} bentrok={bentrok} error={error} kembali="/instruktur/daftar_kelas" />
        )}
>>>>>>> 8243e2e945cd328a787142c23a6d7858d8b15720
      </div>
    </main>
  );
}
