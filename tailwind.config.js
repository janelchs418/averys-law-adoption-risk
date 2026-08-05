/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        paper: "#EEF0E8",
        paperDim: "#E3E6D9",
        ink: "#1F2B24",
        inkFaint: "#4C5A4F",
        line: "#B9C0AC",
        pine: "#2B4C3F",
        pineDeep: "#1B3329",
        risk: {
          green: "#3F8F5F",
          greenBg: "#E4F0E5",
          yellow: "#C9971F",
          yellowBg: "#F7EED3",
          orange: "#C96A2A",
          orangeBg: "#F6E2D2",
          red: "#B33B3B",
          redBg: "#F3DEDE",
        },
      },
      fontFamily: {
        mono: ["IBM Plex Mono", "ui-monospace", "SFMono-Regular", "monospace"],
        sans: ["IBM Plex Sans", "ui-sans-serif", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
