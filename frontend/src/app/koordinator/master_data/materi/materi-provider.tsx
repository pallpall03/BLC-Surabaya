"use client";

import { createContext, type Dispatch, type ReactNode, type SetStateAction, useContext, useState } from "react";
import { INITIAL_MATERI, KATEGORI_MATERI, type KategoriMateri, type MateriItem } from "./data";

type MateriContextValue = {
  kategoriList: KategoriMateri[];
  setKategoriList: Dispatch<SetStateAction<KategoriMateri[]>>;
  materiList: MateriItem[];
  setMateriList: Dispatch<SetStateAction<MateriItem[]>>;
};

const MateriContext = createContext<MateriContextValue | null>(null);

export function MateriProvider({ children }: { children: ReactNode }) {
  const [kategoriList, setKategoriList] = useState<KategoriMateri[]>(KATEGORI_MATERI);
  const [materiList, setMateriList] = useState<MateriItem[]>(INITIAL_MATERI);

  return (
    <MateriContext.Provider value={{ kategoriList, setKategoriList, materiList, setMateriList }}>
      {children}
    </MateriContext.Provider>
  );
}

export function useMateriData() {
  const context = useContext(MateriContext);
  if (!context) throw new Error("useMateriData harus digunakan di dalam MateriProvider.");
  return context;
}
