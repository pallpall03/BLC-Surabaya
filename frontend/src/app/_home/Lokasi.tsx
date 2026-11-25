"use client";

import { useEffect, useState } from "react";
import { MapPin } from "lucide-react";
import { ambilLokasi, type Lokasi as DataLokasi } from "../administrator/lokasi/data";

export default function Lokasi() {
  const [daftar, setDaftar] = useState<DataLokasi[]>([]);

  useEffect(() => {
    let aktif = true;
    const muat = () => {
      void ambilLokasi().then((data) => {
        if (aktif) setDaftar(data.filter((lokasi) => lokasi.status === "aktif"));
      });
    };
    const perbarui = (event: StorageEvent) => {
      if (event.key === "blc-lokasi" || event.key === null) muat();
    };

    muat();
    window.addEventListener("storage", perbarui);
    window.addEventListener("lokasi-berubah", muat);
    return () => {
      aktif = false;
      window.removeEventListener("storage", perbarui);
      window.removeEventListener("lokasi-berubah", muat);
    };
  }, []);

  return (
    <section id="lokasi" className="scroll-mt-20 overflow-hidden bg-white px-4 py-20 sm:px-6">
      <div className="mx-auto max-w-6xl">
      <div className="mb-10 text-center">
        <h2 className="text-3xl font-extrabold text-slate-800">LOKASI</h2>
        <p className="mx-auto mt-3 max-w-2xl text-slate-500">Letak BLC sudah tersebar di beberapa titik daerah Kota Surabaya agar dapat dinikmati masyarakat luas.</p>
        <span className="mx-auto mt-5 block h-1 w-16 rounded-full bg-orange-500" />
      </div>

      <div className="grid items-center gap-8 lg:grid-cols-[1fr_1.25fr]">
        <div className="grid gap-3 sm:grid-cols-2">
          {[
            "Surabaya Timur",
            "Surabaya Selatan",
            "Surabaya Barat",
            "Surabaya Utara",
          ].map((wilayah) => (
            <div key={wilayah} className="rounded-lg border border-slate-200 bg-white p-5 text-center font-bold text-slate-700 shadow-sm">
              <MapPin className="mx-auto mb-2 text-orange-500" size={20} />
              {wilayah}
            </div>
          ))}
        </div>
        <img
          src="https://blc.surabaya.go.id/asset/new2/images/wilayahsby.png"
          alt="Peta lokasi BLC Surabaya"
          className="mx-auto w-full max-w-xl"
        />
      </div>

      <div className="mt-8 text-center">
        <a href="/lokasi" className="inline-flex rounded-md bg-orange-500 px-7 py-3 text-sm font-bold text-white transition hover:bg-orange-600">
          SELENGKAPNYA
        </a>
      </div>
      {daftar.length === 0 ? (
        null
      ) : null}
      </div>
    </section>
  );
}