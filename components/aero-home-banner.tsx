"use client";

import { AERO_HOME_URL } from "@/lib/links";
import { BANNER_DISMISSED_KEY } from "@/lib/banner";
import { X } from "lucide-react";

export function AeroHomeBanner() {
  const dismiss = () => {
    document.documentElement.dataset.hideAeroHome = "";
    try {
      localStorage.setItem(BANNER_DISMISSED_KEY, "1");
    } catch {}
  };

  return (
    <div className="aero-home-banner">
      <div className="flex items-center gap-3 mx-auto px-4 py-1.5 max-w-6xl text-sm">
        <img src="/images/aero-home-icon.png" alt="" width={24} height={24} className="rounded-md shrink-0" />
        <p className="flex-1 min-w-0">
          <span className="font-semibold">New: Aero Home</span>
          <span className="hidden sm:inline"> — the Windows 7 Aero look for your Android phone</span>
        </p>
        <a
          href={AERO_HOME_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="aero-btn-soft px-3 py-1 rounded-full font-medium text-xs whitespace-nowrap"
        >
          Get it on Google Play
        </a>
        <button
          type="button"
          onClick={dismiss}
          aria-label="Close"
          className="hover:bg-white/20 p-1 rounded-full shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
