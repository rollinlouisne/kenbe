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
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        // Revolut-inspired Kenbe brand palette
        kenbe: {
          dark: "#FFFFFF",
          accent: "#FFFFFF",
          forest: "#191C1F",
          olive: "#2B2E31",
          nearblack: "#FFFFFF",
          charcoal: "#C9C9CD",
          yellow: "#E6E6E6",
          teal: "#191C1F",
          warning: "#E6E6E6",
          error: "#D8D8D8",
          "error-dark": "#717173",
          trust: "#FFFFFF",
          border: "#1F1F1F",
          "border-hover": "#717173",
        },
        // Category colors (preserved)
        cat: {
          tuition: "#6366f1",
          medical: "#ef4444",
          grocery: "#22c55e",
          mobile: "#3b82f6",
          bundle: "#f59e0b",
          gifts: "#ec4899",
        },
      },
      fontFamily: {
        sans: [
          "var(--font-inter)",
          "-apple-system",
          "BlinkMacSystemFont",
          '"Segoe UI"',
          '"Roboto"',
          "sans-serif",
        ],
      },
      fontSize: {
        // Wise-inspired typography scale
        "display-1": [
          "clamp(32px, 8vw, 89px)",
          { lineHeight: "0.85", letterSpacing: "-0.02em", fontWeight: "900" },
        ],
        "display-2": [
          "clamp(24px, 6vw, 59px)",
          { lineHeight: "0.85", letterSpacing: "-0.015em", fontWeight: "900" },
        ],
        "display-3": [
          "clamp(20px, 4vw, 40px)",
          { lineHeight: "0.85", letterSpacing: "0em", fontWeight: "400" },
        ],
        "body-emphasis": [
          "40px",
          { lineHeight: "34px", letterSpacing: "0em", fontWeight: "900" },
        ],
        "heading-4": [
          "25px",
          { lineHeight: "32px", letterSpacing: "-0.01em", fontWeight: "600" },
        ],
        "heading-5": [
          "20px",
          { lineHeight: "32px", letterSpacing: "0em", fontWeight: "600" },
        ],
        "body-kenbe": [
          "18px",
          { lineHeight: "26px", letterSpacing: "0em", fontWeight: "400" },
        ],
        "label-kenbe": [
          "16px",
          { lineHeight: "24px", letterSpacing: "0em", fontWeight: "600" },
        ],
        "form-label": [
          "14px",
          { lineHeight: "22px", letterSpacing: "0.02em", fontWeight: "600" },
        ],
      },
      borderRadius: {
        pill: "9999px",
        card: "10px",
        badge: "16px",
        modal: "16px",
      },
      boxShadow: {
        raised: "0 2px 4px rgba(0, 0, 0, 0.06)",
        card: "0 4px 12px rgba(0, 0, 0, 0.08)",
        modal: "0 20px 60px rgba(0, 0, 0, 0.12)",
        floating: "0 30px 90px rgba(0, 0, 0, 0.16)",
        "focus-green": "0 0 0 3px rgba(159, 232, 112, 0.1)",
        "focus-error": "0 0 0 3px rgba(203, 39, 47, 0.1)",
      },
      spacing: {
        "18": "72px",
        "kenbe-nav": "76px",
      },
      maxWidth: {
        kenbe: "1280px",
        "kenbe-modal": "600px",
      },
      keyframes: {
        "slide-in-right": {
          "0%": { transform: "translateX(20px)", opacity: "0" },
          "100%": { transform: "translateX(0)", opacity: "1" },
        },
        "slide-in-left": {
          "0%": { transform: "translateX(-20px)", opacity: "0" },
          "100%": { transform: "translateX(0)", opacity: "1" },
        },
        "fade-in-up": {
          "0%": { transform: "translateY(10px)", opacity: "0" },
          "100%": { transform: "translateY(0)", opacity: "1" },
        },
        "scale-in": {
          "0%": { transform: "scale(0.95)", opacity: "0" },
          "100%": { transform: "scale(1)", opacity: "1" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        "slide-in-up": {
          "0%": { transform: "translateY(100%)", opacity: "0" },
          "100%": { transform: "translateY(0)", opacity: "1" },
        },
      },
      animation: {
        "slide-in-right": "slide-in-right 0.35s ease-out",
        "slide-in-left": "slide-in-left 0.35s ease-out",
        "fade-in-up": "fade-in-up 0.4s ease-out",
        "scale-in": "scale-in 0.3s ease-out",
        shimmer: "shimmer 2s infinite linear",
        "slide-in-up": "slide-in-up 0.35s ease-out",
      },
    },
  },
  plugins: [],
};
export default config;
