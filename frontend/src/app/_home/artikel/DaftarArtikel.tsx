
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";

import {
  ambilArtikelLanding,
  ambilKategori,
  formatTanggal,
  type Artikel,
  type Kategori,
} from "../../administrator/artikel/data";

export default function DaftarArtikel() {
  const [kataKunci, setKataKunci] = useState("");
  const [kategoriAktif, setKategoriAktif] = useState("semua");
  const [artikel, setArtikel] = useState<Artikel[]>([]);
  const [kategori, setKategori] = useState<Kategori[]>([]);
  const [memuat, setMemuat] = useState(true);
  const [galat, setGalat] = useState("");

  useEffect(() => {
    let aktif = true;
    let permintaan = 0;

    function muatArtikel() {
      const nomor = ++permintaan;
      void Promise.all([ambilArtikelLanding(), ambilKategori()])
        .then(([daftarArtikel, daftarKategori]) => {
          if (!aktif || nomor !== permintaan) return;
          setArtikel(daftarArtikel);
          setKategori(daftarKategori);
          setGalat("");
          setMemuat(false);
        })
        .catch((error: unknown) => {
          if (!aktif || nomor !== permintaan) return;
          setGalat(error instanceof Error ? error.message : "Artikel belum dapat dimuat.");
          setMemuat(false);
        });
    }

    function perbaruiArtikel(event: StorageEvent) {
      if (event.key === "blc-data-artikel" || event.key === null) muatArtikel();
    }

    muatArtikel();
    window.addEventListener("storage", perbaruiArtikel);
    return () => {
      aktif = false;
      window.removeEventListener("storage", perbaruiArtikel);
    };
  }, []);

  // FILTER ARTIKEL
  const artikelTersaring = artikel.filter((item) => {
    const judul = item.judul ?? "";
    const ringkasan = item.ringkasan ?? "";

    const cocokPencarian =
      judul.toLowerCase().includes(kataKunci.toLowerCase()) ||
      ringkasan.toLowerCase().includes(kataKunci.toLowerCase());

    const cocokKategori =
      kategoriAktif === "semua" ||
      (item.kategoriIds ?? []).some(
        (id) => String(id) === kategoriAktif
      );

    return cocokPencarian && cocokKategori;
  });

  return (
    <section className="w-full">

      {/* BAGIAN JUDUL */}
      <div className="mb-10 text-center">
        <span className="mb-3 inline-block rounded-full bg-yellow-100 px-4 py-2 text-sm font-semibold text-yellow-700">
          Informasi BLC
        </span>

        <h2 className="text-3xl font-bold text-gray-900 md:text-4xl">
          Artikel Terbaru
        </h2>

        <p className="mx-auto mt-4 max-w-2xl text-gray-600">
          Temukan berita, informasi, kegiatan, dan berbagai cerita terbaru
          dari Broadband Learning Center Surabaya.
        </p>
      </div>

      {/* BAGIAN PENCARIAN */}
      <div className="mb-6">
        <div className="relative mx-auto max-w-xl">
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.35-4.35" />
            </svg>
          </span>

          <input
            type="text"
            value={kataKunci}
            onChange={(e) => setKataKunci(e.target.value)}
            placeholder="Cari artikel..."
            className="w-full rounded-xl border border-gray-200 bg-white py-4 pl-12 pr-4 text-sm outline-none transition focus:border-yellow-400 focus:ring-2 focus:ring-yellow-100"
          />
        </div>
      </div>

      {/* BAGIAN FILTER KATEGORI */}
      <div className="mb-10 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={() => setKategoriAktif("semua")}
          className={`rounded-full px-5 py-2.5 text-sm font-semibold transition ${
            kategoriAktif === "semua"
              ? "bg-yellow-400 text-gray-900"
              : "border border-gray-200 bg-white text-gray-600 hover:bg-yellow-50"
          }`}
        >
          Semua Artikel
        </button>

        {kategori.map((item) => (
          <button
            type="button"
            key={item.id}
            onClick={() => setKategoriAktif(String(item.id))}
            className={`rounded-full px-5 py-2.5 text-sm font-semibold transition ${
              kategoriAktif === String(item.id)
                ? "bg-yellow-400 text-gray-900"
                : "border border-gray-200 bg-white text-gray-600 hover:bg-yellow-50"
            }`}
          >
            {item.nama}
          </button>
        ))}
      </div>

      {!memuat && !galat && (
        <div className="mb-5 text-sm text-gray-500">
          Menampilkan {artikelTersaring.length} artikel
        </div>
      )}

      {memuat ? (
        <p className="text-center text-sm text-gray-500">Memuat artikel...</p>
      ) : galat ? (
        <p role="alert" className="text-center text-sm text-red-600">{galat}</p>
      ) : artikelTersaring.length > 0 ? (
        <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 lg:grid-cols-3">
          {artikelTersaring.map((item) => {
            const namaKategori = kategori
              .filter((kat) =>
                (item.kategoriIds ?? []).some(
                  (id) => String(id) === String(kat.id)
                )
              )
              .map((kat) => kat.nama);

            return (
              <Link
                key={item.id}
                href={`/artikel/${item.id}`}
                className="group overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg"
              >
                {/* FOTO ARTIKEL */}
                <div className="relative h-56 overflow-hidden bg-gray-100">
                  {item.foto ? (
                    <Image
                      src={item.foto}
                      alt={item.judul || "Foto artikel BLC"}
                      fill
                      unoptimized
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover transition duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-sm text-gray-400">
                      Tidak ada foto
                    </div>
                  )}

                  {item.unggulan && (
                    <span className="absolute left-4 top-4 rounded-full bg-yellow-400 px-3 py-1 text-xs font-bold text-gray-900">
                      Artikel Unggulan
                    </span>
                  )}
                </div>

                {/* INFORMASI ARTIKEL */}
                <div className="p-5">
                  <div className="mb-3 flex flex-wrap items-center gap-2">
                    {namaKategori.map((nama, index) => (
                      <span
                        key={`${nama}-${index}`}
                        className="rounded-full bg-yellow-50 px-3 py-1 text-xs font-semibold text-yellow-700"
                      >
                        {nama}
                      </span>
                    ))}

                    <span className="text-xs text-gray-400">
                      {item.dipublikasi
                        ? formatTanggal(item.dipublikasi)
                        : ""}
                    </span>
                  </div>

                  <h3 className="mb-3 line-clamp-2 text-lg font-bold text-gray-900 transition group-hover:text-yellow-600">
                    {item.judul}
                  </h3>

                  <p className="line-clamp-3 text-sm leading-relaxed text-gray-600">
                    {item.ringkasan || "Belum ada ringkasan artikel."}
                  </p>

                  <div className="mt-5 flex items-center gap-2 text-sm font-semibold text-yellow-600">
                    Baca Selengkapnya
                    <span className="transition group-hover:translate-x-1">
                      →
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-gray-300 py-16 text-center">
          <div className="mb-3 text-4xl">📄</div>

          <h3 className="text-lg font-bold text-gray-800">
            Artikel tidak ditemukan
          </h3>

          <p className="mt-2 text-sm text-gray-500">
            Coba gunakan kata kunci atau kategori lainnya.
          </p>
        </div>
      )}
    </section>
  );
}
