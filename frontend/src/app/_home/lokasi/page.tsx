import PublicPageHeader from "../PublicPageHeader";
import DaftarLokasi from "../kontak/DaftarLokasi";

export default function LokasiPage() {
  return (
    <>
      <PublicPageHeader
        eyebrow="Temukan BLC"
        title="Lokasi BLC"
        description="Pilih Broadband Learning Center terdekat dan temukan layanan yang tersedia di setiap lokasi."
      />
      <div className="mx-auto max-w-7xl px-6 py-16 sm:px-8">
        <DaftarLokasi />
      </div>
    </>
  );
}
