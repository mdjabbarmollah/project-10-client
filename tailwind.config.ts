import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        // All brand tones resolve to the single global theme file.
        brand: {
          50: "var(--color-accent-soft)",
          100: "var(--color-accent-soft)",
          200: "var(--color-accent-soft)",
          300: "var(--color-border-strong)",
          400: "var(--color-primary)",
          500: "var(--color-primary)",
          600: "var(--color-primary-hover)",
          700: "var(--color-primary-hover)",
          800: "var(--color-primary-hover)",
          900: "var(--color-primary-hover)",
        },
        canvas: "var(--color-page-bg)",
        surface: "var(--color-surface)",
        ink: "var(--color-text)",
        muted: "var(--color-text-muted)",
        line: "var(--color-border)",
        "line-strong": "var(--color-border-strong)",
        "accent-soft": "var(--color-accent-soft)",
        "status-bg": "var(--color-status-bg)",
        overlay: "var(--color-overlay)",
        "toast-bg": "var(--color-toast-bg)",
        charcoal: "var(--color-charcoal)",
        "charcoal-soft": "var(--color-charcoal-soft)",
        coral: "var(--color-coral)",
        "coral-hover": "var(--color-coral-hover)",
        mint: "var(--color-mint)",
        "dark-red": "var(--color-dark-red)",
      },
      fontFamily: {
        sans: ["var(--font-sans)", "ui-sans-serif", "system-ui", "sans-serif"],
        serif: ["var(--font-serif)", "Georgia", "serif"],
      },
      boxShadow: {
        soft: "0 1px 2px rgba(27,31,59,0.04), 0 8px 30px rgba(27,31,59,0.05)",
        pop: "0 18px 50px rgba(27,31,59,0.14)",
      },
      borderRadius: {
        xl: "14px",
        "2xl": "20px",
      },
    },
  },
  plugins: [],
};

export default config;
