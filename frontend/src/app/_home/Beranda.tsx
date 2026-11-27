"use client";

import { useEffect, useState } from "react";
import { ArrowRight, Sparkles } from "lucide-react";
import { ambilBeranda, berandaAwal, type Beranda as DataBeranda } from "../administrator/konten/data";

const slideTambahan = [
  "https://blc.surabaya.go.id/asset/new2/images/svg/slide-1.svg",
  "https://blc.surabaya.go.id/asset/new2/images/svg/slide-2.svg",
  "https://blc.surabaya.go.id/asset/new2/images/svg/slide-3.svg",
];
const totalSlide = 1 + slideTambahan.length;

export default function Beranda() {
  const [d, setD] = useState<DataBeranda>(berandaAwal);
  const [slideAktif, setSlideAktif] = useState(0);

  useEffect(() => {
    let aktif = true;
    const muat = () => {
      void ambilBeranda().then((data) => {
        if (aktif) setD(data);
      });
    };
    const perbarui = (event: StorageEvent) => {
      if (event.key === "blc-konten-beranda" || event.key === null) muat();
    };
    muat();
    window.addEventListener("storage", perbarui);
    window.addEventListener("konten-berubah", muat);
    return () => {
      aktif = false;
      window.removeEventListener("storage", perbarui);
      window.removeEventListener("konten-berubah", muat);
    };
  }, []);

  return (
    <>
      <section
        id="beranda"
        className="relative min-h-[640px] overflow-hidden bg-[url('https://blc.surabaya.go.id/asset/new2/images/slider/2.jpg')] bg-cover bg-center pt-20"
      >
        <div className="absolute inset-0 bg-[linear-gradient(95deg,rgba(255,250,240,0.96)_0%,rgba(254,243,199,0.84)_42%,rgba(255,250,240,0.22)_82%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_82%_45%,rgba(251,191,36,0.24),transparent_32%)]" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-8 top-32 h-32 w-32 bg-[radial-gradient(#f59e0b_1.5px,transparent_1.5px)] bg-[size:16px_16px] opacity-25"
        />

        {slideTambahan.map((src, i) => (
          <div
            key={src}
            className={`absolute inset-y-0 right-0 w-full bg-contain bg-right bg-no-repeat ${
              slideAktif === i + 1 ? "opacity-100" : "opacity-0"
            }`}
            style={{ backgroundImage: `url('${src}')` }}
          />
        ))}

        <div className="relative mx-auto flex min-h-[620px] max-w-6xl items-center px-4 sm:px-6">
          <div className="max-w-xl">
            <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-amber-300/70 bg-amber-100/80 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-amber-800 shadow-sm backdrop-blur">
              <Sparkles size={14} className="text-orange-500" />
              {d.lencana || "Pelatihan Digital Gratis Surabaya"}
            </span>
            <h1 className="text-4xl font-black leading-tight tracking-tight text-slate-900 sm:text-5xl">
              {d.judul}
              <span className="mt-2 block bg-gradient-to-r from-orange-500 via-amber-500 to-orange-600 bg-clip-text text-transparent">
                {d.sorot}
              </span>
            </h1>
            {d.deskripsi && (
              <p className="mt-5 max-w-lg text-slate-600">
                {d.deskripsi}
              </p>
            )}

            <div className="mt-8 flex flex-wrap gap-3">
              {d.tombolUtama && (
                <a
                  href="/informasi"
                  className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#f7931e] to-[#fbbf24] px-7 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-amber-300/50 hover:shadow-xl"
                >
                  {d.tombolUtama} <ArrowRight size={16} />
                </a>
              )}
              <a
                href="#lokasi"
                className="glass-amber rounded-full px-6 py-3.5 text-sm font-bold text-amber-900"
              >
                {d.tombolKedua || "Lihat Lokasi BLC"}
              </a>
            </div>
          </div>
        </div>

        <div className="absolute bottom-6 left-1/2 z-10 flex -translate-x-1/2 gap-2 rounded-full border border-amber-200/70 bg-white/70 px-3 py-1.5 backdrop-blur">
          {Array.from({ length: totalSlide }).map((_, i) => (
            <button
              key={i}
              onClick={() => setSlideAktif(i)}
              aria-label={`Slide ${i + 1}`}
              className={`h-2 rounded-full ${
                i === slideAktif ? "w-6 bg-orange-500" : "w-2 bg-amber-300"
              }`}
            />
          ))}
        </div>
      </section>

      {d.statistik.length > 0 && (
        <section aria-label="Peserta BLC" className="relative z-10 -mt-6 px-4 pb-10 sm:px-6">
          <div className="mx-auto grid max-w-4xl grid-cols-1 gap-5 sm:grid-cols-3">
            {d.statistik.map((s, i) => (
              <div
                key={i}
                className="glass-amber-strong rounded-3xl p-6 text-center"
              >
                <p className="bg-gradient-to-r from-orange-600 to-amber-500 bg-clip-text text-3xl font-black text-transparent sm:text-4xl">
                  {s.angka}
                </p>
                <p className="mt-1 text-xs font-bold uppercase tracking-wider text-amber-900/75 sm:text-sm">
                  {s.label}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
