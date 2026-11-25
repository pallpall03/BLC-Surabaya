export type FotoSlider = {
  id: number;
  judul: string;
  deskripsi: string;
  gambar: string;
  urutan: number;
  aktif: boolean;
};

const KUNCI = "blc-foto-slider";

const sliderAwal: FotoSlider[] = [
  {
    id: 1,
    judul: "Belajar digital dimulai dari sini",
    deskripsi: "Jelajahi kelas dan layanan Broadband Learning Center Surabaya.",
    gambar: "",
    urutan: 1,
    aktif: true,
  },
  {
    id: 2,
    judul: "Temukan BLC terdekat",
    deskripsi: "Pilih lokasi belajar yang dekat dengan rumahmu.",
    gambar: "",
    urutan: 2,
    aktif: true,
  },
  {
    id: 3,
    judul: "Tumbuh bersama teknologi",
    deskripsi: "Kenali informasi dan program pembelajaran BLC Surabaya.",
    gambar: "",
    urutan: 3,
    aktif: true,
  },
];

export function ambilSlider(): FotoSlider[] {
  if (typeof window === "undefined") return sliderAwal;

  try {
    const tersimpan = window.localStorage.getItem(KUNCI);
    if (!tersimpan) return sliderAwal;

    const data: unknown = JSON.parse(tersimpan);
    return Array.isArray(data) ? (data as FotoSlider[]) : sliderAwal;
  } catch {
    return sliderAwal;
  }
}

export function simpanSlider(data: FotoSlider[]): void {
  try {
    window.localStorage.setItem(KUNCI, JSON.stringify(data));
    window.dispatchEvent(new Event("slider-berubah"));
  } catch {
    throw new Error("Slide tidak dapat disimpan. Coba gunakan gambar yang lebih kecil.");
  }
}
