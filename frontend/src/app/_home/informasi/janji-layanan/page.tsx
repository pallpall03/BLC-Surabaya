import Image from "next/image";
import { FileText } from "lucide-react";
import type { Informasi } from "@/app/administrator/konten/data";

export function IlustrasiJanjiLayanan() {
  return (
    <div className="relative mx-auto w-full max-w-[520px] md:justify-self-end">
      <Image
        src="/images/janji-layanan-hero.png"
        alt="Petugas BLC siap membantu masyarakat"
        width={445}
        height={315}
        priority
        sizes="(max-width: 768px) 90vw, 520px"
        className="h-auto w-full mix-blend-multiply"
      />
    </div>
  );
}

export default function JanjiLayanan({ item }: { item: Informasi }) {
  return (
    <>
      <span className="inline-flex items-center gap-2 rounded-full bg-orange-50 px-3 py-1.5 text-xs font-semibold text-orange-600">
        <FileText size={15} />
        Dokumen Resmi
      </span>
      <h2 className="mt-5 text-2xl font-bold text-slate-900 sm:text-3xl">
        Maklumat Pelayanan
      </h2>
      <p className="mt-4 whitespace-pre-line text-sm leading-7 text-slate-500 sm:text-base">
        {item.konten}
      </p>
      <div className="mt-7 overflow-hidden rounded-2xl border border-slate-200 bg-[#fffdf7] p-3">
        <Image
          src="/images/maklumat-pelayanan.png"
          alt="Maklumat Pelayanan BLC Surabaya"
          width={250}
          height={245}
          className="mx-auto h-auto w-full max-w-[420px]"
        />
      </div>
    </>
  );
}