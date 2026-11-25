"use client";

import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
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

  useEffect(() => {
    const timer = setInterval(
      () => setSlideAktif((i) => (i + 1) % totalSlide),
      5000
    );
    return () => clearInterval(timer);
  }, []);

  return (
    <>
      <section
        id="beranda"
        className="relative min-h-[620px] overflow-hidden bg-[url('https://blc.surabaya.go.id/asset/new2/images/slider/2.jpg')] bg-cover bg-center pt-20"
      >
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(255,255,255,.96)_0%,rgba(255,255,255,.86)_38%,rgba(255,255,255,.12)_78%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_82%_48%,rgba(249,115,22,.16),transparent_25%)]" />

        {slideTambahan.map((src, i) => (
          <div
            key={src}
            className={`absolute inset-y-0 right-0 w-full bg-contain bg-right bg-no-repeat transition-opacity duration-1000 ${
              slideAktif === i + 1 ? "opacity-100" : "opacity-0"
            }`}
            style={{ backgroundImage: `url('${src}')` }}
          />
        ))}

        <div className="relative mx-auto flex min-h-[620px] max-w-6xl items-center px-4 sm:px-6">
          <div className="max-w-xl">
          {d.lencana && (
            <span className="inline-block rounded-full bg-orange-100 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-orange-600">
              {d.lencana}
            </span>
          )}
          <h1 className="text-4xl font-extrabold leading-tight tracking-tight text-slate-800 sm:text-5xl">
            {d.judul}
            <span className="mt-2 block text-orange-500">{d.sorot}</span>
          </h1>
          {d.deskripsi && <p className="mt-5 max-w-lg text-slate-600">{d.deskripsi}</p>}

          <div className="mt-8 flex flex-wrap gap-3">
            {d.tombolUtama && (
              <a
                href="#informasi"
                className="inline-flex items-center gap-2 rounded-md bg-orange-500 px-7 py-3 text-sm font-bold text-white shadow-lg shadow-orange-200 transition hover:bg-orange-600"
              >
                {d.tombolUtama} <ArrowRight size={16} />
              </a>
            )}
            {d.tombolKedua && (
              <a
                href="#lokasi"
                className="rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                {d.tombolKedua}
              </a>
            )}
          </div>
          </div>
        </div>

        <div className="absolute bottom-6 left-1/2 z-10 flex -translate-x-1/2 gap-2">
          {Array.from({ length: totalSlide }).map((_, i) => (
            <button
              key={i}
              onClick={() => setSlideAktif(i)}
              aria-label={`Slide ${i + 1}`}
              className={`h-2 rounded-full transition-all ${
                i === slideAktif ? "w-6 bg-orange-500" : "w-2 bg-orange-300"
              }`}
            />
          ))}
        </div>
      </section>

      {d.statistik.length > 0 && (
        <section aria-label="Peserta BLC" className="bg-slate-50 px-4 py-14 sm:px-6">
          <div
            className="mx-auto grid max-w-4xl grid-cols-1 gap-5 sm:grid-cols-3"
          >
            {d.statistik.map((s, i) => (
              <div key={i} className="rounded-2xl border border-slate-200 bg-white p-5 text-center shadow-sm">
                <p className="text-2xl font-extrabold text-orange-500 sm:text-3xl">{s.angka}</p>
                <p className="mt-1 text-xs text-slate-500 sm:text-sm">{s.label}</p>
              </div>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
