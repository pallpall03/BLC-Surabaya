"use client";

import Navbar from "@/app/_home/Navbar";
import Lokasi from "@/app/_home/Lokasi";

export default function HalamanLokasi() {
  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      <main className="pt-16">
        <Lokasi />
      </main>
    </div>
  );
}
