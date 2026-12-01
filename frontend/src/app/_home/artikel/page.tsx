import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import Footer from "../Footer";
import PublicPageHeader from "../PublicPageHeader";
import DaftarArtikel from "./DaftarArtikel";

export default function ArtikelPage() {
  return (
    <div className="public-landing bg-mesh-blc relative min-h-screen overflow-hidden text-slate-700">
      <header className="mx-auto max-w-7xl px-6 py-4">
        <Link
          href="/"
          aria-label="Kembali ke beranda"
          className="inline-flex h-10 w-10 items-center justify-center rounded-full text-slate-700 transition hover:bg-amber-100"
        >
          <ArrowLeft size={22} />
        </Link>
      </header>
      <main id="artikel">
        {/* BAGIAN HEADER HALAMAN */}
        <PublicPageHeader
          eyebrow="BLC Surabaya"
          title="Artikel"
          description="Berita, informasi, dan kegiatan terbaru dari Broadband Learning Center Surabaya."
        />

        {/* BAGIAN DAFTAR ARTIKEL */}
        <div className="mx-auto max-w-7xl px-6 py-16 sm:px-8">
          <DaftarArtikel />
        </div>
      </main>
      <Footer />
    </div>
  );
}
