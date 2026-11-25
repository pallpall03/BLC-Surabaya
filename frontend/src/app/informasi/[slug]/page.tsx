"use client";

import { useParams } from "next/navigation";
import HalamanInformasi from "@/app/_home/informasi/components/HalamanInformasi";

export default function HalamanInformasiDinamis() {
  const params = useParams<{ slug: string }>();

  return (
    <HalamanInformasi
      slug={params.slug}
      judulCadangan="Informasi BLC"
      ringkasCadangan="Informasi layanan Broadband Learning Center Surabaya."
    />
  );
}
