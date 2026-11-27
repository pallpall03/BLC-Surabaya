"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function HalamanTestingAnimasi() {
  return (
    <div className="testing-body relative min-h-screen w-full overflow-hidden">
      <style>{`
        .testing-body {
          background: #222255;
        }

        .testing-container {
          position: relative;
          display: grid;
          place-items: center;
          height: 100vh;
        }

        .testing-container .gradient,
        .testing-container .layer-item {
          position: absolute;
        }

        .image-container {
          --size: 320px;
          position: relative;
          width: var(--size);
          height: var(--size);
          background: linear-gradient(indigo, deeppink);
          border: 15px solid #fff;
          border-bottom-width: 50px;
          box-shadow: 6px 6px 15px #0008;
          rotate: -5deg;
          user-select: none;
          overflow: hidden;
          z-index: 2;
        }

        .manzdev {
          position: relative;
          width: 100%;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          rotate: -6deg;
          translate: 0 20px;
          filter: drop-shadow(6px 0 4px #0006);
          animation: move 3s infinite alternate ease-in-out;
        }

        .gradient {
          background: radial-gradient(red, black);
          mix-blend-mode: screen;
          width: 100%;
          height: 100%;
          inset: 0;
          pointer-events: none;
          z-index: 3;
        }

        @keyframes move {
          0%, 50% {
            translate: 0 20px;
          }
          75%, 100% {
            translate: 0 350px;
          }
        }

        .css-card,
        .tailwind-card {
          width: 240px;
          z-index: 1;
        }

        .css-card {
          animation: left-appears 6s infinite alternate 3s ease-in-out;
          rotate: -8deg;
        }

        .tailwind-card {
          animation: right-appears 6s infinite alternate ease-in-out;
          rotate: 6deg;
        }

        @keyframes right-appears {
          0%, 25% {
            translate: 0 0;
          }
          50%, 75% {
            translate: 280px 0;
          }
          100% {
            translate: 0 0;
          }
        }

        @keyframes left-appears {
          0%, 25% {
            translate: 0 0;
          }
          50%, 75% {
            translate: -260px 25px;
          }
          100% {
            translate: 0 0;
          }
        }
      `}</style>

      <Link
        href="/"
        className="fixed left-5 top-5 z-50 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold text-white backdrop-blur transition hover:bg-white/20"
      >
        <ArrowLeft size={15} /> Kembali ke Beranda
      </Link>

      <div className="testing-container">
        {/* Kartu kiri (.css) */}
        <div className="layer-item css-card rounded-2xl border-4 border-white bg-gradient-to-br from-sky-500 to-blue-700 p-6 text-center text-white shadow-2xl">
          <p className="text-4xl font-black tracking-tight">CSS</p>
          <p className="mt-1 text-xs font-semibold uppercase tracking-widest text-sky-100">
            Animation Layer
          </p>
        </div>

        {/* Kartu kanan (.tailwind) */}
        <div className="layer-item tailwind-card rounded-2xl border-4 border-white bg-gradient-to-br from-cyan-400 to-teal-600 p-6 text-center text-white shadow-2xl">
          <p className="text-4xl font-black tracking-tight">Tailwind</p>
          <p className="mt-1 text-xs font-semibold uppercase tracking-widest text-cyan-100">
            Utility First
          </p>
        </div>

        {/* Bingkai Polaroid utama */}
        <div className="image-container">
          <div className="manzdev">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/blc/hero-janji-layanan.svg"
              alt="Karakter Animasi"
              className="h-64 w-64 object-contain"
            />
          </div>
          <div className="gradient" />
          <p className="absolute bottom-[-38px] left-0 right-0 z-10 text-center text-sm font-black tracking-wide text-slate-800">
            BLC SURABAYA ✨
          </p>
        </div>
      </div>
    </div>
  );
}
