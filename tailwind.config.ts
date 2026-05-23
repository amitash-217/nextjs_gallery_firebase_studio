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
        candy: {
          purple: "#7C3AED",
          pink: "#EC4899",
          orange: "#F97316",
          cyan: "#06B6D4",
          yellow: "#FBBF24",
          green: "#10B981",
        },
      },
      animation: {
        "float": "float 3s ease-in-out infinite",
        "shimmer": "shimmer 1.5s infinite",
        "bounce-slow": "bounce 2s infinite",
        "fade-in": "fadeIn 0.3s ease-in-out",
        "slide-up": "slideUp 0.4s ease-out",
        "scale-in": "scaleIn 0.2s ease-out",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-10px)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        fadeIn: {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
        slideUp: {
          from: { opacity: "0", transform: "translateY(20px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        scaleIn: {
          from: { opacity: "0", transform: "scale(0.9)" },
          to: { opacity: "1", transform: "scale(1)" },
        },
      },
      backgroundImage: {
        "gradient-candy":
          "linear-gradient(135deg, #667eea 0%, #764ba2 25%, #f64f59 50%, #f97316 75%, #fbbf24 100%)",
        "gradient-purple-pink":
          "linear-gradient(135deg, #7C3AED 0%, #EC4899 100%)",
        "gradient-pink-orange":
          "linear-gradient(135deg, #EC4899 0%, #F97316 100%)",
        "gradient-cyan-purple":
          "linear-gradient(135deg, #06B6D4 0%, #7C3AED 100%)",
      },
    },
  },
  plugins: [],
};
export default config;
