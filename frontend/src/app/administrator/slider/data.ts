
// ======================================================
// TIPE DATA SLIDER
// ======================================================

export type FotoSlider = {
  id: number;
  judul: string;
  deskripsi: string;
  gambar: string;
  urutan: number;
  aktif: boolean;
};

// ======================================================
// KONFIGURASI PENYIMPANAN
// ======================================================

const KUNCI = "blc-foto-slider";

// Data awal dikosongkan agar Admin bisa mengunggah foto sendiri.
const sliderAwal: FotoSlider[] = [];

// ======================================================
// MENGAMBIL DATA SLIDER
// ======================================================

export function ambilSlider(): FotoSlider[] {
  if (typeof window === "undefined") {
    return sliderAwal;
  }

  try {
    const tersimpan = window.localStorage.getItem(KUNCI);

    if (!tersimpan) {
      return sliderAwal;
    }

    const data: unknown = JSON.parse(tersimpan);

    if (!Array.isArray(data)) {
      return sliderAwal;
    }

    return data as FotoSlider[];
  } catch (error) {
    console.error("Gagal mengambil data slider:", error);
    return sliderAwal;
  }
}

// ======================================================
// MENYIMPAN DATA SLIDER
// ======================================================

export function simpanSlider(data: FotoSlider[]): void {
  try {
    window.localStorage.setItem(KUNCI, JSON.stringify(data));

    // Memberi tahu halaman Beranda bahwa data slider berubah.
    window.dispatchEvent(new Event("slider-berubah"));
  } catch (error) {
    console.error("Gagal menyimpan data slider:", error);

    throw new Error(
      "Slide tidak dapat disimpan. Ukuran penyimpanan browser mungkin penuh. Coba gunakan gambar yang lebih kecil."
    );
  }
}

// ======================================================
// MENGHAPUS SELURUH DATA SLIDER
// ======================================================

export function hapusSemuaSlider(): void {
  try {
    window.localStorage.removeItem(KUNCI);

    window.dispatchEvent(new Event("slider-berubah"));
  } catch (error) {
    console.error("Gagal menghapus data slider:", error);

    throw new Error("Data slider gagal dihapus.");
  }
}
