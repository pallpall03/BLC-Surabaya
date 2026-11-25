"use client";

import { useEffect, useState } from "react";
import { ambilTestimoni, type Testimoni as DataTestimoni } from "../administrator/testimoni/data";

export default function Testimoni() {
  const [daftar, setDaftar] = useState<DataTestimoni[]>([]);

  useEffect(() => {
    let aktif = true;
    const muat = async () => {
      try {
        const data = await ambilTestimoni();
        if (aktif) {
          setDaftar(
            data
              .filter((item) => item.status === "aktif")
              .sort(
                (a, b) =>
                  new Date(b.updatedAt ?? b.createdAt ?? 0).getTime() -
                  new Date(a.updatedAt ?? a.createdAt ?? 0).getTime()
              )
          );
        }
      } catch (error) {
        console.error("Gagal memuat testimoni:", error);
      }
    };
    const perbarui = (event: StorageEvent) => {
      if (event.key === "blc-testimoni" || event.key === null) muat();
    };

    muat();
    window.addEventListener("storage", perbarui);
    window.addEventListener("testimoni-berubah", muat);
    return () => {
      aktif = false;
      window.removeEventListener("storage", perbarui);
      window.removeEventListener("testimoni-berubah", muat);
    };
  }, []);

  return (
    <section id="testimoni" className="scroll-mt-20 bg-slate-50 px-4 py-20 sm:px-6">
      <div className="mx-auto max-w-6xl">
      <div className="mb-10 text-center">
        <h2 className="text-3xl font-extrabold text-slate-800">Testimonials</h2>
        <p className="mx-auto mt-3 max-w-2xl text-slate-500">Beberapa hasil timbal balik pengunjung dan peserta yang telah mengikuti Broadband Learning Center Surabaya.</p>
        <span className="mx-auto mt-5 block h-1 w-16 rounded-full bg-orange-500" />
      </div>
      {daftar.length === 0 ? (
        <p className="text-center text-sm text-slate-400">Belum ada testimoni yang ditampilkan.</p>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {daftar.map((item) => (
            <figure key={item.id} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <blockquote className="text-sm leading-6 text-slate-600">“{item.isi}”</blockquote>
              <figcaption className="mt-5 border-t border-slate-100 pt-4">
                <p className="font-semibold text-slate-800">{item.nama}</p>
              </figcaption>
            </figure>
          ))}
        </div>
      )}
      </div>
    </section>
  );
}
