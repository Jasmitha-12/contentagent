import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Warm Oat Paper & Illustrated Creator Studio Palette
        paper: {
          DEFAULT: "#EBE4D1",
          light: "#F5F0E3",
          card: "#FFFDF9",
        },
        ink: {
          DEFAULT: "#161618",
          soft: "#3D3B37",
          muted: "#656159",
        },
        terracotta: {
          DEFAULT: "#A45931",
          dark: "#854523",
          light: "#C4754B",
        },
        denim: {
          DEFAULT: "#4A80A4",
          dark: "#366280",
          light: "#78A7C6",
        },
        eucalyptus: {
          DEFAULT: "#7AA392",
          dark: "#598070",
          light: "#A3C4B6",
        },
        blush: {
          DEFAULT: "#DC9AA0",
          light: "#EFC2C6",
        },
        ochre: {
          DEFAULT: "#EBC782",
          dark: "#D4A857",
        },
        crimson: "#C2403C",

        // Backwards-compatible semantic tokens mapped to the new light paper theme
        bg: "#EBE4D1",
        surface: "#FFFDF9",
        cream: "#161618",
        forest: {
          DEFAULT: "#598070",
          deep: "#3F6254",
        },
        sage: "#7AA392",
        mustard: "#A45931",
        coral: "#C4754B",
        pink: "#DC9AA0",
        berry: "#A45931",
        muted: "#656159",
        line: "#D4CBB6",
        success: "#4B7F69",
        warning: "#B87A2B",
        danger: "#C2403C",
      },
      fontFamily: {
        display: ["var(--font-display)", "system-ui", "sans-serif"],
        heading: ["var(--font-heading)", "system-ui", "sans-serif"],
        sans: ["var(--font-body)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        ink: "3px 3px 0 #161618",
        "ink-lg": "5px 5px 0 #161618",
        card: "0 2px 0 rgba(22, 22, 24, 0.08), 0 10px 24px -12px rgba(22, 22, 24, 0.14)",
        hard: "3px 3px 0 #161618",
      },
      transitionTimingFunction: {
        bounce: "cubic-bezier(0.34, 1.56, 0.64, 1)",
      },
    },
  },
  plugins: [],
};

export default config;
