import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Primary (light mode)
        primary: {
          fill: "#009995",
          "fill-hover": "#008581",
          "fill-pressed": "#017572",
          "fill-low": "#9EE1DD",
          "on-fill": "#FFFFFF",
          "on-fill-low": "#002C2B",
          surface: "#FFFFFF",
          surface1: "#F2FDFC",
          surface2: "#E8FBF9",
          surface3: "#D7F2F0",
          "on-surface": "#017976",
          "on-surface-hover": "#016663",
        },
        // Neutral (light mode)
        neutral: {
          surface: "#FFFFFF",
          surface1: "#F8F8F9",
          surface2: "#F2F3F3",
          surface3: "#ECECED",
          "fill-high": "#212121",
          "fill-med-high": "#404142",
          fill: "#87898B",
          "fill-low": "#D3D4D5",
          "fill-low-inverse": "#ECECED",
          "on-fill": "#FFFFFF",
          "on-fill-low": "#212121",
          "high-on-surface": "#121212",
          "on-surface": "#6D6E70",
          "low-on-surface": "#87898B",
          "overlay-high": "#262627",
        },
        // Dark mode (nav)
        dark: {
          surface: "#121212",
          surface1: "#212121",
          surface2: "#343435",
          surface3: "#404142",
          "fill-high": "#E1E1E2",
          "on-surface": "#A9ABAC",
          "primary-fill": "#31BDB8",
        },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "-apple-system", "sans-serif"],
        display: ["Inter", "system-ui", "sans-serif"],
      },
      fontSize: {
        "10": ["10px", { lineHeight: "14px" }],
        "12": ["12px", { lineHeight: "16px", letterSpacing: "0.1608px" }],
        "14": ["14px", { lineHeight: "20px", letterSpacing: "0.0938px" }],
        "16": ["16px", { lineHeight: "24px", letterSpacing: "0.19px" }],
        "24": ["24px", { lineHeight: "32px", letterSpacing: "1px" }],
        "28": ["28px", { lineHeight: "36px", letterSpacing: "0.5px" }],
        "32": ["32px", { lineHeight: "40px", letterSpacing: "0.5px" }],
      },
      borderRadius: {
        sm: "4px",
        md: "6px",
        lg: "8px",
        xl: "12px",
        "2xl": "16px",
        full: "9999px",
      },
      boxShadow: {
        level3: "0px 8px 20px 0px rgba(0,0,0,0.12)",
        level4: "0px 8px 28px 0px rgba(0,0,0,0.12)",
      },
      transitionDuration: {
        "200": "200ms",
      },
      width: {
        "sidebar-collapsed": "56px",
        "sidebar-expanded": "224px",
      },
      keyframes: {
        fadeIn: { "0%": { opacity: "0" }, "100%": { opacity: "1" } },
      },
      animation: {
        fadeIn: "fadeIn 150ms ease-in-out",
      },
    },
  },
  plugins: [],
};

export default config;
