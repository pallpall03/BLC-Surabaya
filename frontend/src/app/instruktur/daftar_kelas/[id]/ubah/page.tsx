"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { Clock, PencilLine } from "lucide-react";
import HeaderHalaman from "@/components/instruktur/HeaderHalaman";
import JadwalKelas from "../../components/jadwalkelas";
import FormKelas, { type NilaiKelas, type OpsiKelas } from "../../components/formkelas";
import { cariBentrok, validasiKelas, validasiJam, hariDariTanggal, jadwalInput, jadwalManual, type Kelas } from "../../data";
import { getKelas, getKelasDetail, getKelasOpsi, updateKelas } from "../../api";
import { useCrudNotification } from "@/components/CrudNotification";

export default function UbahKelasPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { showNotification } = useCrudNotification();
  const kelasId = Number(id);
  const [kelas, setKelas] = useState<Kelas | null>(null);
  const [kelasList, setKelasList] = useState<Kelas[]>([]);
  const [nilai, setNilai] = useState<NilaiKelas>({ nama: "", tanggal: [], jadwal: [], hari: [], lokasiBlcId: 0, kapasitas: 15 });
  const [opsi, setOpsi] = useState<OpsiKelas>({ sesi: [], materi: [], kategori: [], blc: [] });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let aktif = true;
    void Promise.resolve().then(() => {
      if (aktif) setLoading(true);
    });
    Promise.all([getKelasDetail(kelasId), getKelas(), getKelasOpsi()]).then(([detailRes, listRes, opsiRes]) => {
      if (!aktif) return;
      const data = detailRes.data;
      const daftarKelas = listRes.data ?? [];
      const kelasKelompok = data.kelasGroupId === null
        ? [data]
        : daftarKelas.filter((item) => item.kelasGroupId === data.kelasGroupId || item.id === data.id);
      const jadwal = kelasKelompok.flatMap((item) => jadwalManual(item.jadwal).map((itemJadwal) => ({
        ...itemJadwal,
        kategoriId: opsiRes.data.materi.find((materi) => materi.id === item.materi_id)?.kategori_materi_id ?? null,
        materiId: item.materi_id,
      }))).sort((a, b) => a.tanggal.localeCompare(b.tanggal));
      const tanggal = [...new Set(jadwal.map((item) => item.tanggal))].sort();
      setKelas(data);
      setKelasList(daftarKelas);
      setOpsi(opsiRes.data);
      setNilai({
        nama: data.nama,
        tanggal,
        jadwal,
        hari: [...new Set(tanggal.map(hariDariTanggal))],
        lokasiBlcId: data.lokasi_blc_id,
        kapasitas: data.kapasitas,
      });
    }).catch((e) => {
      if (aktif) setError(e instanceof Error ? e.message : "Gagal memuat data kelas");
    }).finally(() => {
      if (aktif) setLoading(false);
    });
    return () => {
      aktif = false;
    };
  }, [kelasId]);

  const lain = kelasList.filter((k) => k.id !== kelasId && (kelas?.kelasGroupId === null || k.kelasGroupId !== kelas?.kelasGroupId));
  const bentrok = cariBentrok(lain, nilai.jadwal);
  const simpan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nilai.nama.trim()) return setError("Nama kelas wajib diisi.");
    if (nilai.tanggal.length === 0) return setError("Pilih minimal satu tanggal kelas.");
    if (!nilai.lokasiBlcId) return setError("Pilih BLC.");
    if (!Number.isInteger(nilai.kapasitas) || nilai.kapasitas < 1 || nilai.kapasitas > 500) return setError("Kapasitas kelas harus 1–500 peserta.");
    const pesanJam = validasiJam(nilai.jadwal);
    if (pesanJam) return setError(pesanJam);
    const pesan = validasiKelas(nilai.jadwal, bentrok);
    if (pesan) {
      setError(pesan);
      showNotification({ type: "error", title: "Data kelas belum valid", message: pesan });
      return;
    }
    setSaving(true);
    try {
      const hasil = await updateKelas(kelasId, {
        nama_kelas: nilai.nama.trim(),
        jadwal: jadwalInput(nilai.jadwal),
        hari: nilai.hari, tanggal: nilai.tanggal,
        lokasi_blc_id: nilai.lokasiBlcId, kapasitas: nilai.kapasitas,
      });
      showNotification({ type: "success", title: "Kelas berhasil diperbarui", message: `${hasil.data.length} kelas berhasil diperbarui.` });
      router.push("/instruktur/daftar_kelas");
    } catch (e) {
      const pesan = e instanceof Error ? e.message : "Gagal menyimpan perubahan";
      setError(pesan);
      showNotification({ type: "error", title: "Kelas gagal diperbarui", message: pesan });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="instruktur-loading" role="status">
        <span className="instruktur-spinner" aria-hidden="true" />
        <span className="fw-semibold text-gray-800">Memuat data kelas…</span>
      </div>
    );
  }

  if (!kelas) {
    return (
      <div className="card"><div className="card-body text-center text-gray-600 py-15">
        {error || "Kelas tidak ditemukan."}
      </div></div>
    );
  }

  return (
    <>
      <HeaderHalaman icon={PencilLine} judul="Ubah kelas" kembali="/instruktur/daftar_kelas" deskripsi={`Mengubah profil kelas ${kelas.nama}`} />

      <div className="card mb-6">
        <div className="card-header">
          <div className="card-title d-flex align-items-center gap-2 fs-4 fw-bold">
            <Clock size={20} className="text-primary" /> Jadwal kelas lain
          </div>
        </div>
        <div className="card-body">
          <JadwalKelas kelas={lain} />
        </div>
      </div>

      <FormKelas nilai={nilai} onChange={(n) => { setError(""); setNilai(n); }} onSubmit={simpan}
        saving={saving} bentrok={bentrok} error={error} kembali="/instruktur/daftar_kelas" opsi={opsi} />
    </>
  );
}
