import DashboardGuard from "@/components/auth/DashboardGuard";
import MetronicShell from "@/components/instruktur/metronic/MetronicShell";
import "./instruktur.css";

export default function InstrukturLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {/* eslint-disable-next-line @next/next/no-page-custom-font */}
      <link rel="stylesheet" href="https://fonts.googleapis.com/css?family=Inter:300,400,500,600,700&display=swap" />
      {/* eslint-disable-next-line @next/next/no-css-tags */}
      <link rel="stylesheet" href="/metronic/assets/plugins/global/plugins.bundle.css" />
      {/* eslint-disable-next-line @next/next/no-css-tags */}
      <link rel="stylesheet" href="/metronic/assets/css/style.bundle.css" />
      <link rel="stylesheet" href="/custom/orange.css" />
      <DashboardGuard path="/instruktur">
        <MetronicShell>{children}</MetronicShell>
      </DashboardGuard>
    </>
  );
}
