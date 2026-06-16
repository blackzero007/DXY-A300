/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      colors: {
        peach: {
          50: '#FFF5F0',
          100: '#FFE8DC',
          200: '#FFD4BE',
          300: '#FFB4A2',
          400: '#FCB69F',
          500: '#F8A78F',
        },
        cream: {
          50: '#FFFDF8',
          100: '#FFECD2',
          200: '#FFE0B8',
        },
        mint: {
          50: '#F0F9F6',
          100: '#D5F0E8',
          200: '#B8E0D2',
          300: '#95D1BC',
          400: '#7BC9AE',
        },
      },
      animation: {
        'breathe': 'breathe 3s ease-in-out infinite',
        'pulse-slow': 'pulse 2s ease-in-out infinite',
        'bounce-soft': 'bounce-soft 0.6s ease-out',
      },
      keyframes: {
        breathe: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        'bounce-soft': {
          '0%': { transform: 'scale(1)' },
          '50%': { transform: 'scale(1.1)' },
          '100%': { transform: 'scale(1)' },
        },
      },
    },
  },
  plugins: [],
};
