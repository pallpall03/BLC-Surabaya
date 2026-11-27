"use client";

import { useEffect, useState } from "react";
import { MapPin, Phone, Mail, Clock } from "lucide-react";
import { ambilKontak, kontakAwal, type Kontak } from "../../administrator/konten/data";

export default function HalamanKontak() {
  const [kontak, setKontak] = useState<Kontak>(kontakAwal);

  useEffect(() => {
    let aktif = true;
    const muat = () => {
      void ambilKontak().then((data) => {
        if (aktif) setKontak(data);
      });
    };
    const perbarui = (event: StorageEvent) => {
      if (event.key === "blc-konten-kontak" || event.key === null) muat();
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

  const daftarKontak = [
    { id: 1, label: "Alamat", isi: kontak.alamat, ikon: MapPin },
    { id: 2, label: "Telepon", isi: kontak.telepon, ikon: Phone },
    { id: 3, label: "Email", isi: kontak.email, ikon: Mail },
    { id: 4, label: "Jam Layanan", isi: kontak.jam, ikon: Clock },
  ].filter((item) => item.isi.trim());

  return (
    <main className="max-w-4xl mx-auto px-6 py-12">
      <h1 className="text-3xl font-bold text-orange-600 mb-8">Kontak</h1>

      <div className="grid gap-6 sm:grid-cols-2">
        {daftarKontak.map((k) => {
          const Ikon = k.ikon;
          return (
            <div key={k.id} className="bg-white rounded-xl shadow p-6 flex gap-4">
              <span className="w-12 h-12 rounded-lg bg-orange-100 text-orange-600 flex items-center justify-center shrink-0">
                <Ikon size={24} />
              </span>
              <div>
                <p className="text-sm text-gray-500">{k.label}</p>
                <p className="font-medium">{k.isi}</p>
              </div>
            </div>
          );
        })}
      </div>
    </main>
  );
}
