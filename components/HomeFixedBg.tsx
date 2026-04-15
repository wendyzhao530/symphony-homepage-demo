"use client";

import { useHomeChat } from "./HomeShell";

export default function HomeFixedBg() {
  const { chatSession } = useHomeChat();
  if (chatSession) return null;
  return (
    <div
      className="home-fixed-bg fixed inset-0 z-[1] pointer-events-none transition-opacity duration-300"
      style={{
        backgroundImage: "url(/home/home_bg.png)",
        backgroundSize: "cover",
        backgroundPosition: "top center",
        backgroundRepeat: "no-repeat",
        backgroundAttachment: "fixed",
      }}
      aria-hidden
    />
  );
}
