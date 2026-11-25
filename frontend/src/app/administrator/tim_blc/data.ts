export type AnggotaTim = {
  id: number;
  nama: string;
  jabatan: string;
  foto: string;
  aktif: boolean;
  urutan: number;
};

const KUNCI = "blc-tim";

export function ambilTim(): AnggotaTim[] {
  if (typeof window === "undefined") return [];

  try {
    const data = window.localStorage.getItem(KUNCI);
    return data ? (JSON.parse(data) as AnggotaTim[]) : [];
  } catch {
    return [];
  }
}

export function simpanTim(data: AnggotaTim[]) {
  window.localStorage.setItem(KUNCI, JSON.stringify(data));
  window.dispatchEvent(new Event("tim-blc-berubah"));
}
