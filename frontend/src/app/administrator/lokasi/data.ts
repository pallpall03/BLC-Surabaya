
export type StatusLokasi = "aktif" | "nonaktif";

export type Lokasi = {
  id: number;
  nama: string;
  alamat: string;
  kecamatan: string;
  telepon: string;
  maps: string;
  status: StatusLokasi;
};

export type FormLokasi = Omit<Lokasi, "id">;

const KUNCI = "blc-lokasi";

const dataAwal: Lokasi[] = [
  {
    id: 1,
    nama: "BLC Surabaya Pusat",
    alamat: "Masukkan alamat cabang BLC",
    kecamatan: "Genteng",
    telepon: "",
    maps: "",
    status: "aktif",
  },
  {
    id: 2,
    nama: "BLC Surabaya Timur",
    alamat: "Masukkan alamat cabang BLC",
    kecamatan: "Gubeng",
    telepon: "",
    maps: "",
    status: "aktif",
  },
  {
    id: 3,
    nama: "BLC Surabaya Selatan",
    alamat: "Masukkan alamat cabang BLC",
    kecamatan: "Wonokromo",
    telepon: "",
    maps: "",
    status: "aktif",
  },
];

function baca(): Lokasi[] {
  if (typeof window === "undefined") return dataAwal;

  try {
    const tersimpan = localStorage.getItem(KUNCI);
    if (!tersimpan) return dataAwal;

    const data: unknown = JSON.parse(tersimpan);
    if (Array.isArray(data)) return data as Lokasi[];

    if (data && typeof data === "object") {
      const website = (data as Record<string, unknown>).website;
      if (Array.isArray(website)) {
        const hasil = website.flatMap((item: unknown, index: number): Lokasi[] => {
          if (!item || typeof item !== "object") return [];
          const lama = item as Record<string, unknown>;
          if (typeof lama.nama !== "string") return [];

          const bawaan = dataAwal.find((lokasi) => lokasi.nama === lama.nama);
          return [{
            id: typeof lama.id === "number" ? lama.id : Date.now() + index,
            nama: lama.nama,
            alamat: bawaan?.alamat ?? "",
            kecamatan: bawaan?.kecamatan ?? "",
            telepon: bawaan?.telepon ?? "",
            maps: bawaan?.maps ?? "",
            status: "aktif",
          }];
        });
        localStorage.setItem(KUNCI, JSON.stringify(hasil));
        return hasil;
      }
    }

    return dataAwal;
  } catch {
    return dataAwal;
  }
}

function tulis(data: Lokasi[]) {
  localStorage.setItem(KUNCI, JSON.stringify(data));
  window.dispatchEvent(new Event("lokasi-berubah"));
}

export async function ambilLokasi(): Promise<Lokasi[]> {
  return baca();
}

export async function simpanLokasi(
  data: FormLokasi,
  id?: number
): Promise<Lokasi> {
  const lama = baca();

  const lokasiBaru: Lokasi = {
    id: id ?? Date.now(),
    ...data,
  };

  const hasil = id
    ? lama.map((lokasi) =>
        lokasi.id === id ? lokasiBaru : lokasi
      )
    : [...lama, lokasiBaru];

  tulis(hasil);
  return lokasiBaru;
}

export async function hapusLokasi(id: number): Promise<void> {
  const hasil = baca().filter((lokasi) => lokasi.id !== id);
  tulis(hasil);
}
