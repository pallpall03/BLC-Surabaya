"use client";

import { createContext, useCallback, useContext, useEffect, useId, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { AlertTriangle, Save, Trash2, X } from "lucide-react";

type JenisKonfirmasi = "hapus" | "simpan" | "peringatan";

type OpsiKonfirmasi = {
  judul: string;
  pesan: string;
  jenis?: JenisKonfirmasi;
  labelKonfirmasi?: string;
};

type PermintaanKonfirmasi = OpsiKonfirmasi & {
  resolve: (hasil: boolean) => void;
};

const KonfirmasiContext = createContext<((opsi: OpsiKonfirmasi) => Promise<boolean>) | null>(null);

export function useKonfirmasi() {
  const konfirmasi = useContext(KonfirmasiContext);
  if (!konfirmasi) throw new Error("useKonfirmasi harus digunakan di dalam KonfirmasiProvider.");
  return konfirmasi;
}

export function KonfirmasiProvider({ children }: { children: ReactNode }) {
  const [permintaan, setPermintaan] = useState<PermintaanKonfirmasi | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const judulId = useId();
  const pesanId = useId();

  const konfirmasi = useCallback((opsi: OpsiKonfirmasi) => new Promise<boolean>((resolve) => {
    setPermintaan({ ...opsi, resolve });
  }), []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (permintaan && !dialog.open) dialog.showModal();
    if (!permintaan && dialog.open) dialog.close();
    return () => {
      if (dialog.open) dialog.close();
    };
  }, [permintaan]);

  const jawab = useCallback((hasil: boolean) => {
    permintaan?.resolve(hasil);
    setPermintaan(null);
  }, [permintaan]);

  const klikLatar = (event: MouseEvent<HTMLDialogElement>) => {
    if (event.target !== event.currentTarget) return;
    const kotak = event.currentTarget.getBoundingClientRect();
    if (event.clientX < kotak.left || event.clientX > kotak.right || event.clientY < kotak.top || event.clientY > kotak.bottom) {
      jawab(false);
    }
  };

  const jenis = permintaan?.jenis ?? "peringatan";
  const Ikon = jenis === "hapus" ? Trash2 : jenis === "simpan" ? Save : AlertTriangle;
  const warnaIkon = jenis === "hapus" ? "bg-red-50 text-red-600" : "bg-orange-50 text-orange-600";
  const warnaTombol = jenis === "hapus"
    ? "bg-red-600 hover:bg-red-700 focus-visible:outline-red-600"
    : "bg-orange-500 hover:bg-orange-600 focus-visible:outline-orange-500";

  return (
    <KonfirmasiContext.Provider value={konfirmasi}>
      {children}
      <dialog
        ref={dialogRef}
        aria-labelledby={judulId}
        aria-describedby={pesanId}
        onCancel={(event) => { event.preventDefault(); jawab(false); }}
        onClick={klikLatar}
        className="m-auto w-[calc(100%_-_1.5rem)] max-w-md overflow-visible rounded-2xl border border-orange-100 bg-white p-0 text-slate-800 shadow-2xl backdrop:bg-slate-900/50 backdrop:backdrop-blur-sm"
      >
        {permintaan && (
          <div className="relative p-6">
            <button type="button" onClick={() => jawab(false)} aria-label="Tutup konfirmasi"
              className="absolute right-4 top-4 rounded-full p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-orange-500">
              <X size={19} />
            </button>
            <div className={`flex h-12 w-12 items-center justify-center rounded-full ${warnaIkon}`}>
              <Ikon size={23} />
            </div>
            <h2 id={judulId} className="mt-4 pr-8 text-lg font-bold text-slate-900">{permintaan.judul}</h2>
            <p id={pesanId} className="mt-2 text-sm leading-6 text-slate-500">{permintaan.pesan}</p>
            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button type="button" autoFocus onClick={() => jawab(false)}
                className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 focus-visible:outline-orange-500">
                Batal
              </button>
              <button type="button" onClick={() => jawab(true)}
                className={`rounded-xl px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition focus-visible:outline-2 focus-visible:outline-offset-2 ${warnaTombol}`}>
                {permintaan.labelKonfirmasi ?? (jenis === "hapus" ? "Ya, Hapus" : jenis === "simpan" ? "Ya, Simpan" : "Lanjutkan")}
              </button>
            </div>
          </div>
        )}
      </dialog>
    </KonfirmasiContext.Provider>
  );
}
