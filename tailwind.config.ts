import type { Config } from "tailwindcss";

// Design tokens for the vault UI.
//
// Palette: deep obsidian surfaces with a jewel-toned emerald accent (a quiet
// nod to Minecraft's emerald ore, without being literal or cartoonish) and a
// muted gold used sparingly for "premium" / verified account states.
export default {
  content: ["./src/renderer/**/*.{ts,tsx,html}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        base: {
          DEFAULT: "#101216", // app background
          raised: "#16191F", // panels
          surface: "#1C1F26", // cards
          elevated: "#262A33", // hovered/active cards, popovers
          border: "#2C3038",
        },
        ink: {
          DEFAULT: "#E8EAED", // primary text
          muted: "#9096A3", // secondary text
          faint: "#5B6170", // tertiary / placeholder text
        },
        emerald: {
          DEFAULT: "#3FB88A",
          soft: "#2E8E6B",
          glow: "#5FE0AF",
        },
        gold: {
          DEFAULT: "#D4AF6A",
        },
        danger: {
          DEFAULT: "#E0696B",
          soft: "#3A2226",
        },
      },
      fontFamily: {
        display: ["'General Sans'", "'Inter'", "system-ui", "sans-serif"],
        body: ["'Inter'", "system-ui", "sans-serif"],
        mono: ["'JetBrains Mono'", "ui-monospace", "monospace"],
      },
      borderRadius: {
        xl: "14px",
        "2xl": "20px",
      },
      boxShadow: {
        panel: "0 1px 0 0 rgba(255,255,255,0.03) inset, 0 20px 40px -20px rgba(0,0,0,0.6)",
        glow: "0 0 0 1px rgba(63,184,138,0.25), 0 0 24px -4px rgba(63,184,138,0.35)",
      },
      backdropBlur: {
        xs: "2px",
      },
    },
  },
  plugins: [],
} satisfies Config;
