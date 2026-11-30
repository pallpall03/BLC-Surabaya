import type { Informasi } from "@/app/administrator/konten/data";
import KontenLayanan from "../KontenLayanan";

export default function StandarLayanan({ item }: { item: Informasi }) {
  return (
    <KontenLayanan item={item}>
      <p className="mt-4 whitespace-pre-line text-base leading-8 text-slate-600">
        {item.konten || item.ringkas}
      </p>
    </KontenLayanan>
  );
}