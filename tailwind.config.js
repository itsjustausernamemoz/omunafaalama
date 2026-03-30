/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        earth: {
          DEFAULT: 'var(--earth)',
          mid: 'var(--earth-mid)',
          lt: 'var(--earth-lt)',
        },
        gold: {
          DEFAULT: 'var(--gold)',
          lt: 'var(--gold-lt)',
          pale: 'var(--gold-pale)',
        },
        sand: 'var(--sand)',
        cream: 'var(--cream)',
        sheep: 'var(--sheep)',
        goat: 'var(--goat)',
        cattle: 'var(--cattle)',
        'app-text': 'var(--text)',
        'app-text-2': 'var(--text-2)',
        'app-text-3': 'var(--text-3)',
        'app-border': 'var(--border)',
        rust: {
          DEFAULT: 'var(--rust)',
          lt: 'var(--rust-lt)',
        }
      },
      fontFamily: {
        display: ['var(--font-display)', 'serif'],
        playfair: ['var(--font-display)', 'serif'],
        body: ['var(--font-body)', 'sans-serif'],
        sans: ['var(--font-body)', 'sans-serif'],
        mono: ['var(--font-mono)', 'monospace'],
      }
    },
  },
  plugins: [],
}
