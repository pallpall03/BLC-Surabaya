export type Faq = {
  id: number;
  pertanyaan: string;
  jawaban: string;
  urutan: number;
  aktif: boolean;
  updated_at?: string;
};

export type FormFaq = Omit<Faq, "id">;

const API_BASE = '/api/v1/faq';

const KUNCI = "blc-faq";

const awal: Faq[] = [
  {
    id: 1,
    pertanyaan: "Apa itu Broadband Learning Center Surabaya ?",
    jawaban:
      "Broadband Learning Center (BLC) Surabaya adalah sarana pembelajaran Teknologi Informasi dan Komunikasi gratis yang diselenggarakan Pemerintah Kota Surabaya untuk masyarakat.",
    urutan: 1,
    aktif: true,
  },
  {
    id: 2,
    pertanyaan: "Apakah pelayanan di Broadband Learning Center Surabaya berbayar ?",
    jawaban:
      "Semua pelayanan di Broadband Learning Center GRATIS atau tidak dipungut biaya.",
    urutan: 2,
    aktif: true,
  },
  {
    id: 3,
    pertanyaan: "Dimana saja lokasi Broadband Learning Center Surabaya ?",
    jawaban:
      "Lokasi BLC tersebar di berbagai wilayah Surabaya (Pusat, Utara, Timur, Selatan, dan Barat). Daftar lengkapnya dapat dilihat pada halaman Lokasi.",
    urutan: 3,
    aktif: true,
  },
  {
    id: 4,
    pertanyaan: "Bagaimana cara mendaftar pelatihan di Broadband Learning Center Surabaya ?",
    jawaban:
      "Anda dapat datang langsung ke lokasi BLC terdekat atau memilih lokasi dan jadwal melalui menu Informasi > Pilih Tempat di website.",
    urutan: 4,
    aktif: true,
  },
  {
    id: 5,
    pertanyaan: "Apa saja materi pembelajaran yang bisa didapatkan di Broadband Learning Center Surabaya ?",
    jawaban:
      "Materi pembelajaran meliputi Aplikasi Perkantoran (Word, Excel, PowerPoint), Desain Grafis, Internet Dasar, hingga pengenalan pemrograman dan literasi digital.",
    urutan: 5,
    aktif: true,
  },
  {
    id: 6,
    pertanyaan: "Apakah bisa mengambil 2 materi pembelajaran sekaligus ?",
    jawaban:
      "Peserta dianjurkan menyelesaikan satu materi terlebih dahulu agar pembelajaran lebih fokus, lalu dapat melanjutkan ke materi berikutnya sesuai jadwal yang tersedia.",
    urutan: 6,
    aktif: true,
  },
  {
    id: 7,
    pertanyaan: "Apakah warga dari luar Surabaya dapat mendaftar sebagai peserta Broadband Learning Center Surabaya ?",
    jawaban:
      "Program BLC diprioritaskan bagi warga berdomisili Surabaya, namun masyarakat umum tetap dapat berkonsultasi dengan instruktur atau petugas lokasi sesuai kuota yang tersedia.",
    urutan: 7,
    aktif: true,
  },
  {
    id: 8,
    pertanyaan: "Apakah ada batas usia untuk dapat mendaftar sebagai peserta Broadband Learning Center Surabaya ?",
    jawaban:
      "Tidak ada batasan usia khusus. Mulai dari pelajar, mahasiswa, pekerja, ibu rumah tangga, hingga lansia dapat mengikuti pelatihan di BLC Surabaya.",
    urutan: 8,
    aktif: true,
  },
];

// Membaca data dari localStorage
function bacaCache(): Faq[] {
  if (typeof window === "undefined") return awal;
  try {
    const s = window.localStorage.getItem(KUNCI);
    return s ? (JSON.parse(s) as Faq[]) : awal;
  } catch {
    return awal;
  }
}

// Menyimpan data ke localStorage
function tulisCache(data: Faq[], wajibBerhasil = false) {
  try {
    window.localStorage.setItem(KUNCI, JSON.stringify(data));
    window.dispatchEvent(new Event("faq-berubah"));
  } catch {
    if (wajibBerhasil) throw new Error("Gagal menyimpan perubahan di cache lokal.");
  }
}

type RawFaq = {
  id: number;
  pertanyaan: string;
  jawaban: string;
  urutan?: number | null;
  isAktif?: boolean;
  aktif?: boolean;
};

// Normalisasi nama field dari API ke lokal
function normalisasi(faq: RawFaq): Faq {
  return {
    id: faq.id,
    pertanyaan: faq.pertanyaan,
    jawaban: faq.jawaban,
    urutan: faq.urutan ?? 0,
    aktif: faq.isAktif ?? faq.aktif ?? true,
  };
}

// Mengambil seluruh FAQ dari API (dengan fallback ke localStorage)
export async function ambilFaq(): Promise<Faq[]> {
  try {
    const res = await fetch(`${API_BASE}`, {
      credentials: "include",
    });
    if (!res.ok) throw new Error("Gagal mengambil data FAQ");
    const json = await res.json();
    const data: RawFaq[] = json.data ?? json;
    tulisCache(data.map(normalisasi));
    return data.map(normalisasi);
  } catch (err: unknown) {
    console.warn("Gagal ambil FAQ dari API, fallback ke localStorage:", err);
    return bacaCache();
  }
}

// Menambah atau mengubah FAQ
export async function simpanFaq(data: FormFaq, id?: number): Promise<Faq> {
  const baru: Faq = {
    id: id ?? Date.now(),
    pertanyaan: data.pertanyaan,
    jawaban: data.jawaban,
    urutan: data.urutan ?? 0,
    aktif: data.aktif ?? true,
  };

  try {
    const method = id ? "PUT" : "POST";
    const res = await fetch(`${API_BASE}${id ? "/" + id : ""}`, {
      method: method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(baru),
      credentials: "include",
    });

    if (!res.ok) {
      const errJson = await res.json().catch(() => null);
      const msg = errJson?.message || `Gagal menyimpan FAQ (${res.status})`;
      throw new Error(msg);
    }

    const json = await res.json();
    const hasil = normalisasi(json.data ?? json);

    // Sync ke cache lokal
    const current = bacaCache();
    const updated = id
      ? current.map((x) => (x.id === id ?hasil : x))
      : [hasil, ...current.filter((x) => x.id !== hasil.id)];
    tulisCache(updated);

    return hasil;
  } catch (err: any) {
      console.error("Gagal simpan ke API, fallback ke localStorage:", err);

      // Fallback ke localStorage saja
      const lama = bacaCache();
      const itemBaru: Faq = {
        ...baru,
      };

    const updated = id
      ? lama.map((x) => (x.id === id ? itemBaru : x))
      : [itemBaru, ...lama.filter((x) => x.id !== itemBaru.id)];
    tulisCache(updated);

    return itemBaru;
  }
}

// Menghapus FAQ
export async function hapusFaq(id: number): Promise<"server" | "lokal"> {
  let hasil: "server" | "lokal" = "server";
  try {
    const res = await fetch(`${API_BASE}/${id}`, {
      method: "DELETE",
      credentials: "include",
    });

    if (!res.ok) {
      const errJson = await res.json().catch(() => null);
      throw new Error(errJson?.message || `Gagal menghapus FAQ (${res.status})`);
    }
  } catch (err: unknown) {
    console.error("Gagal hapus dari API, fallback ke localStorage:", err);
    hasil = "lokal";
  }
  tulisCache(bacaCache().filter((f) => f.id !== id), hasil === "lokal");
  return hasil;
}

// Mengubah status FAQ (aktif/nonaktif)
export async function ubahStatusFaq(id: number, aktif: boolean): Promise<Faq> {
  try {
    const res = await fetch(`${API_BASE}/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ is_aktif: aktif }),
      credentials: "include",
    });

    if (!res.ok) {
      const errJson = await res.json().catch(() => null);
      throw new Error(errJson?.message || `Gagal ubah status FAQ (${res.status})`);
    }

    const json = await res.json();
    const hasil = normalisasi(json.data ?? json);

    // Sync ke cache lokal
    const current = bacaCache();
    tulisCache(current.map((x) => (x.id === id ? hasil : x)));
    return hasil;
  } catch (err: unknown) {
    console.error("Gagal ubah status via API, fallback ke localStorage:", err);
    const current = bacaCache();
    tulisCache(
      current.map((x) =>
        x.id === id
          ? { ...normalisasi({ id, pertanyaan: "", jawaban: "", urutan: 0, aktif }) }
          : x
      )
    );
    throw err;
  }
}
