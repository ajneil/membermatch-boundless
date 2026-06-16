import type { Config } from "tailwindcss";

// Semantic colours map to the CSS custom properties defined in app/globals.css,
// so component classes read as intent (bg-surface, text-secondary) rather than
// raw hex. Text colours are named `ink` / `muted` to avoid colliding with the
// brand `primary` / `secondary` (which are CTA red and heading teal).
const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/features/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--color-background)",
        surface: {
          DEFAULT: "var(--color-surface)",
          soft: "var(--color-surface-soft)",
          muted: "var(--color-surface-muted)",
        },
        primary: {
          DEFAULT: "var(--color-primary)",
          dark: "var(--color-primary-dark)",
        },
        secondary: {
          DEFAULT: "var(--color-secondary)",
          light: "var(--color-secondary-light)",
        },
        link: "var(--color-link)",
        success: "var(--color-success)",
        warning: "var(--color-warning)",
        error: "var(--color-error)",
        ink: "var(--color-text-primary)",
        muted: "var(--color-text-secondary)",
        border: {
          DEFAULT: "var(--color-border)",
          soft: "var(--color-border-soft)",
        },
      },
      borderRadius: {
        pill: "28px",
      },
    },
  },
  plugins: [],
};

export default config;
