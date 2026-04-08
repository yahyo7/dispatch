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
        cream: {
          50: "#FFFDF7",
          100: "#FFF9E8",
          200: "#FFF3D1",
        },
        brown: {
          50: "#FAF5F0",
          100: "#F0E6D8",
          200: "#E0CDB1",
          300: "#C9A87C",
          400: "#B08952",
          500: "#8B6914",
          600: "#6B4F10",
          700: "#4A3610",
          800: "#3A2A0D",
          900: "#2C1F0A",
        },
        olive: {
          50: "#F5F7F0",
          100: "#E8EDD8",
          200: "#D1DBB1",
          300: "#B5C47E",
          400: "#8FA656",
          500: "#6B7F3A",
          600: "#556530",
          700: "#414D25",
          800: "#343D1F",
          900: "#2A321A",
        },
        amber: {
          50: "#FFF8E1",
          100: "#FFECB3",
          200: "#FFE082",
          300: "#FFD54F",
          400: "#FFCA28",
          500: "#FFC107",
          600: "#FFB300",
          700: "#FFA000",
          800: "#FF8F00",
          900: "#FF6F00",
        },
      },
      fontFamily: {
        serif: ["'Lora'", "'Georgia'", "serif"],
        sans: ["'Inter'", "'Helvetica Neue'", "sans-serif"],
        display: ["var(--font-display)", "'Lora'", "serif"],
      },
      animation: {
        "reveal-up": "revealUp 1s cubic-bezier(0.23, 1, 0.32, 1) forwards",
        "fade-in": "fadeIn 1.2s ease-out forwards",
        "draw-line": "drawLine 1.4s cubic-bezier(0.77, 0, 0.175, 1) forwards",
        "stamp-in": "stampIn 0.8s cubic-bezier(0.34, 1.56, 0.64, 1) forwards",
        "marquee": "marquee 45s linear infinite",
        "blink": "blink 1.2s steps(2, start) infinite",
      },
      keyframes: {
        revealUp: {
          "0%": { transform: "translateY(110%)" },
          "100%": { transform: "translateY(0)" },
        },
        fadeIn: {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        drawLine: {
          "0%": { transform: "scaleX(0)" },
          "100%": { transform: "scaleX(1)" },
        },
        stampIn: {
          "0%": { opacity: "0", transform: "rotate(0deg) scale(0.3)" },
          "60%": { opacity: "1", transform: "rotate(-14deg) scale(1.08)" },
          "100%": { opacity: "1", transform: "rotate(-12deg) scale(1)" },
        },
        marquee: {
          "0%": { transform: "translateX(0)" },
          "100%": { transform: "translateX(-50%)" },
        },
        blink: {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0" },
        },
      },
    },
  },
  plugins: [],
};
export default config;
