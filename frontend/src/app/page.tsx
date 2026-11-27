import Navbar from "./_home/Navbar";
import Beranda from "./_home/Beranda";
import MarqueeBLC from "./_home/MarqueeBLC";
import ArtikelTerbaru from "./_home/artikel/ArtikelTerbaru";
import Lokasi from "./_home/lokasi/Lokasi";
import Tim from "./_home/Tim";
import Testimoni from "./_home/Testimoni";
import Footer from "./_home/Footer";
import Latar3DSegitiga from "./_home/Latar3DSegitiga";

export default function HalamanHome() {
  return (
    <div className="bg-mesh-blc relative min-h-screen overflow-hidden text-slate-700">
      {/* Lapisan 1: Grid arsitektur modern dengan masking kedalaman */}
      <div
        aria-hidden="true"
        className="bg-grid-dimension pointer-events-none fixed inset-0 z-0 [mask-image:radial-gradient(ellipse_at_center,black_45%,transparent_95%)]"
      />

      {/* Lapisan 2: Terowongan Partikel Segitiga 3D */}
      <Latar3DSegitiga />

      {/* Lapisan 3: Aura cahaya kuning-oranye bergerak */}
      <div
        aria-hidden="true"
        className="orb-drift pointer-events-none fixed -left-40 top-24 z-0 h-[30rem] w-[30rem] rounded-full bg-amber-300/30 blur-3xl"
      />
      <div
        aria-hidden="true"
        className="orb-drift pointer-events-none fixed -right-32 top-1/3 z-0 h-[32rem] w-[32rem] rounded-full bg-orange-300/25 blur-3xl"
        style={{ animationDelay: "4s" }}
      />
      <div
        aria-hidden="true"
        className="orb-drift pointer-events-none fixed bottom-10 left-1/4 z-0 h-80 w-80 rounded-full bg-yellow-300/25 blur-3xl"
        style={{ animationDelay: "7s" }}
      />

      {/* Lapisan 4: Elemen 3D Glass Prism & Rings untuk kesan dimensi */}
      <div
        aria-hidden="true"
        className="anim-float-3d glass-prism pointer-events-none fixed left-6 top-1/3 z-0 hidden h-28 w-28 rounded-3xl lg:block"
      />
      <div
        aria-hidden="true"
        className="anim-float-3d glass-prism pointer-events-none fixed right-10 top-1/4 z-0 hidden h-36 w-36 rounded-[2.2rem] lg:block"
        style={{ animationDelay: "2.5s" }}
      />
      <div
        aria-hidden="true"
        className="info-spin pointer-events-none fixed -left-24 bottom-24 z-0 hidden h-72 w-72 rounded-full border-[18px] border-amber-300/20 lg:block"
      />
      <div
        aria-hidden="true"
        className="anim-float-3d glass-prism pointer-events-none fixed bottom-32 right-16 z-0 hidden h-24 w-24 rounded-full lg:block"
        style={{ animationDelay: "5s" }}
      />

      <Navbar />
      <main className="relative z-10">
        <Beranda />
        <MarqueeBLC />
        <ArtikelTerbaru />
        <Lokasi />
        <Tim />
        <Testimoni />
      </main>
      <Footer />
    </div>
  );
}
