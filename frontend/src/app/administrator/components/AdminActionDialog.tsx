"use client";

import { useState } from "react";
import { AlertTriangle, Check, Trash2 } from "lucide-react";
import AdminModalPortal from "./AdminModalPortal";

type HasilAksi = { pesan: string; lokal?: boolean };
type Aksi = {
  judul: string;
  deskripsi: string;
  tombol: string;
  judulBerhasil: string;
  jalankan: () => Promise<HasilAksi>;
};

function DialogAksi({ aksi, tutup }: { aksi: Aksi; tutup: () => void }) {
  const [memproses, setMemproses] = useState(false);
  const [galat, setGalat] = useState("");
  const [hasil, setHasil] = useState<HasilAksi | null>(null);

  async function konfirmasi() {
    setMemproses(true);
    setGalat("");
    try {
      setHasil(await aksi.jalankan());
    } catch (error) {
      setGalat(error instanceof Error ? error.message : "Operasi gagal. Silakan coba lagi.");
    } finally {
      setMemproses(false);
    }
  }

  const Ikon = hasil ? (hasil.lokal ? AlertTriangle : Check) : Trash2;

  return (
    <AdminModalPortal>
      <div className="fixed inset-0 z-[1080] flex items-center justify-center overflow-y-auto bg-slate-900/40 p-4 backdrop-blur-sm">
        <div
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="admin-action-title"
          aria-describedby="admin-action-description"
          onKeyDown={(event) => {
            if (event.key === "Escape" && !memproses) tutup();
            if (event.key === "Tab") {
              const buttons = event.currentTarget.querySelectorAll<HTMLButtonElement>("button:not(:disabled)");
              if (!buttons.length) return;
              if (event.shiftKey && document.activeElement === buttons[0]) {
                event.preventDefault();
                buttons[buttons.length - 1].focus();
              } else if (!event.shiftKey && document.activeElement === buttons[buttons.length - 1]) {
                event.preventDefault();
                buttons[0].focus();
              }
            }
          }}
          className="my-auto max-h-[calc(100dvh-2rem)] w-full max-w-sm overflow-y-auto rounded-2xl bg-white p-6 text-center shadow-2xl"
        >
          <div className={`mx-auto flex h-12 w-12 items-center justify-center rounded-full ${hasil ? (hasil.lokal ? "bg-amber-50 text-amber-600" : "bg-green-50 text-green-600") : "bg-red-50 text-red-600"}`}>
            <Ikon size={22} />
          </div>
          <h3 id="admin-action-title" className="mt-4 text-lg font-bold text-slate-800">
            {hasil ? (hasil.lokal ? "Hanya berubah di cache lokal" : aksi.judulBerhasil) : aksi.judul}
          </h3>
          <p id="admin-action-description" className="mt-2 break-words text-sm text-slate-600">
            {hasil ? hasil.pesan : aksi.deskripsi}
          </p>
          {galat && <p role="alert" className="mt-3 text-sm text-red-600">{galat}</p>}
          {hasil ? (
            <button type="button" autoFocus onClick={tutup} className="mt-6 rounded-xl bg-violet-600 px-6 py-2 text-sm font-medium text-white hover:bg-violet-700">
              Tutup
            </button>
          ) : (
            <div className="mt-6 flex gap-3">
              <button type="button" autoFocus disabled={memproses} onClick={tutup} className="flex-1 rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60">
                Batal
              </button>
              <button type="button" disabled={memproses} onClick={() => void konfirmasi()} className="flex-1 rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60">
                {memproses ? "Memproses..." : aksi.tombol}
              </button>
            </div>
          )}
        </div>
      </div>
    </AdminModalPortal>
  );
}

export function useAdminAction() {
  const [aksi, setAksi] = useState<Aksi | null>(null);
  return {
    mintaAksi: setAksi,
    dialogAksi: aksi && <DialogAksi aksi={aksi} tutup={() => setAksi(null)} />,
  };
}
