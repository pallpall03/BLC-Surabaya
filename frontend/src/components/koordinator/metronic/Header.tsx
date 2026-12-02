"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, LogOut, Menu, UserRound } from "lucide-react";
import { logout } from "@/lib/api";
import { useShell } from "./shell-context";

const PAGE_TITLES: [string, string][] = [
  ["/master_data/tim_blc", "Manajemen Tim BLC"],
  ["/master_data/lokasi_blc", "Manajemen Lokasi BLC"],
  ["/master_data/instruktur", "Manajemen Instruktur"],
  ["/master_data/materi", "Manajemen Materi"],
  ["/master_data/kategori_materi", "Manajemen Kategori Materi"],
  ["/rekap_laporan/pelatihan", "Rekap Laporan Pelatihan"],
  ["/rekap_laporan/pengunjung", "Rekap Laporan Pengunjung"],
  ["/rekap_laporan/aktivitas", "Rekap Laporan Aktivitas"],
  ["/koordinator/profil", "Profil Koordinator"],
];

export default function Header() {
  const pathname = usePathname();
  const { mobileOpen, setMobileOpen } = useShell();
  const [akunOpen, setAkunOpen] = useState(false);
  const [nama, setNama] = useState("Koordinator");
  const [loggingOut, setLoggingOut] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const pageTitle =
    PAGE_TITLES.find(([path]) => pathname.includes(path))?.[1] ?? "Panel Koordinator";
  const inisial = nama.trim().charAt(0).toUpperCase() || "K";

  useEffect(() => {
    void Promise.resolve().then(() => {
      try {
        const user = JSON.parse(localStorage.getItem("auth_user") ?? "null");
        if (typeof user?.name === "string" && user.name.trim()) {
          setNama(user.name.trim());
        }
      } catch {
        setNama("Koordinator");
      }
    });
  }, []);

  useEffect(() => {
    const closeOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setAkunOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && akunOpen) {
        setAkunOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener("mousedown", closeOutside);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", closeOutside);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [akunOpen]);

  const toggleMenu = () => {
    setAkunOpen((value) => !value);
    requestAnimationFrame(() =>
      menuRef.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus(),
    );
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    await logout();
  };

  return (
    <div id="kt_app_header" className="app-header">
      <div
        className="app-container container-fluid d-flex align-items-center justify-content-between"
        id="kt_app_header_container"
      >
        <div className="d-flex align-items-center d-lg-none ms-n3 me-2">
          <button
            type="button"
            aria-label="Buka menu"
            aria-expanded={mobileOpen}
            className="btn btn-icon btn-active-color-primary w-40px h-40px"
            onClick={() => setMobileOpen(true)}
          >
            <Menu size={22} />
          </button>
        </div>

        <div className="d-flex flex-column justify-content-center flex-grow-1 min-w-0">
          <h2 className="text-dark fw-bold fs-3 my-0 text-truncate">{pageTitle}</h2>
          <span className="text-muted fs-7 mt-1 d-none d-sm-block">
            Panel Koordinator · BLC Surabaya
          </span>
        </div>

        <div ref={containerRef} className="d-flex align-items-center position-relative ms-3">
          <button
            ref={triggerRef}
            type="button"
            aria-expanded={akunOpen}
            aria-haspopup="menu"
            aria-controls="menu-akun-koordinator"
            className="btn btn-active-light-primary d-flex align-items-center gap-2 px-2"
            onClick={toggleMenu}
            onKeyDown={(event) => {
              if (event.key === "ArrowDown") {
                event.preventDefault();
                setAkunOpen(true);
                requestAnimationFrame(() =>
                  menuRef.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus(),
                );
              }
            }}
          >
            <span className="symbol symbol-38px">
              <span className="symbol-label bg-light-primary text-primary fw-bold">
                {inisial}
              </span>
            </span>
            <span className="d-none d-md-inline fw-semibold text-gray-700 text-truncate koordinator-account-name">
              {nama}
            </span>
            <ChevronDown
              size={15}
              className={`text-gray-400 transition ${akunOpen ? "rotate-180" : ""}`}
            />
          </button>

          {akunOpen && (
            <div
              ref={menuRef}
              id="menu-akun-koordinator"
              role="menu"
              className="dropdown-menu show shadow koordinator-account-menu"
              style={{ position: "absolute", right: 0, left: "auto", top: "100%" }}
              onKeyDown={(event) => {
                if (event.key === "ArrowDown" || event.key === "ArrowUp") {
                  event.preventDefault();
                  const items = Array.from(
                    menuRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? [],
                  );
                  const index = items.indexOf(document.activeElement as HTMLElement);
                  const next =
                    (index + (event.key === "ArrowDown" ? 1 : -1) + items.length) % items.length;
                  items[next]?.focus();
                }
              }}
            >
              <div className="px-4 py-3 border-bottom border-gray-200">
                <p className="fw-bold text-gray-900 fs-7 mb-1 text-truncate">{nama}</p>
                <span className="text-muted fs-8">Akun koordinator</span>
              </div>
              <div className="d-flex align-items-center gap-2 px-4 py-2 text-muted fs-8">
                <UserRound size={15} /> Koordinator BLC Surabaya
              </div>
              <div className="dropdown-divider" />
              <Link
                href="/koordinator/profil"
                role="menuitem"
                className="dropdown-item d-flex align-items-center gap-2"
                onClick={() => setAkunOpen(false)}
              >
                <UserRound size={16} /> Profil
              </Link>
              <button
                type="button"
                role="menuitem"
                disabled={loggingOut}
                className="dropdown-item d-flex align-items-center gap-2 text-danger"
                onClick={() => void handleLogout()}
              >
                <LogOut size={16} /> {loggingOut ? "Sedang keluar…" : "Keluar"}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
