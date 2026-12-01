import Link from "next/link";
import {
  buatLinkGoogleMaps,
  type Lokasi as LokasiType,
} from "../../administrator/lokasi/data";

export type BreadcrumbItem = {
  label: string;
  href?: string;
};

export function LokasiBanner({
  title,
  breadcrumbs,
}: {
  title: string;
  breadcrumbs: BreadcrumbItem[];
}) {
  return (
    <section className="relative overflow-hidden border-b border-slate-200 bg-gradient-to-r from-[#cfe6f3] via-[#f4efe4] to-[#dbe9f4]">
      {/* Latar peta abstrak lembut */}
      <svg
        viewBox="0 0 1440 220"
        preserveAspectRatio="none"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-55"
      >
        <path
          d="M0 150 Q160 90 320 135 T670 110 T1040 145 T1440 95 L1440 220 L0 220 Z"
          fill="#f7edd8"
        />
        <path
          d="M110 40 C210 20 290 65 360 45 C420 28 490 50 530 90 L380 125 L160 110 Z"
          fill="#e5dfc8"
          opacity="0.7"
        />
        <path
          d="M840 30 C960 15 1100 50 1240 25 L1380 85 L1020 115 L810 80 Z"
          fill="#e5dfc8"
          opacity="0.65"
        />
        <path
          d="M0 95 L1440 95 M0 155 L1440 155 M320 0 L320 220 M760 0 L760 220 M1120 0 L1120 220"
          stroke="#cbd5e1"
          strokeWidth="1"
          opacity="0.4"
        />
      </svg>

      {/* Pin merah dekoratif di sisi kanan */}
      <svg
        viewBox="0 0 160 160"
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-2 right-6 hidden h-40 w-40 drop-shadow-xl sm:block md:right-16"
      >
        <defs>
          <radialGradient id="lokasi-pin-head" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#ff6b6b" />
            <stop offset="65%" stopColor="#dc2626" />
            <stop offset="100%" stopColor="#991b1b" />
          </radialGradient>
        </defs>
        <path d="M72 95 L42 152 L84 104 Z" fill="#94a3b8" />
        <circle cx="96" cy="64" r="36" fill="url(#lokasi-pin-head)" />
        <ellipse
          cx="84"
          cy="49"
          rx="11"
          ry="7"
          transform="rotate(-25 84 49)"
          fill="#ffffff"
          opacity="0.35"
        />
      </svg>

      {/* Siluet figur kecil di kiri-tengah */}
      <svg
        viewBox="0 0 140 170"
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-[22%] hidden h-36 w-28 opacity-85 md:block"
      >
        <circle cx="70" cy="40" r="22" fill="#f8fafc" />
        <path d="M44 42 C44 20 96 20 96 42 Z" fill="#38bdf8" />
        <rect x="48" y="64" width="44" height="58" rx="16" fill="#0284c7" />
        <path
          d="M52 122 L52 168 M88 122 L88 168"
          stroke="#1e293b"
          strokeWidth="14"
          strokeLinecap="round"
        />
      </svg>

      <div className="relative mx-auto flex min-h-[168px] max-w-5xl items-center px-6 py-10 sm:min-h-[190px]">
        <div className="rounded bg-slate-800/55 px-6 py-4 text-white shadow-lg backdrop-blur-sm">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            {title}
          </h1>
          <nav
            aria-label="Breadcrumb"
            className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-200"
          >
            {breadcrumbs.map((item, idx) => {
              const isLast = idx === breadcrumbs.length - 1;
              return (
                <span key={`${item.label}-${idx}`} className="inline-flex items-center gap-2">
                  {idx > 0 && <span aria-hidden="true">&gt;</span>}
                  {item.href && !isLast ? (
                    <Link
                      href={item.href}
                      className="transition hover:text-amber-300"
                    >
                      {item.label}
                    </Link>
                  ) : (
                    <span className={isLast ? "font-semibold text-amber-300" : ""}>
                      {item.label}
                    </span>
                  )}
                </span>
              );
            })}
          </nav>
        </div>
      </div>
    </section>
  );
}

export function AksenKartuBlc({ pillBadge = false }: { pillBadge?: boolean }) {
  return (
    <>
      {pillBadge ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-2.5 top-2.5 z-10 inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/95 shadow-sm"
        >
          <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-orange-500 text-[9px] font-black text-white">
            blc
          </span>
        </div>
      ) : (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-0 z-10 h-14 w-14 bg-white/95 shadow-sm [clip-path:polygon(0_0,100%_0,0_100%)]"
        >
          <div className="flex items-center gap-0.5 pl-1.5 pt-1.5">
            <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-orange-500 text-[7px] font-black text-white">
              blc
            </span>
          </div>
        </div>
      )}

      {/* Strip geometris warna-warni di sudut kiri bawah */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 z-10 h-16 w-10 overflow-hidden"
      >
        <div className="absolute -left-2 bottom-0 h-16 w-4 -skew-x-12 bg-cyan-400/85" />
        <div className="absolute bottom-0 left-1.5 h-12 w-3.5 -skew-x-12 bg-pink-500/85" />
        <div className="absolute bottom-0 left-4 h-9 w-3 -skew-x-12 bg-amber-400/90" />
        <div className="absolute bottom-0 left-6 h-5 w-2.5 -skew-x-12 bg-orange-500/90" />
      </div>
    </>
  );
}

export function linkMapsLokasi(lokasi: LokasiType): string {
  return (
    buatLinkGoogleMaps(lokasi.latitude, lokasi.longitude) ??
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      `${lokasi.nama_blc} ${lokasi.alamat || "Surabaya"}`
    )}`
  );
}
