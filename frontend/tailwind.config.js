/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      fontFamily: {
        sans: ["DM Sans", "sans-serif"],
        mono: ["DM Mono", "monospace"],
      },
      colors: {
        bg: {
          1: "#0a0a0b",
          2: "#111113",
          3: "#18181b",
          4: "#1f1f24",
        },
        accent: {
          DEFAULT: "#6ee7b7",
          dark: "#34d399",
        },
      },
    },
  },
  plugins: [],
};
