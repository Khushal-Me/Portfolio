import type { Config } from "tailwindcss"

const config = {
  darkMode: ["class"],
  content: [
    "./pages/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./app/**/*.{ts,tsx}",
    "./src/**/*.{ts,tsx}",
    "*.{js,ts,jsx,tsx,mdx}",
  ],
  prefix: "",
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        // Custom palette colors
        dark: {
          100: "#222831",
          200: "#393E46",
          300: "#948979",
          400: "#DFD0B8",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      keyframes: {
        "dialog-in": {
          from: { opacity: "0", scale: "0.96" },
          to: { opacity: "1", scale: "1" },
        },
        "dialog-out": {
          from: { opacity: "1", scale: "1" },
          to: { opacity: "0", scale: "0.96" },
        },
        "overlay-in": {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
        "overlay-out": {
          from: { opacity: "1" },
          to: { opacity: "0" },
        },
        "menu-in": {
          from: { opacity: "0", scale: "0.97" },
          to: { opacity: "1", scale: "1" },
        },
        "menu-out": {
          from: { opacity: "1", scale: "1" },
          to: { opacity: "0", scale: "0.97" },
        },
        "toast-in": {
          from: { opacity: "0", scale: "0.98" },
          to: { opacity: "1", scale: "1" },
        },
        "toast-out": {
          from: { opacity: "1", scale: "1" },
          to: { opacity: "0", scale: "0.98" },
        },
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
      },
      animation: {
        "dialog-in": "dialog-in 250ms ease-out",
        "dialog-out": "dialog-out 150ms ease-in",
        "overlay-in": "overlay-in 250ms ease-out",
        "overlay-out": "overlay-out 150ms ease-in",
        "menu-in": "menu-in 250ms ease-out",
        "menu-out": "menu-out 150ms ease-in",
        "toast-in": "toast-in 250ms ease-out",
        "toast-out": "toast-out 150ms ease-in",
        "accordion-down": "accordion-down 250ms ease-out",
        "accordion-up": "accordion-up 150ms ease-in",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config

export default config
