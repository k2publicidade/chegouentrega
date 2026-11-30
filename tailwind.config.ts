import type { Config } from "tailwindcss"

const config = {
  darkMode: ["class"],
  content: [
    './pages/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './app/**/*.{ts,tsx}',
    './src/**/*.{ts,tsx}',
  ],
  prefix: "",
  // `hover:` só vale onde existe hover de verdade (mouse/trackpad). No toque,
  // o navegador dispara um hover falso no tap e o estado ficava "preso".
  future: {
    hoverOnlyWhenSupported: true,
  },
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      fontFamily: {
        sans: ["var(--font-sans)", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "var(--font-sans)", "ui-sans-serif", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
      },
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
        chart: {
          1: "hsl(var(--chart-1))",
          2: "hsl(var(--chart-2))",
          3: "hsl(var(--chart-3))",
          4: "hsl(var(--chart-4))",
          5: "hsl(var(--chart-5))",
        },
        brand: {
          light: "hsl(var(--brand-light))",
          dark: "hsl(var(--brand-dark))",
        },
        // Superfícies de marca: tinta (navy quase preto), papel e a linha fina que os separa
        ink: {
          DEFAULT: "hsl(var(--ink))",
          soft: "hsl(var(--ink-soft))",
          muted: "hsl(var(--ink-muted))",
        },
        paper: {
          DEFAULT: "hsl(var(--paper))",
          raised: "hsl(var(--paper-raised))",
        },
        line: "hsl(var(--line))",
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      boxShadow: {
        // Sombra em duas camadas: contato nítido + ambiente difusa
        ticket:
          "0 1px 1px hsl(var(--ink) / 0.04), 0 12px 24px -8px hsl(var(--ink) / 0.10), 0 32px 64px -24px hsl(var(--ink) / 0.16)",
        hairline: "0 0 0 1px hsl(var(--line))",
      },
      // Curvas de movimento — fonte única para CSS, Tailwind e tailwindcss-animate.
      // `ease-out` e `ease-in-out` substituem as curvas nativas (fracas) pelas fortes.
      transitionTimingFunction: {
        DEFAULT: "var(--ease-out)",
        out: "var(--ease-out)",
        "in-out": "var(--ease-in-out)",
        drawer: "var(--ease-drawer)",
      },
      // `transition-all` deixa de animar propriedades de layout (width/height/padding/top…):
      // passa a cobrir só cor, opacidade, sombra, transform e filtros.
      transitionProperty: {
        all: "color, background-color, border-color, text-decoration-color, fill, stroke, opacity, box-shadow, transform, filter, backdrop-filter",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        "fade-in": {
          from: { opacity: "0" },
        },
        "fade-out": {
          to: { opacity: "0" },
        },
        "slide-up": {
          from: { transform: "translateY(10px)", opacity: "0" },
        },
        "slide-down": {
          from: { transform: "translateY(-10px)", opacity: "0" },
        },
        "slide-left": {
          from: { transform: "translateX(10px)", opacity: "0" },
        },
        "slide-right": {
          from: { transform: "translateX(-10px)", opacity: "0" },
        },
        "scale-in": {
          from: { transform: "scale(0.96)", opacity: "0" },
        },
        "scale-out": {
          to: { transform: "scale(0.96)", opacity: "0" },
        },
        shimmer: {
          "0%": { transform: "translateX(-100%)" },
          "100%": { transform: "translateX(100%)" },
        },
      },
      // `both`: o primeiro quadro vale durante o delay (sem piscar o estado final)
      // e o último é mantido ao terminar.
      animation: {
        "accordion-down": "accordion-down 200ms var(--ease-out)",
        "accordion-up": "accordion-up 200ms var(--ease-out)",
        "fade-in": "fade-in 200ms var(--ease-out) both",
        "fade-out": "fade-out 150ms var(--ease-out) both",
        "slide-up": "slide-up 400ms var(--ease-out) both",
        "slide-down": "slide-down 400ms var(--ease-out) both",
        "slide-left": "slide-left 400ms var(--ease-out) both",
        "slide-right": "slide-right 400ms var(--ease-out) both",
        "scale-in": "scale-in 200ms var(--ease-out) both",
        "scale-out": "scale-out 150ms var(--ease-out) both",
        shimmer: "shimmer 2s linear infinite",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
} satisfies Config

export default config
