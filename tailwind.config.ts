import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "#0a0f1e",
        gold: "#c9a84c",
        "text-primary": "#e8e8e8",
        "text-secondary": "#888888",
        "card-border": "rgba(255,255,255,0.08)",
        "card-bg": "rgba(255,255,255,0.03)",
        urgent: "#ef4444",
        warning: "#f59e0b",
        ok: "#22c55e",
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
