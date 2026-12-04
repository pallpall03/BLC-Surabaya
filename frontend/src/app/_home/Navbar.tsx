"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ChevronDown, ChevronUp, HelpCircle, MapPin, Menu, X } from "lucide-react";
import { menuNavbar } from "./data";
import { ambilInformasi, type Informasi } from "../administrator/konten/data";
import { ambilIkon } from "@/app/administrator/konten/ikon";

const ruteMenu: Record<string, string> = {
  beranda: "/",
  artikel: "/artikel",
  lokasi: "/lokasi",
  tim: "/tim",
  "buku-tamu": "/buku-tamu",
  kontak: "/kontak",
};

export default function Navbar() {
  const router = useRouter();
  const pathname = usePathname();
  const [mobile, setMobile] = useState<boolean>(false);
  const [infoBuka, setInfoBuka] = useState<boolean>(false);
  const [daftarInfo, setDaftarInfo] = useState<Informasi[]>([]);
  const [sudahScroll, setSudahScroll] = useState(false);
  const [navTerbuka, setNavTerbuka] = useState(false);
  const infoRef = useRef<HTMLDivElement>(null);

  const aktifRute = pathname?.startsWith("/lokasi")
    ? "lokasi"
    : pathname?.startsWith("/artikel")
      ? "artikel"
      : pathname?.startsWith("/tim")
        ? "tim"
      : pathname?.startsWith("/buku-tamu")
        ? "buku-tamu"
        : pathname?.startsWith("/kontak")
          ? "kontak"
          : pathname?.startsWith("/informasi") || pathname?.startsWith("/belajar")
            ? "informasi"
            : null;
  const aktifMenu = aktifRute ?? "beranda";

  function ke(id: string) {
    setMobile(false);
    setInfoBuka(false);
    setNavTerbuka(false);
    const rute = ruteMenu[id];
    if (!rute) {
      console.error(`Rute navbar tidak ditemukan untuk menu "${id}".`);
      return;
    }

    if (rute === "/" && pathname === "/") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    router.push(rute);
  }

  useEffect(() => {
    function perbaruiStatusScroll() {
      const tergulung = window.scrollY > 100;
      setSudahScroll(tergulung);
      if (!tergulung) setNavTerbuka(false);
    }

    perbaruiStatusScroll();
    window.addEventListener("scroll", perbaruiStatusScroll, { passive: true });
    return () => window.removeEventListener("scroll", perbaruiStatusScroll);
  }, []);

  function alamatInformasi(slug: string) {
    // Menu "Daftar" langsung membuka daftar pelatihan (pilih kelas, jadwal, dan kuota peserta).
    if (slug === "daftar") return "/informasi/pilih-tempat";
    return `/informasi/${slug}`;
  }

  useEffect(() => {
    const muat = () => {
      void ambilInformasi().then((data) =>
        setDaftarInfo(data.filter((i) => i.aktif).sort((a, b) => a.urutan - b.urutan))
      );
    };
    muat();
    window.addEventListener("konten-berubah", muat);
    const perbarui = (event: StorageEvent) => {
      if (event.key === "blc-konten-informasi" || event.key === null) muat();
    };
    window.addEventListener("storage", perbarui);
    return () => {
      window.removeEventListener("konten-berubah", muat);
      window.removeEventListener("storage", perbarui);
    };
  }, []);

  useEffect(() => {
    function klikLuar(e: MouseEvent) {
      if (infoRef.current && !infoRef.current.contains(e.target as Node)) setInfoBuka(false);
    }
    document.addEventListener("mousedown", klikLuar);
    return () => document.removeEventListener("mousedown", klikLuar);
  }, []);

  const kelasMenu = (id: string) =>
    `rounded-full px-3.5 py-2 text-sm font-semibold ${
      aktifMenu === id
        ? "bg-amber-100/90 text-orange-600 shadow-sm"
        : "text-slate-700 hover:bg-amber-50 hover:text-orange-600"
    }`;
  const daftarInfoLain = daftarInfo.filter(
    (item) => !["daftar", "pilih-tempat", "pendaftaran"].includes(item.slug)
  );

  return (
    <header className={`pointer-events-none fixed inset-x-0 top-4 z-50 flex justify-center px-4 ${pathname === "/" && !sudahScroll ? "lg:pr-36" : ""}`}>
      {sudahScroll && !navTerbuka ? (
        <button
          type="button"
          onClick={() => setNavTerbuka(true)}
          aria-label="Buka navigasi BLC"
          aria-expanded={false}
          aria-controls="blc-navigation"
          className="pointer-events-auto flex h-14 w-14 items-center justify-center rounded-full border border-amber-200/70 bg-amber-50/90 p-1.5 shadow-lg shadow-amber-900/10 backdrop-blur-xl"
        >
          <Image
            src="/blc/logo-blc-icon.png"
            alt=""
            width={44}
            height={44}
            className="h-11 w-11 object-contain"
          />
        </button>
      ) : (
      <nav id="blc-navigation" className="pointer-events-auto relative w-full max-w-6xl rounded-full border border-amber-200/70 bg-amber-50/80 px-3 py-2 shadow-lg shadow-amber-900/5 backdrop-blur-xl">
        <div className="flex items-center justify-between">
          <button onClick={() => ke("beranda")} className="flex items-center gap-2">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-orange-500 to-amber-500 text-xl font-black text-white shadow-md shadow-orange-200">
              blc
            </span>
            <span className="text-left font-bold leading-tight tracking-tight text-slate-800">
              <span className="block text-sm text-orange-500">Broadband</span>
              <span className="block text-sm">Learning Center</span>
            </span>
          </button>

          {/* MENU DESKTOP */}
          <div className="hidden items-center gap-1 md:flex">
            {menuNavbar.map((m) =>
              m.anak ? (
                <div key={m.label} className="relative" ref={infoRef}>
                  <button
                    type="button"
                    onClick={() => setInfoBuka((b) => !b)}
                    aria-expanded={infoBuka}
                    className={`flex items-center gap-1 ${kelasMenu(m.id)}`}
                  >
                    {m.label}
                    <ChevronDown
                      size={14}
                      className={`transition-transform ${
                        infoBuka ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {infoBuka && (
                    <div className="absolute left-0 mt-3 w-56 overflow-hidden rounded-2xl border border-amber-200/80 bg-white/95 p-2 shadow-xl shadow-amber-200/40 backdrop-blur-xl">
                      {daftarInfoLain.map((item) => {
                        const Ikon = ambilIkon(item.ikon);
                        return (
                          <button
                            key={item.id}
                            onClick={() => {
                              setInfoBuka(false);
                              setNavTerbuka(false);
                              router.push(alamatInformasi(item.slug));
                            }}
                            className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm text-slate-600 hover:bg-amber-50 hover:text-orange-600"
                          >
                            <Ikon size={16} /> {item.judul}
                          </button>
                        );
                      })}
                      <button
                        onClick={() => {
                          setInfoBuka(false);
                          setNavTerbuka(false);
                          router.push("/informasi/faq");
                        }}
                        className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm text-slate-600 hover:bg-amber-50 hover:text-orange-600"
                      >
                        <HelpCircle size={16} /> FAQ
                      </button>
                      <button
                        onClick={() => {
                          setInfoBuka(false);
                          setNavTerbuka(false);
                          router.push("/informasi/daftar");
                        }}
                        className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm text-slate-600 hover:bg-amber-50 hover:text-orange-600"
                      >
                        <MapPin size={16} /> Pendaftaran
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <button key={m.label} onClick={() => ke(m.id)} className={kelasMenu(m.id)}>
                  {m.label}
                </button>
              )
            )}
          </div>

          <button
            onClick={() => setMobile((b) => !b)}
            aria-label="Buka menu"
            className="rounded-full p-2 text-slate-600 hover:bg-amber-100 md:hidden"
          >
            {mobile ? <X size={22} /> : <Menu size={22} />}
          </button>

          {sudahScroll && navTerbuka && (
            <button
              type="button"
              onClick={() => {
                setNavTerbuka(false);
                setMobile(false);
                setInfoBuka(false);
              }}
              aria-label="Sembunyikan navigasi"
              className="rounded-full p-2 text-slate-600 hover:bg-amber-100"
            >
              <ChevronUp size={22} />
            </button>
          )}
        </div>

        {/* MENU HP */}
        {mobile && (
          <div className="mt-2 space-y-1 border-t border-amber-100 px-2 pb-2 pt-3 md:hidden">
            {menuNavbar.map((m) =>
              m.anak ? (
                <div key={m.label}>
                  <p className={kelasMenu(m.id)}>{m.label}</p>
                  <div className="ml-3 border-l border-amber-100 pl-3">
                    {daftarInfoLain.map((item) => (
                      <button
                        key={item.id}
                        onClick={() => {
                          setMobile(false);
                          setNavTerbuka(false);
                          router.push(alamatInformasi(item.slug));
                        }}
                        className="block w-full rounded-lg px-3 py-2 text-left text-sm text-slate-600 hover:bg-amber-50"
                      >
                        {item.judul}
                      </button>
                    ))}
                    <button
                      onClick={() => {
                        setMobile(false);
                        setNavTerbuka(false);
                        router.push("/informasi/faq");
                      }}
                      className="block w-full rounded-lg px-3 py-2 text-left text-sm text-slate-600 hover:bg-amber-50"
                    >
                      FAQ
                    </button>
                    <button
                      onClick={() => {
                        setMobile(false);
                        setNavTerbuka(false);
                        router.push("/informasi/daftar");
                      }}
                      className="block w-full rounded-lg px-3 py-2 text-left text-sm text-slate-600 hover:bg-amber-50"
                    >
                      Pendaftaran
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  key={m.label}
                  onClick={() => ke(m.id)}
                  className={`block w-full text-left ${kelasMenu(m.id)}`}
                >
                  {m.label}
                </button>
              )
            )}
          </div>
        )}
      </nav>
      )}
    </header>
  );
}
