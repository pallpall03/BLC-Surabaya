import Navbar from "./_home/Navbar";
import Beranda from "./_home/Beranda";
import Informasi from "./_home/Informasi";
import ArtikelTerbaru from "./_home/ArtikelTerbaru";
import Testimoni from "./_home/Testimoni";
import Lokasi from "./_home/Lokasi";

export default function HalamanHome() {
  return (
    <div className="min-h-screen bg-white text-slate-700">
      <Navbar />
      <main>
        <Beranda />
        <Informasi />
        <ArtikelTerbaru />
        <Lokasi />
        <Testimoni />
      </main>
      <footer className="bg-slate-800 text-slate-300">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-2">
          <div>
            <div className="flex items-center gap-3">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-orange-500 text-lg font-black text-white">blc</span>
              <span className="font-bold text-white">Broadband Learning Center<br />Surabaya</span>
            </div>
            <p className="mt-5 max-w-md text-sm leading-7 text-slate-400">
              Broadband Learning Center adalah program Pemerintah Kota Surabaya yang menyediakan pelatihan komputer dengan Gratis yang tersebar di seluruh Kota Surabaya.
            </p>
            <div className="mt-5 flex gap-3">
              <a href="https://twitter.com/blcsurabaya" target="_blank" rel="noreferrer" aria-label="Twitter" className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-600 text-xs font-bold text-slate-300 hover:border-orange-500 hover:text-orange-400">X</a>
              <a href="https://web.facebook.com/pg/blc.sby" target="_blank" rel="noreferrer" aria-label="Facebook" className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-600 text-xs font-bold text-slate-300 hover:border-orange-500 hover:text-orange-400">f</a>
              <a href="https://www.instagram.com/blc_surabaya" target="_blank" rel="noreferrer" aria-label="Instagram" className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-600 text-xs font-bold text-slate-300 hover:border-orange-500 hover:text-orange-400">ig</a>
            </div>
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">Useful Links</h3>
            <div className="mt-5 grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
              <a className="hover:text-orange-400" href="/">Beranda</a>
              <a className="hover:text-orange-400" href="/#artikel">Artikel</a>
              <a className="hover:text-orange-400" href="/informasi/profil">Tentang BLC</a>
              <a className="hover:text-orange-400" href="/#lokasi">Lokasi</a>
              <a className="hover:text-orange-400" href="/informasi/janji-layanan">Maklumat Pelayanan</a>
              <a className="hover:text-orange-400" href="/buku-tamu">Buku Tamu</a>
              <a className="hover:text-orange-400" href="/informasi/standar-layanan">Standar Pelayanan</a>
              <a className="hover:text-orange-400" href="/kontak">Kontak</a>
              <a className="hover:text-orange-400" href="/informasi/belajar">Pembelajaran</a>
              <a className="hover:text-orange-400" href="/informasi/daftar">Pendaftaran</a>
              <a className="hover:text-orange-400" href="/informasi/faq">FAQ</a>
            </div>
          </div>
        </div>
        <div className="border-t border-slate-700 py-5 text-center text-sm text-slate-400">
          © {new Date().getFullYear()} <strong className="text-white">Broadband Learning Center Surabaya</strong>. All Rights Reserved
        </div>
      </footer>
    </div>
  );
}