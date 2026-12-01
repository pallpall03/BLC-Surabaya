export type StatItem = { angka: string; label: string };

export type Beranda = {
  lencana: string;
  judul: string; // bagian awal judul
  sorot: string; // bagian judul yang berwarna oranye
  deskripsi: string;
  tombolUtama: string;
  tombolKedua: string;
  statistik: StatItem[];
};

export type Informasi = {
  id: number;
  judul: string;
  ringkas: string;
  slug: string;
  konten: string;
  ikon: string; // nama ikon, lihat ikon.ts
  urutan: number;
  aktif: boolean;
};

export type FormInformasi = Omit<Informasi, "id" | "slug"> & { slug?: string };

export type Kontak = {
  alamat: string;
  telepon: string;
  email: string;
  jam: string;
};

export type ProfilBlc = {
  judul: string;
  deskripsi: string;
  visi: string;
  misi: string;
  tujuan: string;
  gambar: string;
  gambarMisi: string;
  gambarTujuan: string[];
};

export const berandaAwal: Beranda = {
  lencana: "",
  judul: "Tahukah Anda Tentang",
  sorot: "Broadband Learning Center (BLC)?",
  deskripsi:
    "",
  tombolUtama: "CARI TAHU",
  tombolKedua: "",
  statistik: [
    { angka: "1200+", label: "Pelajar" },
    { angka: "200+", label: "Pekerja" },
    { angka: "300+", label: "Non-Pekerja" },
  ],
};

export const kontakAwal: Kontak = {
  alamat:
    "Dinas Komunikasi dan Informatika Kota Surabaya\nJl. Jimerto No.25-27 Lantai 5, Ketabang, Kec. Genteng, Surabaya, Jawa Timur 60272",
  telepon: "(031) 3812 4698",
  email: "layanan@surabaya.go.id",
  jam: "Senin–Jumat, 08.00–16.00 WIB",
};

export const profilBlcAwal: ProfilBlc = {
  judul: "Profil BLC Surabaya",
  deskripsi:
    "Broadband Learning Center Surabaya adalah pusat pembelajaran digital yang membuka akses pengetahuan, keterampilan, dan teknologi bagi seluruh masyarakat Surabaya.",
  visi:
    "Meningkatkan kemampuan masyarakat dalam pemanfaatan Teknologi Informasi",
  misi:
    "Menyediakan sarana dan prasarana pembelajaran Teknologi Informasi yang tersebar di Kota Surabaya.\nMenyiapkan Tenaga Pengajar yang berkompeten di bidang Teknologi Informasi\nMemberikan pemahaman kepada masyarakat terkait layanan pemerintahan berbasis Elektronik milik pemerintahan Kota Surabaya",
  tujuan:
    "Upaya untuk mewujudkan Masyarakat Surabaya Melek IT, Pemerintah Kota Surabaya melalui Dinas Komunikasi dan Informatika Kota Surabaya bekerjasama dengan PT Telkom Divre V Jawa Timur memberi sarana dan prasarana pembelajaran telematika sebagai upaya untuk mewujudkan tujuan nasional, khususnya dalam rangka mencerdaskan kehidupan bangsa dan mendorong tumbuhnya berbagai inovasi dalam sistem pendidikan.\n\nPerubahan besar yang terjadi dalam lingkungan global mengharuskan kita untuk mengembangkan sistem pendidikan lebih terbuka, lebih luwes, berkualitas dan dapat diakses oleh siapa saja yang memerlukan tanpa memandang usia, gender, lokasi, kondisi sosial-ekonomi, maupun pengalaman pendidikan sebelumnya",
  gambar: "/images/profil-blc-ilustrasi.svg",
  gambarMisi: "https://blc.surabaya.go.id/asset/new2/images/svg/misi.svg",
  gambarTujuan: [
    "https://blc.surabaya.go.id/asset/new2/images/svg/tujuan.svg",
    "https://blc.surabaya.go.id/asset/new2/images/svg/tujuan2.svg",
  ],
};

const informasiAwal: Informasi[] = [
  { id: 1, judul: "Profil BLC", ringkas: "Kenali profil, visi, dan misi Broadband Learning Center Surabaya.", slug: "profil-blc", konten: "", ikon: "Users", urutan: 1, aktif: true },
  { id: 2, judul: "Janji Layanan", ringkas: "Komitmen kami dalam melayani warga.", slug: "janji-layanan", konten: "Sebagai penyelenggara pelayanan publik, kami siap membantu dan memberikan layanan yang profesional, dan transparan.", ikon: "HandHeart", urutan: 2, aktif: true },
  { id: 3, judul: "Standar Layanan", ringkas: "Ketentuan dan standar layanan yang berlaku.", slug: "standar-layanan", konten: "Layanan BLC dilaksanakan sesuai standar pembelajaran digital yang aman, teratur, transparan, dan berorientasi pada kebutuhan peserta.", ikon: "BadgeCheck", urutan: 3, aktif: true },
  { id: 4, judul: "Belajar", ringkas: "Kelas dan pelatihan yang tersedia di BLC.", slug: "belajar", konten: "Temukan kelas dan pelatihan digital yang tersedia di lokasi BLC terdekat. Peserta dapat memilih materi sesuai kebutuhan dan tingkat kemampuan.", ikon: "GraduationCap", urutan: 4, aktif: true },
  { id: 5, judul: "Daftar", ringkas: "Cara mendaftar sebagai peserta pelatihan.", slug: "daftar", konten: "Pilih lokasi dan jadwal pelatihan yang tersedia, kemudian lengkapi data pendaftaran sesuai instruksi petugas BLC.", ikon: "ClipboardList", urutan: 5, aktif: true },
];

const KUNCI_BERANDA = "blc-konten-beranda";
const KUNCI_INFORMASI = "blc-konten-informasi";
const KUNCI_KONTAK = "blc-konten-kontak";
const KUNCI_PROFIL = "blc-konten-profil";

// SEMENTARA: disimpan di localStorage. NANTI DIGANTI fetch ke backend.
function baca<T>(kunci: string, cadangan: T): T {
  if (typeof window === "undefined") return cadangan;
  try {
    const s = window.localStorage.getItem(kunci);
    return s ? (JSON.parse(s) as T) : cadangan;
  } catch {
    return cadangan;
  }
}

function tulis<T>(kunci: string, data: T) {
  try {
    window.localStorage.setItem(kunci, JSON.stringify(data));
    window.dispatchEvent(new Event("konten-berubah"));
  } catch {
    // abaikan kalau penyimpanan penuh atau diblokir
  }
}

// ---------- BERANDA ----------

export async function ambilBeranda(): Promise<Beranda> {
  return baca(KUNCI_BERANDA, berandaAwal);
}

export async function simpanBeranda(data: Beranda): Promise<void> {
  tulis(KUNCI_BERANDA, data);
}

// ---------- INFORMASI ----------

export async function ambilInformasi(): Promise<Informasi[]> {
  const tersimpan = baca(KUNCI_INFORMASI, informasiAwal);
  const tanpaTentangKami = tersimpan.filter(
    (item) => item.judul.toLowerCase() !== "tentang kami"
  );
  const adaProfil = tanpaTentangKami.some(
    (item) => item.slug === "profil-blc" || item.judul.toLowerCase() === "profil blc"
  );
  const dinormalisasi = tanpaTentangKami.map((item) => ({
    ...item,
    slug:
      item.slug ||
      item.judul
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, ""),
    konten: item.konten || "",
  }));
  return adaProfil
    ? dinormalisasi.sort((a, b) => a.urutan - b.urutan)
    : [
        informasiAwal[0],
        ...dinormalisasi,
      ].sort((a, b) => a.urutan - b.urutan);
}

// tambah (tanpa id) atau ubah (dengan id)
export async function simpanInformasi(form: FormInformasi, id?: number): Promise<Informasi> {
  const lama = baca(KUNCI_INFORMASI, informasiAwal);
  const slug =
    form.slug ||
    form.judul
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
  const baru: Informasi = { id: id ?? Date.now(), ...form, slug, konten: form.konten || "" };
  tulis(KUNCI_INFORMASI, id ? lama.map((i) => (i.id === id ? baru : i)) : [...lama, baru]);
  return baru;
}

export async function hapusInformasi(id: number): Promise<void> {
  tulis(KUNCI_INFORMASI, baca(KUNCI_INFORMASI, informasiAwal).filter((i) => i.id !== id));
}

// ---------- KONTAK ----------

export async function ambilKontak(): Promise<Kontak> {
  return baca(KUNCI_KONTAK, kontakAwal);
}

export async function simpanKontak(data: Kontak): Promise<void> {
  tulis(KUNCI_KONTAK, data);
}

// ---------- PROFIL BLC ----------

export async function ambilProfilBlc(): Promise<ProfilBlc> {
  const tersimpan = baca(KUNCI_PROFIL, profilBlcAwal);
  return {
    ...profilBlcAwal,
    ...tersimpan,
    gambarTujuan:
      tersimpan.gambarTujuan?.length
        ? tersimpan.gambarTujuan
        : profilBlcAwal.gambarTujuan,
  };
}

export async function simpanProfilBlc(data: ProfilBlc): Promise<void> {
  tulis(KUNCI_PROFIL, data);
}