import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        display: ["var(--font-jakarta)", "system-ui", "sans-serif"],
        serif: ["var(--font-instrument-serif)", "Georgia", "serif"],
      },
      colors: {
        brand: {
          50: "#edfcfb",
          100: "#d2f7f4",
          200: "#aaeee9",
          300: "#6fe0da",
          400: "#31c9c3",
          500: "#14ada8",
          600: "#0d8b8a",
          700: "#0f6f70",
          800: "#11585a",
          900: "#13494b",
          950: "#042b2e",
        },
        emergency: {
          50: "#fff1f2",
          100: "#ffe4e6",
          500: "#f43f5e",
          600: "#e11d48",
          700: "#be123c",
        },
      },
      boxShadow: {
        soft: "0 1px 2px rgba(15, 23, 42, 0.04), 0 12px 32px -12px rgba(15, 23, 42, 0.08)",
        "soft-lg": "0 4px 12px rgba(15, 23, 42, 0.05), 0 24px 48px -16px rgba(13, 139, 138, 0.14)",
        "soft-dark": "0 1px 2px rgba(0, 0, 0, 0.35), 0 16px 40px -16px rgba(0, 0, 0, 0.65)",
        glow: "0 0 40px -10px rgba(20, 173, 168, 0.45)",
      },
      keyframes: {
        floatSlow: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-8px)" },
        },
        shimmer: {
          "0%": { transform: "translateX(-100%)" },
          "100%": { transform: "translateX(100%)" },
        },
        pulseGlow: {
          "0%, 100%": { opacity: "0.45", transform: "scale(1)" },
          "50%": { opacity: "0.8", transform: "scale(1.06)" },
        },
      },
      animation: {
        "float-slow": "floatSlow 6s ease-in-out infinite",
        shimmer: "shimmer 2.4s infinite",
        "pulse-glow": "pulseGlow 8s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
