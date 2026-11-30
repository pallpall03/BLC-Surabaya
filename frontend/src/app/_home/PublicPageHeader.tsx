import type { ReactNode } from "react";

export default function PublicPageHeader({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string;
  title: string;
  description: string;
  children?: ReactNode;
}) {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-[#fff8ed] via-[#fffdf8] to-[#ffedd5] px-6 py-16 sm:py-20">
      <div className="absolute -right-20 -top-24 h-72 w-72 rounded-full bg-orange-200/35" />
      <div className="absolute -bottom-32 -left-20 h-72 w-72 rounded-full bg-amber-200/30" />
      <div className="relative mx-auto grid max-w-7xl items-center gap-10 md:grid-cols-[1.15fr_0.85fr]">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-orange-500">{eyebrow}</p>
          <h1 className="mt-4 text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl">{title}</h1>
          <p className="mt-5 max-w-2xl text-base leading-8 text-slate-600">{description}</p>
          <span className="mt-7 block h-1 w-16 rounded-full bg-orange-500" />
        </div>
        {children}
      </div>
    </section>
  );
}
