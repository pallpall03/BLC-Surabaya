"use client";

import { useEffect, useState } from "react";
import { Mail, MapPin } from "lucide-react";
import PublicPageHeader from "../PublicPageHeader";
import { ambilTimBlc, type TimBlc } from "../../administrator/tim_blc/data";

const labelRole: Record<string, string> = {
  koordinator: "Koordinator",
  instruktur: "Instruktur",
  "team-leader": "Team Leader",
  operator: "Operator",
  superadmin: "Administrator",
};

function avatarUrl(avatar?: string | null) {
  if (!avatar) return null;
  if (avatar.startsWith("data:") || avatar.startsWith("http://") || avatar.startsWith("https://")) {
    return avatar;
  }
  return null;
}

export default function TimPage() {
  const [tim, setTim] = useState<TimBlc[]>([]);
  const [memuat, setMemuat] = useState(true);

  useEffect(() => {
    let aktif = true;
    ambilTimBlc()
      .then((data) => {
        if (aktif) setTim(data.filter((item) => !item.is_delete));
      })
      .finally(() => {
        if (aktif) setMemuat(false);
      });
    return () => {
      aktif = false;
    };
  }, []);

  return (
    <>
      <PublicPageHeader
        eyebrow="Orang BLC"
        title="Tim BLC Surabaya"
        description="Kenali tim yang mendampingi masyarakat dalam belajar dan memanfaatkan teknologi informasi."
      />
      <section className="mx-auto max-w-7xl px-6 py-16 sm:px-8">
        {memuat ? (
          <p className="py-12 text-center text-sm text-slate-400">Memuat data tim...</p>
        ) : tim.length === 0 ? (
          <p className="py-12 text-center text-sm text-slate-400">Belum ada data tim.</p>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {tim.map((item) => {
              const foto = avatarUrl(item.avatar);
              return (
                <article
                  key={item.id}
                  className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm transition hover:-translate-y-1 hover:shadow-lg hover:shadow-orange-100"
                >
                  {foto ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={foto}
                      alt={item.nama_lengkap}
                      className="mx-auto h-24 w-24 rounded-full border-4 border-orange-50 object-cover"
                    />
                  ) : (
                    <span className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-orange-100 text-2xl font-bold text-orange-600">
                      {item.nama_lengkap.charAt(0).toUpperCase()}
                    </span>
                  )}
                  <h2 className="mt-5 text-lg font-bold text-slate-800">{item.nama_lengkap}</h2>
                  <p className="mt-1 text-sm font-medium text-orange-600">
                    {labelRole[item.role] ?? item.role}
                  </p>
                  <div className="mt-5 space-y-2 border-t border-slate-100 pt-5 text-left text-sm text-slate-500">
                    {item.nama_lokasi && (
                      <p className="flex items-start gap-2">
                        <MapPin size={16} className="mt-0.5 shrink-0 text-orange-500" />
                        {item.nama_lokasi}
                      </p>
                    )}
                    {item.email && (
                      <p className="flex items-start gap-2 break-all">
                        <Mail size={16} className="mt-0.5 shrink-0 text-orange-500" />
                        {item.email}
                      </p>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </>
  );
}
