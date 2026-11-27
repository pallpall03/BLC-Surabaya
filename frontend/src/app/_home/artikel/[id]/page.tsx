"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  Copy,
  Share2,
  Sparkles,
  Tag,
  User,
} from "lucide-react";
import Navbar from "@/app/_home/Navbar";
import Footer from "@/app/_home/Footer";
import {
  ambilArtikel,
  ambilArtikelLanding,
  ambilKategori,
  formatTanggal,
  type Artikel,
  type Kategori,
} from "@/app/administrator/artikel/data";

export default function DetailArtikelPage() {
  const params = useParams();
  const idParam = Number(params?.id);

  const [artikel, setArtikel] = useState<Artikel | null>(null);
  const [lainnya, setLainnya] = useState<Artikel[]>([]);
  const [kategori, setKategori] = useState<Kategori[]>([]);
  const [memuat, setMemuat] = useState(true);
  const [tersalin, setTersalin] = useState(false);

  useEffect(() => {
    let aktif = true;
    void Promise.all([ambilArtikel(), ambilArtikelLanding(), ambilKategori()])
      .then(([semua, landing, kat]) => {
        if (!aktif) return;
        const ketemu =
          semua.find((a) => a.id === idParam) ||
          landing.find((a) => a.id === idParam) ||
          null;
        setArtikel(ketemu);
        setLainnya(
          landing.filter((a) => a.id !== idParam).slice(0, 3)
        );
        setKategori(Array.isArray(kat) ? kat : []);
        setMemuat(false);
      })
      .catch(() => {
        if (aktif) setMemuat(false);
      });
    return () => {
      aktif = false;
    };
  }, [idParam]);

  function salinTautan() {
    if (typeof window === "undefined") return;
    void navigator.clipboard.writeText(window.location.href).then(() => {
      setTersalin(true);
      setTimeout(() => setTersalin(false), 2500);
    });
  }

  const labelKategori =
    artikel?.kategoriIds
      .map((id) => kategori.find((k) => k.id === id)?.nama)
      .filter(Boolean) || [];

  const shareUrl =
    typeof window !== "undefined" ? encodeURIComponent(window.location.href) : "";
  const shareText = artikel ? encodeURIComponent(artikel.judul) : "";

  return (
    <div className="flex min-h-screen flex-col overflow-hidden bg-[#fffaf4] text-slate-800">
      <Navbar />

      <main className="relative isolate flex-1 pt-24">
        <div
          aria-hidden="true"
          className="orb-drift pointer-events-none absolute -left-24 top-20 z-0 h-72 w-72 rounded-full bg-orange-200/45 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="orb-drift pointer-events-none absolute -right-24 top-10 z-0 h-80 w-80 rounded-full bg-amber-200/40 blur-3xl"
          style={{ animationDelay: "3s" }}
        />

        <div className="relative z-10 mx-auto max-w-4xl px-4 pb-20 pt-6 sm:px-6">
          <Link
            href="/#artikel"
            className="info-fade inline-flex items-center gap-2 rounded-full border border-orange-100 bg-white/85 px-4 py-2 text-xs font-semibold text-slate-600 shadow-sm backdrop-blur transition hover:border-orange-300 hover:text-orange-600"
          >
            <ArrowLeft size={15} />
            Kembali ke Daftar Artikel
          </Link>

          {memuat ? (
            <div className="mt-10 rounded-[2rem] border border-orange-100 bg-white p-10 text-center shadow-lg">
              <p className="text-sm text-slate-400">Memuat artikel...</p>
            </div>
          ) : !artikel ? (
            <div className="mt-10 rounded-[2rem] border border-orange-100 bg-white p-10 text-center shadow-lg">
              <h1 className="text-2xl font-extrabold text-slate-800">
                Artikel tidak ditemukan
              </h1>
              <p className="mt-2 text-sm text-slate-500">
                Artikel yang kamu cari mungkin sudah dihapus atau belum dipublikasikan.
              </p>
              <Link
                href="/#artikel"
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-orange-500 px-6 py-2.5 text-sm font-bold text-white shadow-md hover:bg-orange-600"
              >
                <ArrowLeft size={15} /> Kembali ke Artikel
              </Link>
            </div>
          ) : (
            <article className="info-rise info-d1 mt-6 overflow-hidden rounded-[2rem] border border-orange-100 bg-white shadow-xl shadow-orange-200/35">
              {/* Header artikel */}
              <div className="border-b border-orange-100/80 bg-gradient-to-br from-orange-50/80 via-white to-amber-50/50 p-6 sm:p-10">
                <div className="flex flex-wrap items-center gap-2">
                  {(labelKategori.length > 0 ? labelKategori : ["Artikel"]).map(
                    (nama) => (
                      <span
                        key={nama}
                        className="inline-flex items-center gap-1 rounded-full bg-orange-100 px-3 py-1 text-xs font-bold text-orange-700"
                      >
                        <Tag size={12} />
                        {nama}
                      </span>
                    )
                  )}
                </div>

                <h1 className="mt-4 text-2xl font-black leading-tight tracking-tight text-slate-900 sm:text-4xl">
                  {artikel.judul}
                </h1>

                <div className="mt-5 flex flex-wrap items-center gap-5 text-xs font-medium text-slate-500">
                  <span className="inline-flex items-center gap-1.5">
                    <User size={14} className="text-orange-500" />
                    {artikel.penulis || "Tim BLC Surabaya"}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar size={14} className="text-orange-500" />
                    {formatTanggal(artikel.dipublikasi || artikel.diubah)}
                  </span>
                </div>
              </div>

              {/* Gambar utama */}
              <div className="px-6 pt-6 sm:px-10 sm:pt-8">
                {artikel.foto ? (
                  <div className="overflow-hidden rounded-2xl border border-slate-100 shadow-md">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={artikel.foto}
                      alt={artikel.judul}
                      className="max-h-[460px] w-full object-cover"
                    />
                  </div>
                ) : (
                  <div className="flex h-56 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-50 via-amber-50 to-orange-100 text-orange-500">
                    <div className="flex flex-col items-center gap-2">
                      <Sparkles size={34} />
                      <span className="text-sm font-bold uppercase tracking-widest">
                        Broadband Learning Center Surabaya
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* Isi artikel */}
              <div className="p-6 sm:p-10">
                {artikel.isi ? (
                  <div
                    className="prose prose-slate max-w-none leading-8 text-slate-700 prose-headings:font-bold prose-headings:text-slate-900 prose-a:text-orange-600"
                    dangerouslySetInnerHTML={{ __html: artikel.isi }}
                  />
                ) : (
                  <p className="text-base leading-8 text-slate-600">
                    {artikel.ringkasan}
                  </p>
                )}

                {/* Kategori & Bagikan artikel */}
                <div className="mt-10 flex flex-col gap-6 border-t border-slate-100 pt-8 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                      Bagikan Artikel
                    </p>
                    <div className="mt-2.5 flex flex-wrap items-center gap-2">
                      <a
                        href={`https://wa.me/?text=${shareText}%20${shareUrl}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500 px-3.5 py-2 text-xs font-bold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-emerald-600"
                      >
                        <Share2 size={13} /> WhatsApp
                      </a>
                      <a
                        href={`https://twitter.com/intent/tweet?text=${shareText}&url=${shareUrl}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full bg-slate-800 px-3.5 py-2 text-xs font-bold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-slate-900"
                      >
                        X / Twitter
                      </a>
                      <a
                        href={`https://www.facebook.com/sharer/sharer.php?u=${shareUrl}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-full bg-blue-600 px-3.5 py-2 text-xs font-bold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-blue-700"
                      >
                        Facebook
                      </a>
                      <button
                        type="button"
                        onClick={salinTautan}
                        className="inline-flex items-center gap-1.5 rounded-full border border-orange-200 bg-orange-50 px-3.5 py-2 text-xs font-bold text-orange-700 transition hover:bg-orange-100"
                      >
                        {tersalin ? (
                          <>
                            <Check size={13} /> Tersalin!
                          </>
                        ) : (
                          <>
                            <Copy size={13} /> Salin Tautan
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  <Link
                    href="/#artikel"
                    className="inline-flex w-fit items-center gap-2 rounded-full bg-gradient-to-r from-[#f7931e] to-[#ffa83d] px-5 py-2.5 text-xs font-bold text-white shadow-md shadow-orange-200 transition hover:-translate-y-0.5"
                  >
                    <ArrowLeft size={14} /> Kembali
                  </Link>
                </div>
              </div>
            </article>
          )}

          {/* Artikel Lainnya */}
          {lainnya.length > 0 && (
            <section className="mt-14">
              <h2 className="text-xl font-extrabold text-slate-900">
                Artikel Lainnya
              </h2>
              <div className="mt-5 grid gap-5 sm:grid-cols-3">
                {lainnya.map((item) => (
                  <Link
                    key={item.id}
                    href={`/artikel/${item.id}`}
                    className="lift group rounded-2xl border border-orange-100 bg-white p-4 shadow-sm"
                  >
                    <p className="text-[11px] font-semibold text-orange-500">
                      {formatTanggal(item.dipublikasi || item.diubah)}
                    </p>
                    <h3 className="mt-1.5 line-clamp-2 text-sm font-bold text-slate-800 group-hover:text-orange-600">
                      {item.judul}
                    </h3>
                    <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-orange-500">
                      Baca <ArrowRight size={12} />
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
