import { Suspense } from "react";
import { redirect } from "next/navigation";
import Navbar from "./_home/Navbar";
import Beranda from "./_home/Beranda";
import MarqueeBLC from "./_home/MarqueeBLC";
import ProfilBLC from "./_home/ProfilBLC";
import BerandaArtikelTerbaru from "./_home/artikel/BerandaArtikelTerbaru";
import BerandaLokasi from "./_home/lokasi/BerandaLokasi";
import Tim from "./_home/tim/Tim";
import Testimoni from "./_home/Testimoni";
import ScrollReveal from "./_home/ScrollReveal";
import Footer from "./_home/Footer";
import PilihTempatPage from "./_home/informasi/pilih-tempat/page";
import DaftarPage from "./_home/informasi/daftar/page";
import InformasiPage from "./_home/informasi/[slug]/page";
import InformasiFaqPage from "./_home/informasi/faq/page";
import LokasiPage from "./_home/lokasi/page";
import DetailLokasi from "./_home/lokasi/DetailLokasi";
import ArtikelPage from "./_home/artikel/page";
import BukuTamuPage from "./_home/buku-tamu/page";
import KontakPage from "./_home/kontak/page";
import TimPage from "./_home/tim/page";

export default async function HalamanHome({
  searchParams,
}: {
  searchParams: Promise<{
    __informasi?: string;
    __lokasi?: string;
    __lokasi_id?: string;
    __artikel?: string;
    __buku_tamu?: string;
    __kontak?: string;
    __tim?: string;
    tahap?: string;
    kelas_id?: string;
    lokasi_id?: string;
    lokasi?: string;
    materi_id?: string;
    materi?: string;
    tanggal?: string;
    jadwal_id?: string;
    jam?: string;
  }>;
}) {
  const {
    __informasi,
    __lokasi,
    __lokasi_id,
    __artikel,
    __buku_tamu,
    __kontak,
    __tim,
    tahap,
    kelas_id,
    lokasi_id,
    lokasi,
    materi_id,
    materi,
    tanggal,
    jadwal_id,
    jam,
  } = await searchParams;

  if (__informasi === "index") {
    redirect("/informasi/profil-blc");
  }
  if (__informasi === "pilih-tempat") {
    return (
      <div className="public-landing min-h-screen bg-gray-50 text-slate-700">
        <Navbar />
        <div className="pt-16">
          <PilihTempatPage />
        </div>
        <Footer />
      </div>
    );
  }
  if (__informasi === "daftar") {
    if (!kelas_id && tahap !== "form" && !(lokasi_id && lokasi && materi_id && materi && tanggal && jadwal_id && jam)) {
      return <PilihTempatPage />;
    }
    return (
      <div className="public-landing min-h-screen bg-gray-50 text-slate-700">
        <Navbar />
        <div className="pt-16">
          <Suspense fallback={<p className="p-10 text-center text-sm">Memeriksa pilihan kelas...</p>}>
            <DaftarPage />
          </Suspense>
        </div>
        <Footer />
      </div>
    );
  }
  if (__informasi === "faq") return <InformasiFaqPage />;
  if (__informasi) return <InformasiPage slugProp={__informasi} />;
  if (__lokasi === "index") return <LokasiPage />;
  if (__lokasi === "detail" && __lokasi_id) {
    return <DetailLokasi id={__lokasi_id} />;
  }
  if (__artikel === "index") return <ArtikelPage />;
  if (__buku_tamu === "index") {
    return (
      <div className="public-landing min-h-screen bg-gray-50 text-slate-700">
        <Navbar />
        <div className="pt-16">
          <BukuTamuPage />
        </div>
        <Footer />
      </div>
    );
  }
  if (__kontak === "index") return <KontakPage />;
  if (__tim === "index") {
    return (
      <div className="public-landing min-h-screen bg-white text-slate-700">
        <Navbar />
        <main className="pt-20">
          <TimPage />
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="public-landing bg-mesh-blc relative min-h-screen overflow-hidden text-slate-700">
      {/* Lapisan 1: Grid arsitektur modern dengan masking kedalaman */}
      <div
        aria-hidden="true"
        className="bg-grid-dimension pointer-events-none fixed inset-0 z-0 [mask-image:radial-gradient(ellipse_at_center,black_45%,transparent_95%)]"
      />

      <Navbar />
      <main id="landing-content" className="relative z-10">
        <Beranda />
        <MarqueeBLC />
        <ProfilBLC />
        <BerandaArtikelTerbaru />
        <BerandaLokasi />
        <Tim />
        <Testimoni />
        <ScrollReveal containerId="landing-content" />
      </main>
      <Footer />
    </div>
  );
}
