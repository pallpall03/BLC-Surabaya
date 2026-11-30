import PublicPageHeader from "../PublicPageHeader";
import Faq from "./Faq";

export default function FaqPage() {
  return (
    <>
      <PublicPageHeader
        eyebrow="Pusat Bantuan"
        title="FAQ"
        description="Temukan jawaban untuk pertanyaan yang sering diajukan tentang layanan BLC Surabaya."
      />
      <div className="mx-auto max-w-7xl px-6 py-16 sm:px-8">
        <Faq />
      </div>
    </>
  );
}
