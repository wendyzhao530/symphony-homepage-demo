export default function BgGradient() {
  return (
    <div
      className="symphony-bg-gradient fixed inset-0 z-[2] pointer-events-none overflow-hidden transition-opacity duration-300"
      aria-hidden="true"
    >
      {/* Teal ellipse blob — upper right area */}
      <div
        style={{
          position: "absolute",
          top: "200px",
          right: "80px",
          width: "617px",
          height: "264px",
          transform: "rotate(-22.76deg)",
          background:
            "radial-gradient(ellipse at center, rgba(0,153,149,0.18) 0%, rgba(49,189,184,0.08) 60%, transparent 100%)",
          filter: "blur(50px)",
          opacity: 0.7,
        }}
      />
      {/* Blue/indigo wide blob — lower center */}
      <div
        style={{
          position: "absolute",
          top: "420px",
          left: "80px",
          width: "1311px",
          height: "336px",
          transform: "rotate(-4.6deg)",
          background:
            "linear-gradient(161.5deg, rgba(59,219,215,0.15) 0%, rgba(26,63,184,0.15) 49%, rgba(3,3,185,0.12) 98%)",
          filter: "blur(50px)",
          opacity: 0.6,
        }}
      />
      {/* Light scrim so fixed photo + content stay readable */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: "520px",
          background:
            "linear-gradient(180deg, rgba(255,255,255,0.45) 0%, rgba(255,255,255,0.2) 55%, transparent 100%)",
        }}
      />
    </div>
  );
}
