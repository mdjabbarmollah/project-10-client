import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#FDF3F2",
          100: "#FBE7E5",
          200: "#F6CECA",
          300: "#EFA9A3",
          400: "#E37B73",
          500: "#C1443E",
          600: "#AC352F",
          700: "#8F2A26",
          800: "#732320",
          900: "#5E1F1D",
        },
        canvas: "#FBF8F7",
        surface: "#FFFFFF",
        ink: "#1F1D1C",
        muted: "#8A8581",
        line: "#EBE5E2",
      },
      fontFamily: {
        sans: ["var(--font-sans)", "ui-sans-serif", "system-ui", "sans-serif"],
        serif: ["var(--font-serif)", "Georgia", "serif"],
      },
      boxShadow: {
        soft: "0 1px 2px rgba(31,29,28,0.03), 0 8px 30px rgba(31,29,28,0.04)",
        pop: "0 18px 50px rgba(31,29,28,0.14)",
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
