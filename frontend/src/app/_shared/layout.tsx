import Navbar from "@/components/public/Navbar";
import Footer from "@/components/public/Footer";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="public-landing">
      <Navbar />
      <main>{children}</main>
      {/* pb-24 supaya footer tidak tertutup bottom navigation di HP */}
      <div className="pb-24 lg:pb-0">
        <Footer />
      </div>
    </div>
  );
}