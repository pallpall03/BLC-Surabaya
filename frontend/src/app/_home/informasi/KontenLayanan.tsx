import type { ReactNode } from "react";
import { Circle } from "lucide-react";
import type { Informasi } from "@/app/administrator/konten/data";
import { daftarIkon } from "@/app/administrator/konten/ikon";

export default function KontenLayanan({
  item,
  children,
}: {
  item: Informasi;
  children: ReactNode;
}) {
  const Ikon = daftarIkon[item.ikon] ?? Circle;

  return (
    <>
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-100 text-orange-600">
        <Ikon size={28} />
      </span>
      <h2 className="mt-6 text-2xl font-bold text-slate-900 sm:text-3xl">
        {item.judul}
      </h2>
      {children}
    </>
  );
}
