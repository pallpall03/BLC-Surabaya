"use client";

import type { ReactNode } from "react";
import { createPortal } from "react-dom";

export default function AdminModalPortal({ children }: { children: ReactNode }) {
  if (typeof document === "undefined") return null;

  const root = document.querySelector(".admin-metronic") ?? document.body;
  return createPortal(<div className="admin-page-content contents">{children}</div>, root);
}
