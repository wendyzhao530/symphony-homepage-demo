"use client";

import IconAsset from "@/components/IconAsset";
import UserAccountMenu from "@/components/UserAccountMenu";

export default function TopNav() {
  return (
    <header
      className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between"
      style={{ backgroundColor: "#121212", height: "64px", padding: "0 16px" }}
    >
      <div className="flex items-center gap-10 min-w-0">
        <div className="flex items-center gap-4 min-w-0">
          <button
            type="button"
            className="relative flex shrink-0 items-center justify-center hover:bg-white/10 transition-colors rounded"
            style={{ width: "24px", height: "24px" }}
            aria-label="Toggle menu"
          >
            <MenuIcon />
          </button>

          <div className="flex items-center min-w-0" aria-label="Symphony Creative Studio">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/home/logo_symphony.svg"
              alt="Symphony Creative Studio"
              className="shrink-0 object-contain object-left"
              style={{ height: "22px", width: "auto", maxWidth: "min(100vw - 200px, 420px)" }}
            />
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {/* Figma 551:23444 — KsButton on fill-high, icon 16 */}
        <button
          type="button"
          className="flex items-center justify-center shrink-0 transition-colors hover:brightness-110"
          style={{
            width: "36px",
            height: "36px",
            borderRadius: "9999px",
            backgroundColor: "#212121",
            padding: "8px",
            border: "none",
          }}
          aria-label="Notifications"
        >
          <IconAsset name="icon_notifications.svg" size={16} alt="" />
        </button>

        {/* Figma 551:23439 — fill-high pill, 12px medium, gap 4 */}
        <button
          type="button"
          className="flex items-center justify-center rounded-full transition-colors hover:brightness-110"
          style={{
            height: "36px",
            gap: "4px",
            paddingLeft: "16px",
            paddingRight: "16px",
            paddingTop: "8px",
            paddingBottom: "8px",
            backgroundColor: "#212121",
            border: "none",
            color: "white",
            fontSize: "12px",
            fontWeight: 500,
            lineHeight: "16px",
            letterSpacing: 0,
          }}
          aria-label="Language"
        >
          <IconAsset name="icon_translate.svg" size={16} alt="" />
          <span>English</span>
        </button>

        <UserAccountMenu />
      </div>
    </header>
  );
}

function MenuIcon() {
  return (
    <svg width="18" height="14" viewBox="0 0 18 14" fill="none" aria-hidden>
      <path d="M1 1h16M1 7h16M1 13h16" stroke="#E1E1E2" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}
