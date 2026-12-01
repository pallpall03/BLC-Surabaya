import Navbar from "../Navbar";
import Footer from "../Footer";
import DaftarLokasi from "./DaftarLokasi";
import { LokasiBanner } from "./LokasiShared";

export default function LokasiPage() {
  return (
    <div className="public-landing relative min-h-screen overflow-hidden bg-white text-slate-700">
      <Navbar />
      <main className="pt-20">
        <LokasiBanner
          title="Lokasi BLC"
          breadcrumbs={[
            { label: "Beranda", href: "/" },
            { label: "Lokasi" },
          ]}
        />
        <div className="bg-white px-6 py-10 sm:px-8 sm:py-12">
          <DaftarLokasi />
        </div>
      </main>
      <Footer />
    </div>
  );
}
