"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, Menu, X } from "lucide-react";
import { ambilTestimoni, menuNavbar } from "./data";
import { ambilInformasi, type Informasi } from "../administrator/konten/data";
import { ambilIkon } from "@/app/administrator/konten/ikon";

export default function Navbar() {
  const router = useRouter();
  const [aktif, setAktif] = useState<string>("beranda");
  const [mobile, setMobile] = useState<boolean>(false);
  const [infoBuka, setInfoBuka] = useState<boolean>(false);
  const [daftarInfo, setDaftarInfo] = useState<Informasi[]>([]);
  const infoRef = useRef<HTMLDivElement>(null);
  const idSection = menuNavbar.map((m) => m.id);

  function ke(id: string) {
    setMobile(false);
    setInfoBuka(false);
    if (id === "buku-tamu") {
      router.push("/buku-tamu");
      return;
    }
    if (id === "kontak") {
      router.push("/kontak");
      return;
    }
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView();
    } else {
      router.push(`/#${id}`);
    }
  }

  function alamatInformasi(slug: string) {
    const halamanTetap: Record<string, string> = {
      "profil-blc": "/informasi#profil",
      "janji-layanan": "/informasi#janji-layanan",
      "standar-layanan": "/informasi#standar-layanan",
      belajar: "/informasi#belajar",
      daftar: "/informasi#daftar",
    };
    return halamanTetap[slug] || `/informasi/${slug}`;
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
    const pengamat = new IntersectionObserver(
      (entri) => {
        entri.forEach((e) => {
          if (e.isIntersecting) setAktif(e.target.id);
        });
      },
      { rootMargin: "-40% 0px -55% 0px" }
    );
    idSection.forEach((id) => {
      const el = document.getElementById(id);
      if (el) pengamat.observe(el);
    });
    return () => pengamat.disconnect();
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
      aktif === id
        ? "bg-amber-100/90 text-orange-600 shadow-sm"
        : "text-slate-700 hover:bg-amber-50 hover:text-orange-600"
    }`;

  return (
    <header className="fixed inset-x-0 top-4 z-50 flex justify-center px-4">
      <nav className="relative w-full max-w-6xl rounded-full border border-amber-200/70 bg-amber-50/80 px-3 py-2 shadow-lg shadow-amber-900/5 backdrop-blur-xl">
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
                    onClick={() => setInfoBuka((b) => !b)}
                    className={`flex items-center gap-1 ${kelasMenu(m.id)}`}
                  >
                    {m.label}
                    <ChevronDown
                      size={14}
                      className={infoBuka ? "rotate-180" : ""}
                    />
                  </button>
                  {infoBuka && (
                    <div className="absolute left-0 mt-3 w-56 overflow-hidden rounded-2xl border border-amber-200/80 bg-white/95 p-2 shadow-xl shadow-amber-200/40 backdrop-blur-xl">
                      <button
                        onClick={() => {
                          setInfoBuka(false);
                          router.push("/informasi");
                        }}
                        className="mb-1 flex w-full items-center rounded-lg bg-amber-50 px-3 py-2 text-left text-sm font-semibold text-orange-700 hover:bg-amber-100"
                      >
                        Semua Informasi
                      </button>
                      {daftarInfo.length === 0 ? (
                        <p className="px-3 py-2 text-sm text-slate-400">Belum ada informasi.</p>
                      ) : (
                        daftarInfo.map((item) => {
                          const Ikon = ambilIkon(item.ikon);
                          return (
                            <button
                              key={item.id}
                              onClick={() => {
                                setInfoBuka(false);
                                router.push(alamatInformasi(item.slug));
                              }}
                              className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm text-slate-600 hover:bg-amber-50 hover:text-orange-600"
                            >
                              <Ikon size={16} /> {item.judul}
                            </button>
                          );
                        })
                      )}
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
        </div>

        {/* MENU HP */}
        {mobile && (
          <div className="mt-2 space-y-1 border-t border-amber-100 px-2 pb-2 pt-3 md:hidden">
            {menuNavbar.map((m) =>
              m.anak ? (
                <div key={m.label}>
                  <button
                    onClick={() => {
                      setMobile(false);
                      router.push("/informasi");
                    }}
                    className={`block w-full text-left ${kelasMenu(m.id)}`}
                  >
                    Semua {m.label}
                  </button>
                  <div className="ml-3 border-l border-amber-100 pl-3">
                    {daftarInfo.map((item) => (
                      <button
                        key={item.id}
                        onClick={() => {
                          setMobile(false);
                          router.push(alamatInformasi(item.slug));
                        }}
                        className="block w-full rounded-lg px-3 py-2 text-left text-sm text-slate-600 hover:bg-amber-50"
                      >
                        {item.judul}
                      </button>
                    ))}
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
    </header>
  );
}
