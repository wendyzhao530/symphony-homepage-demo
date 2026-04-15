"use client";

import { useEffect, useRef, useState } from "react";
import IconAsset from "@/components/IconAsset";
import { useTheme } from "@/components/ThemeProvider";

export default function UserAccountMenu() {
  const { theme, setTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [open]);

  const isDark = theme === "dark";

  return (
    <div className="relative shrink-0" ref={rootRef}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 rounded-full transition-colors hover:bg-[#2a2a2a]"
        style={{
          backgroundColor: "#212121",
          borderRadius: "17px",
          paddingLeft: "2px",
          paddingRight: "12px",
          paddingTop: "2px",
          paddingBottom: "2px",
          border: "none",
        }}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label="Account menu"
      >
        <div
          className="flex shrink-0 items-center justify-center"
          style={{
            width: "28px",
            height: "28px",
            borderRadius: "24px",
            backgroundColor: "#009995",
          }}
        >
          <span
            style={{
              fontSize: "14px",
              fontWeight: 500,
              color: "white",
              lineHeight: "20px",
              letterSpacing: 0,
            }}
          >
            S
          </span>
        </div>

        <span
          style={{
            fontSize: "12px",
            fontWeight: 500,
            lineHeight: "16px",
            letterSpacing: 0,
            color: "white",
            whiteSpace: "nowrap",
          }}
        >
          Samantha
        </span>

        <span
          className="flex shrink-0 items-center justify-center"
          style={{ width: 14, height: 14, filter: "brightness(0) invert(1)" }}
        >
          <IconAsset name="icon_caret_down.svg" size={14} alt="" />
        </span>
      </button>

      {open ? (
        <div
          className="fade-in absolute right-0 z-[60] mt-2 w-[280px] rounded-xl py-2"
          role="menu"
          style={{
            backgroundColor: "var(--color-neutral-surface)",
            border: "1px solid var(--color-neutral-fill-low-inverse)",
            boxShadow: "var(--shadow-level4)",
          }}
        >
          <div className="px-4 py-3">
            <div className="flex items-center gap-3">
              <div
                className="flex shrink-0 items-center justify-center"
                style={{
                  width: "40px",
                  height: "40px",
                  borderRadius: "9999px",
                  backgroundColor: "var(--color-primary-fill)",
                }}
              >
                <span
                  className="font-medium text-white"
                  style={{ fontSize: "16px", lineHeight: "24px" }}
                >
                  S
                </span>
              </div>
              <div className="min-w-0 flex-1 text-left">
                <p
                  className="truncate font-medium"
                  style={{
                    fontSize: "14px",
                    lineHeight: "20px",
                    color: "var(--color-neutral-high-on-surface)",
                  }}
                >
                  Samantha Chen
                </p>
                <p
                  className="truncate"
                  style={{
                    fontSize: "12px",
                    lineHeight: "16px",
                    color: "var(--color-neutral-on-surface)",
                  }}
                >
                  samantha.chen@company.com
                </p>
              </div>
            </div>
          </div>

          <div
            className="mx-2 my-1"
            style={{ height: "1px", backgroundColor: "var(--color-neutral-fill-low-inverse)" }}
          />

          <MenuRow label="Profile" onClick={() => setOpen(false)} />
          <MenuRow label="Settings" onClick={() => setOpen(false)} />

          <div
            className="mx-2 my-1"
            style={{ height: "1px", backgroundColor: "var(--color-neutral-fill-low-inverse)" }}
          />

          <button
            type="button"
            role="menuitem"
            className="flex w-full items-center justify-between gap-3 px-4 py-2.5 text-left transition-colors hover:bg-[var(--color-neutral-surface1)]"
            onClick={() => setTheme(isDark ? "light" : "dark")}
          >
            <span
              style={{
                fontSize: "14px",
                lineHeight: "20px",
                color: "var(--color-neutral-high-on-surface)",
              }}
            >
              Dark mode
            </span>
            <ToggleSwitch checked={isDark} />
          </button>

          <div
            className="mx-2 my-1"
            style={{ height: "1px", backgroundColor: "var(--color-neutral-fill-low-inverse)" }}
          />

          <MenuRow label="Sign out" onClick={() => setOpen(false)} />
        </div>
      ) : null}
    </div>
  );
}

function MenuRow({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      role="menuitem"
      className="w-full px-4 py-2.5 text-left transition-colors hover:bg-[var(--color-neutral-surface1)]"
      style={{
        fontSize: "14px",
        lineHeight: "20px",
        color: "var(--color-neutral-high-on-surface)",
      }}
      onClick={onClick}
    >
      {label}
    </button>
  );
}

function ToggleSwitch({ checked }: { checked: boolean }) {
  return (
    <span
      className="relative inline-flex shrink-0 rounded-full transition-colors"
      style={{
        width: "44px",
        height: "24px",
        backgroundColor: checked ? "var(--color-primary-fill)" : "var(--color-neutral-fill-low)",
      }}
      aria-hidden
    >
      <span
        className="absolute top-0.5 rounded-full bg-white shadow-sm transition-[left]"
        style={{
          width: "20px",
          height: "20px",
          left: checked ? "22px" : "2px",
        }}
      />
    </span>
  );
}
