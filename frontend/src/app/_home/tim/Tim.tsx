"use client";

import { useEffect, useState } from "react";
import { Users } from "lucide-react";
import { ambilTimBlc, type TimBlc } from "../../administrator/tim_blc/data";

const timCadangan: TimBlc[] = [
  {
    id: 1,
    username: "instruktur1",
    nama_lengkap: "Bakuh Cahyo Sampurno",
    email: "bakuh@surabaya.go.id",
    role: "instruktur",
    avatar: "",
    is_delete: false,
  },
  {
    id: 2,
    username: "instruktur2",
    nama_lengkap: "Rina Kusuma",
    email: "rina@surabaya.go.id",
    role: "instruktur",
    avatar: "",
    is_delete: false,
  },
  {
    id: 3,
    username: "operator1",
    nama_lengkap: "Dimas Pratama",
    email: "dimas@surabaya.go.id",
    role: "operator",
    avatar: "",
    is_delete: false,
  },
  {
    id: 4,
    username: "admin1",
    nama_lengkap: "Sari Wulandari",
    email: "sari@surabaya.go.id",
    role: "administrator",
    avatar: "",
    is_delete: false,
  },
];

export default function Tim() {
  const [daftar, setDaftar] = useState<TimBlc[]>(timCadangan);

  useEffect(() => {
    let aktif = true;
    const muat = async () => {
      try {
        const data = await ambilTimBlc();
        if (aktif && Array.isArray(data)) {
          const hasil = data.filter((anggota) => !anggota.is_delete);
          if (hasil.length > 0) setDaftar(hasil);
        }
      } catch (error) {
        console.error("Gagal memuat tim BLC:", error);
      }
    };
    const perbarui = (event: StorageEvent) => {
      if (event.key === "blc-tim-admin" || event.key === null) muat();
    };

    muat();
    window.addEventListener("storage", perbarui);
    window.addEventListener("tim-blc-berubah", muat);
    return () => {
      aktif = false;
      window.removeEventListener("storage", perbarui);
      window.removeEventListener("tim-blc-berubah", muat);
    };
  }, []);

  return (
    <section id="tim" className="relative scroll-mt-20 overflow-hidden px-4 py-20 sm:px-6">
      <div className="relative mx-auto max-w-6xl">
        <div className="mb-12 text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/70 bg-amber-100/80 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.2em] text-amber-800 backdrop-blur">
            <Users size={13} className="text-orange-500" />
            Tim Kami
          </span>
          <h2 className="mt-3 text-3xl font-black tracking-tight text-slate-900 sm:text-4xl">
            Tim <span className="text-orange-500">BLC Surabaya</span>
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-slate-600 sm:text-base">
            Kenali tim dan instruktur yang mendukung kegiatan belajar di BLC Surabaya.
          </p>
          <span className="mx-auto mt-5 block h-1.5 w-16 rounded-full bg-gradient-to-r from-amber-400 to-orange-500" />
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {daftar.map((anggota) => {
            return (
              <article
                key={anggota.id}
                className="glass-amber-strong overflow-hidden rounded-3xl text-center"
              >
                {anggota.avatar?.startsWith("data:") ||
                anggota.avatar?.startsWith("http") ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={anggota.avatar}
                    alt={anggota.nama_lengkap}
                    className="h-52 w-full object-cover"
                  />
                ) : (
                  <div className="flex h-52 items-center justify-center bg-gradient-to-br from-amber-100/80 via-yellow-50 to-orange-100 text-5xl font-black text-orange-500">
                    {anggota.nama_lengkap.charAt(0).toUpperCase()}
                  </div>
                )}
                <div className="p-5">
                  <h3 className="font-extrabold text-slate-900">
                    {anggota.nama_lengkap}
                  </h3>
                  <span className="mt-2 inline-block rounded-full bg-amber-200/75 px-3 py-0.5 text-xs font-bold capitalize text-amber-900">
                    {anggota.role}
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
