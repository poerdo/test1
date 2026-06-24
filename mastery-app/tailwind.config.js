/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./App.{js,jsx,ts,tsx}",
    "./screens/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        "on-surface-variant": "#e4bdbf",
        "deep-slate": "#272c33",
        "pitch-black": "#000000",
        "surface": "#121316",
        "graphite-base": "#0d0d0e",
        "iron-gray": "#43454c",
        "action-raspberry": "#e32652",
        "background": "#121316",
        "highlight-gold": "#eed37f",
        "light-steel": "#d4d5d9",
        "secondary": "#ffffff",
        "on-surface": "#e3e2e6",
        "interactive-lime": "#dcff00",
        "silver-mist": "#9ea0a9",
        "ghostly-gray": "#f4f4f5",
        "charcoal-canvas": "#222326"
      },
      spacing: {
        "layout-margin": "48px",
        "section-gap": "64px",
        "xl": "32px",
        "lg": "24px",
        "md": "16px",
        "sm": "8px",
        "xs": "4px"
      }
    },
  },
  plugins: [],
}
