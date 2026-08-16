/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'bg-base': '#0b141a',
        'surface-panel': '#111b21',
        'surface-chat': '#0d1921',
        'bubble-incoming': '#202c33',
        'bubble-outgoing': '#005c4b',
        'bubble-outgoing-hover': '#02735e',
        'accent-emerald': '#25d366',
        'accent-amber': '#f59e0b',
        'accent-crimson': '#ef4444',
        'accent-cyan': '#06b6d4',
        'border-subtle': '#222e35',
        'text-primary': '#e9edef',
        'text-secondary': '#8696a0',
      },
      fontFamily: {
        sans: ['Inter', 'Segoe UI', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
      },
    },
  },
  plugins: [],
}
