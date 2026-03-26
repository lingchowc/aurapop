import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        surface: { 900: "#0a0a0a", 800: "#111111", 700: "#1a1a1a", 600: "#242424", 500: "#2e2e2e" },
        accent: { DEFAULT: "#f97316", light: "#fb923c", dark: "#ea580c" },
      },
    },
  },
  plugins: [],
};
export default config;
