"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Bell,
  ChevronRight,
  ChevronsLeft,
  ClipboardList,
  LayoutDashboard,
  MapPin,
  Menu,
  Users,
  X,
} from "lucide-react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import "./team-leader.css";

const MOBILE_QUERY = "(max-width: 991.98px)";

function subscribe(callback: () => void) {
  const media = window.matchMedia(MOBILE_QUERY);
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
}

function useIsMobile() {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(MOBILE_QUERY).matches,
    () => false
  );
}

const menus = [
  { label: "Dashboard", href: "/team-leader", icon: LayoutDashboard },
  {
    label: "Master Manajemen Tim BLC",
    href: "/team-leader/manajemen-tim",
    icon: Users,
  },
  {
    label: "Master Manajemen Lokasi BLC",
    href: "/team-leader/manajemen-lokasi",
    icon: MapPin,
  },
  {
  label: "Manajemen Penugasan",
  href: "/team-leader/manajemen-penugasan",
  icon: ClipboardList,
  },
];

const pageTitles: Record<string, string> = {
  "/team-leader": "Dashboard Team Leader",
  "/team-leader/manajemen-tim": "Manajemen Tim BLC",
  "/team-leader/manajemen-lokasi": "Manajemen Lokasi BLC",
  "/team-leader/manajemen-penugasan": "Manajemen Penugasan",
};

export default function TeamLeaderLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isMobile = useIsMobile();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [minimized, setMinimized] = useState(false);
  const closeButton = useRef<HTMLButtonElement>(null);
  const title = pageTitles[pathname] ?? "Team Leader";

  useEffect(() => {
    const element = document.getElementById("kt_app_body");
    if (!element) return;
    if (minimized) element.setAttribute("data-kt-app-sidebar-minimize", "on");
    else element.removeAttribute("data-kt-app-sidebar-minimize");
  }, [minimized]);

  useEffect(() => {
    if (!isMobile || !mobileOpen) return;

    const previousFocus = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    closeButton.current?.focus();
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileOpen(false);
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
      if (previousFocus?.isConnected) previousFocus.focus();
    };
  }, [isMobile, mobileOpen]);

  const drawer = isMobile
    ? ` drawer drawer-start${mobileOpen ? " drawer-on" : ""}`
    : "";

  return (
    <>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      {/* eslint-disable-next-line @next/next/no-page-custom-font */}
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap"
      />
      {/* eslint-disable-next-line @next/next/no-css-tags */}
      <link rel="stylesheet" href="/metronic/assets/plugins/global/plugins.bundle.css" />
      {/* eslint-disable-next-line @next/next/no-css-tags */}
      <link rel="stylesheet" href="/metronic/assets/css/style.bundle.css" />

      <div
        id="kt_app_body"
        className="app-default d-flex flex-column min-vh-100"
        data-role="team-leader"
        data-kt-app-layout="light-sidebar"
        data-kt-app-header-fixed="true"
        data-kt-app-sidebar-enabled="true"
        data-kt-app-sidebar-fixed="true"
        data-kt-app-sidebar-push-header="true"
        data-kt-app-sidebar-push-toolbar="true"
        data-kt-app-sidebar-push-footer="true"
      >
        <div className="d-flex flex-column flex-root app-root" id="kt_app_root">
          <div className="app-page flex-column flex-column-fluid" id="kt_app_page">
            <div id="kt_app_header" className="app-header">
              <div className="app-container container-fluid d-flex align-items-center justify-content-between">
                <div className="d-flex align-items-center min-w-0">
                  <button
                    type="button"
                    aria-label="Buka menu"
                    aria-expanded={mobileOpen}
                    className="btn btn-icon btn-active-color-primary w-40px h-40px d-lg-none me-2"
                    onClick={() => setMobileOpen(true)}
                  >
                    <Menu size={22} />
                  </button>

                  <div className="d-flex flex-column min-w-0">
                    <div className="d-flex align-items-center gap-1 text-muted fs-8 mb-1">
                      <span>Team Leader</span>
                      <ChevronRight size={12} />
                      <span className="text-truncate">{title}</span>
                    </div>
                    <h2 className="text-dark fw-bold fs-3 my-0 text-truncate">{title}</h2>
                  </div>
                </div>

                <div className="d-flex align-items-center gap-2 ms-3">
                  <button
                    type="button"
                    aria-label="Notifikasi"
                    className="btn btn-icon btn-active-light-primary position-relative"
                  >
                    <Bell size={19} />
                    <span className="tl-notification-dot" />
                  </button>

                  <div className="d-flex align-items-center gap-3 border-start border-gray-200 ps-3">
                    <span className="symbol symbol-40px">
                      <span className="symbol-label tl-avatar fw-bold">TL</span>
                    </span>
                    <div className="d-none d-sm-block">
                      <p className="fw-bold text-gray-900 fs-7 mb-1">Team Leader</p>
                      <span className="text-muted fs-8">Pengelola Tim BLC</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="app-wrapper flex-column flex-row-fluid" id="kt_app_wrapper">
              {isMobile && mobileOpen && (
                <div className="drawer-overlay" onClick={() => setMobileOpen(false)} />
              )}

              <div
                id="kt_app_sidebar"
                className={`app-sidebar flex-column${drawer}`}
                aria-label="Navigasi Team Leader"
              >
                <div className="app-sidebar-logo px-6" id="kt_app_sidebar_logo">
                  <Link href="/team-leader" className="d-flex align-items-center">
                    <span className="app-sidebar-logo-default">
                      <span className="d-flex align-items-center gap-3">
                        <span className="symbol symbol-38px">
                          <span className="symbol-label tl-brand-mark">blc</span>
                        </span>
                        <span className="d-flex flex-column lh-1">
                          <span className="tl-sidebar-title fw-bold fs-6">BLC Surabaya</span>
                          <span className="tl-sidebar-subtitle fs-8 mt-1">Team Leader Panel</span>
                        </span>
                      </span>
                    </span>
                    <span className="app-sidebar-logo-minimize symbol symbol-38px">
                      <span className="symbol-label tl-brand-mark">blc</span>
                    </span>
                  </Link>

                  <button
                    ref={closeButton}
                    type="button"
                    aria-label="Tutup menu"
                    onClick={() => setMobileOpen(false)}
                    className="tl-sidebar-close btn btn-icon btn-sm btn-light d-lg-none ms-auto"
                  >
                    <X size={18} />
                  </button>

                  <button
                    type="button"
                    id="kt_app_sidebar_toggle"
                    aria-label={minimized ? "Perluas sidebar" : "Perkecil sidebar"}
                    aria-pressed={minimized}
                    title={minimized ? "Perluas sidebar" : "Perkecil sidebar"}
                    className={`tl-sidebar-toggle app-sidebar-toggle btn btn-icon btn-shadow btn-sm btn-color-muted btn-active-color-primary body-bg h-30px w-30px position-absolute top-5 end-0 d-none d-lg-flex${minimized ? " active" : ""}`}
                    onClick={() => setMinimized((value) => !value)}
                  >
                    <ChevronsLeft size={18} />
                  </button>
                </div>

                <div className="app-sidebar-menu overflow-hidden flex-column-fluid">
                  <div id="kt_app_sidebar_menu_wrapper" className="app-sidebar-wrapper hover-scroll-overlay-y my-4">
                    <div id="kt_app_sidebar_menu" className="menu menu-column menu-rounded menu-sub-indention px-3">
                      <div className="menu-item pt-2">
                        <div className="menu-content">
                          <span className="menu-heading fw-bold text-uppercase fs-7">Menu Utama</span>
                        </div>
                      </div>

                      {menus.map((menu) => {
                        const Icon = menu.icon;
                        const active =
                          pathname === menu.href ||
                          (menu.href !== "/team-leader" && pathname.startsWith(`${menu.href}/`));

                        return (
                          <div className="menu-item" key={menu.href}>
                            <Link
                              href={menu.href}
                              className={`menu-link${active ? " active" : ""}`}
                              aria-current={active ? "page" : undefined}
                              onClick={() => setMobileOpen(false)}
                            >
                              <span className="menu-icon"><Icon size={19} /></span>
                              <span className="menu-title">{menu.label}</span>
                            </Link>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="app-sidebar-footer p-4">
                  <div className="tl-access-card">
                    <div className="d-flex align-items-center gap-2">
                      <span className="symbol symbol-32px">
                        <span className="symbol-label tl-access-icon"><Users size={16} /></span>
                      </span>
                      <div>
                        <p className="text-muted fs-8 mb-1">Hak akses</p>
                        <p className="fw-bold text-gray-900 fs-7 mb-0">Team Leader</p>
                      </div>
                    </div>
                    <p className="text-muted fs-8 lh-lg mb-0 mt-3">
                      Pengelolaan tim dan lokasi pelatihan BLC Surabaya.
                    </p>
                  </div>
                </div>
              </div>

              <div className="app-main flex-column flex-row-fluid" id="kt_app_main">
                <div className="d-flex flex-column flex-column-fluid">
                  <div id="kt_app_content" className="app-content flex-column-fluid">
                    <div id="kt_app_content_container" className="app-container container-fluid">
                      {children}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
