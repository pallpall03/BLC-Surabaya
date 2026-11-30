import { Suspense } from "react";
import Navbar from "./_home/Navbar";
import Beranda from "./_home/Beranda";
import MarqueeBLC from "./_home/MarqueeBLC";
import ProfilBLC from "./_home/ProfilBLC";
import BerandaArtikelTerbaru from "./_home/artikel/BerandaArtikelTerbaru";
import BerandaLokasi from "./_home/lokasi/BerandaLokasi";
import Tim from "./_home/tim/Tim";
import Testimoni from "./_home/Testimoni";
import Footer from "./_home/Footer";
import PilihTempatPage from "./_home/informasi/pilih-tempat/page";
import DaftarPage from "./_home/informasi/daftar/page";

export default async function HalamanHome({
  searchParams,
}: {
  searchParams: Promise<{ __informasi?: string }>;
}) {
  const { __informasi } = await searchParams;

  if (__informasi === "pilih-tempat") return <PilihTempatPage />;
  if (__informasi === "daftar") {
    return (
      <Suspense fallback={<p>Memeriksa pilihan jadwal...</p>}>
        <DaftarPage />
      </Suspense>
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
      <main className="relative z-10">
        <Beranda />
        <MarqueeBLC />
        <ProfilBLC />
        <BerandaArtikelTerbaru />
        <BerandaLokasi />
        <Tim />
        <Testimoni />
      </main>
      <Footer />
    </div>
  );
}
