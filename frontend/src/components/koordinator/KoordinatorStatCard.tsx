"use client";

import type { ReactNode } from "react";
import { ArrowDown, ArrowUp } from "lucide-react";

export type StatTone = "blue" | "green" | "orange";

export type KoordinatorStatCardProps = {
  label: string;
  value: string | number;
  icon: ReactNode;
  tone?: StatTone;
  badge?: string;
  trend?: "up" | "down";
};

const WAVE_FILL: Record<StatTone, string> = {
  blue: "#eff6ff",
  green: "#ecfdf5",
  orange: "#fff7ed",
};

export default function KoordinatorStatCard({
  label,
  value,
  icon,
  tone = "blue",
  badge,
  trend,
}: KoordinatorStatCardProps) {
  return (
    <div className={`card koordinator-wave-card tone-${tone} h-100`}>
      <svg
        className="koordinator-wave-bg"
        viewBox="0 0 220 110"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          d="M0,110 C55,105 70,55 130,52 C175,50 198,22 220,0 L220,110 Z"
          fill={WAVE_FILL[tone]}
        />
      </svg>

      <div className="card-body position-relative d-flex align-items-center gap-3 p-4">
        <span className={`koordinator-wave-icon tone-${tone}`} aria-hidden="true">
          {icon}
        </span>

        <div className="flex-grow-1 min-w-0">
          <span className="text-gray-600 fs-7 fw-semibold d-block mb-1 text-truncate">
            {label}
          </span>
          <div className="d-flex align-items-center justify-content-between gap-2 flex-wrap">
            <strong className="text-gray-900 fs-2 fw-bolder lh-sm text-nowrap">
              {value}
            </strong>
            {badge && (
              <span
                className={`koordinator-wave-pill tone-${tone}${trend === "down" ? " is-down" : ""} flex-shrink-0`}
              >
                {trend === "up" && <ArrowUp size={11} strokeWidth={2.6} />}
                {trend === "down" && <ArrowDown size={11} strokeWidth={2.6} />}
                <span>{badge}</span>
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
