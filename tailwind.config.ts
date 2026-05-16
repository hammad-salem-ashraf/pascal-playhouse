import type { Config } from "tailwindcss";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: { primary: "#18181b", accent: "#059669" },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
        serif: ["'Instrument Serif'", "serif"],
        mono: ["'Geist Mono'", "monospace"],
      },
    },
  },
  plugins: [],
} satisfies Config;
