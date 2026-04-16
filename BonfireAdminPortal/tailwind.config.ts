import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        cypress: {
          DEFAULT: "#027471",
          dark: "#024644",
          light: "#e6f4f3",
          50: "#07b4af80",
          20: "#07b4af33",
          13: "#07b4af21",
        },
        bonfire: {
          DEFAULT: "#ff5f45",
          light: "#fff1ee",
        },
        surface: "#ffffff",
        "bg-base": "#f8f7f6",
        "gray-lightest": "#efedeb",
        "gray-light": "#e9e5e2",
        "gray-medium": "#ceccca",
        "text-primary": "#1c1917",
        "text-secondary": "#6e6b68",
        "border-primary": "#d5d7da",
        indigo: {
          stroke: "#6154f2",
          dark: "#2b2289",
          20: "#6154f233",
        },
        ocean: {
          DEFAULT: "#5192ed",
          20: "#5192ed33",
        },
      },
      fontFamily: {
        sans: ["Figtree", "ui-sans-serif", "system-ui", "-apple-system", "sans-serif"],
      },
      borderRadius: {
        "2xl": "1rem",
        "3xl": "1.5rem",
      },
      boxShadow: {
        card: "0 1px 4px 0 rgba(10,13,18,0.06), 0 1px 2px 0 rgba(10,13,18,0.04)",
        "card-hover": "0 4px 16px 0 rgba(10,13,18,0.10), 0 1px 4px 0 rgba(10,13,18,0.06)",
        modal: "0 20px 60px 0 rgba(10,13,18,0.18)",
      },
      animation: {
        "fade-in": "fadeIn 0.3s ease forwards",
        "fade-up": "fadeUp 0.4s cubic-bezier(0.22,1,0.36,1) forwards",
        "slide-in": "slideIn 0.35s cubic-bezier(0.22,1,0.36,1) forwards",
        shimmer: "shimmer 1.6s infinite linear",
        pulse2: "pulse2 2s ease-in-out infinite",
        "spin-slow": "spin 3s linear infinite",
      },
      keyframes: {
        fadeIn: { from: { opacity: "0" }, to: { opacity: "1" } },
        fadeUp: { from: { opacity: "0", transform: "translateY(16px)" }, to: { opacity: "1", transform: "translateY(0)" } },
        slideIn: { from: { transform: "translateX(100%)" }, to: { transform: "translateX(0)" } },
        shimmer: { "0%": { backgroundPosition: "-200% 0" }, "100%": { backgroundPosition: "200% 0" } },
        pulse2: { "0%,100%": { opacity: "1" }, "50%": { opacity: "0.5" } },
      },
    },
  },
  plugins: [],
};

export default config;
