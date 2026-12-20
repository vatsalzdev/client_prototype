import type { Config } from "tailwindcss";
import defaultTheme from "tailwindcss/defaultTheme";

/**
 * Single source of truth for design tokens (mirrored as CSS variables in app/globals.css).
 * See DESIGN.md for the reasoning behind each value.
 */
const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: "var(--bg)",
        surface: "var(--surface)",
        ink: "var(--ink)",
        muted: {
          DEFAULT: "var(--muted)",
          "on-bg": "var(--muted-on-bg)",
        },
        brand: {
          DEFAULT: "var(--brand)",
          hover: "var(--brand-hover)",
          soft: "var(--brand-soft)",
        },
        danger: {
          DEFAULT: "var(--danger)",
          hover: "var(--danger-hover)",
          soft: "var(--danger-soft)",
        },
        line: {
          DEFAULT: "var(--line)",
          strong: "var(--line-strong)",
          input: "var(--line-input)",
        },
      },
      fontFamily: {
        sans: ["var(--font-karla)", ...defaultTheme.fontFamily.sans],
        display: ["var(--font-fraunces)", ...defaultTheme.fontFamily.serif],
      },
      fontSize: {
        display: ["2.125rem", { lineHeight: "1.05", letterSpacing: "-0.02em" }],
        h1: ["2.125rem", { lineHeight: "1.08", letterSpacing: "-0.015em" }],
        h2: ["1.375rem", { lineHeight: "1.22", letterSpacing: "-0.01em" }],
        h3: ["1.125rem", { lineHeight: "1.3" }],
        body: ["1rem", { lineHeight: "1.55" }],
        ui: ["0.875rem", { lineHeight: "1.45" }],
        meta: ["0.8125rem", { lineHeight: "1.4" }],
        label: ["0.75rem", { lineHeight: "1.3" }],
      },
      borderRadius: {
        control: "10px",
        dialog: "16px",
        sheet: "20px",
      },
      boxShadow: {
        raised: "var(--shadow-raised)",
      },
      transitionTimingFunction: {
        out: "cubic-bezier(0.23, 1, 0.32, 1)",
      },
    },
  },
  plugins: [],
};

export default config;
