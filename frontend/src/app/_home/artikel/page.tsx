import PublicPageHeader from "../PublicPageHeader";
import DaftarArtikel from "./DaftarArtikel";

export default function ArtikelPage() {
  return (
    <>
      <PublicPageHeader
        eyebrow="BLC Surabaya"
        title="Artikel"
        description="Berita, informasi, dan kegiatan terbaru dari Broadband Learning Center Surabaya."
      />
      <div className="mx-auto max-w-7xl px-6 py-16 sm:px-8">
        <DaftarArtikel />
      </div>
    </>
  );
}
