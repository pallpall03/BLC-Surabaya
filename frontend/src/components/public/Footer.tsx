import Link from "next/link";

const tautanUtama = [
  { label: "Beranda", href: "/" },
  { label: "Tentang BLC", href: "/tentang" },
  { label: "Artikel", href: "/artikel" },
  { label: "Lokasi", href: "/lokasi" },
  { label: "Buku Tamu", href: "/buku-tamu" },
];

const tautanInformasi = [
  { label: "Maklumat", href: "/informasi/janji-layanan" },
  { label: "Profil BLC", href: "/informasi/profil-blc" },
  { label: "Standar Layanan", href: "/informasi/standar-layanan" },
  { label: "Belajar", href: "/informasi/belajar" },
  { label: "Pendaftaran", href: "/informasi/daftar" },
];

export default function Footer() {
  return (
    <footer className="relative overflow-hidden bg-[#102033] text-white">
      <div className="mx-auto grid max-w-6xl gap-8 px-6 py-6 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr] lg:px-8">
        <div>
          <Link href="/" className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-orange-500 text-sm font-extrabold text-white">
              blc
            </span>
            <span>
              <span className="block text-base font-bold">BLC Surabaya</span>
              <span className="block text-[11px] text-slate-300">Broadband Learning Center Surabaya</span>
            </span>
          </Link>
          <p className="mt-3 max-w-md text-sm leading-6 text-slate-300">
            BLC Surabaya berkomitmen untuk memberikan pelayanan terbaik bagi masyarakat Kota Surabaya.
          </p>
        </div>

        <div>
          <h2 className="text-sm font-semibold text-slate-100">Useful Links</h2>
          <ul className="mt-3 space-y-1.5">
            {tautanUtama.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="text-sm text-slate-300 transition hover:text-orange-400">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="text-sm font-semibold text-slate-100">Informasi</h2>
          <ul className="mt-3 space-y-1.5">
            {tautanInformasi.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="text-sm text-slate-300 transition hover:text-orange-400">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="bg-orange-500 px-6 py-3 text-center text-xs font-medium text-white">
        © {new Date().getFullYear()} BLC Surabaya. Semua Hak Dilindungi.
      </div>
    </footer>
  );
}
