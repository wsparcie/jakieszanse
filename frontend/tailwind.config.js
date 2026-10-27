/** @type {import('tailwindcss').Config} */
// Theme: the README's palette (black, tomato, steel, navy, mustard) with a 1970s print look
// borrowed from the second style image: cream paper, rainbow stripes, a soft heavy serif.
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        cream: {
          50: '#fffaf2',
          100: '#fdf1de',
          200: '#f8e2bf',
          300: '#efcf9c',
        },
        navy: {
          950: '#0f1828',
          900: '#16223a',
          800: '#1e2d45',
          700: '#2b3e5e',
          600: '#3d5379',
          400: '#7f8fae',
        },
        tomato: {
          400: '#f07a5c',
          500: '#e4532f',
          600: '#c8401f',
          700: '#a53318',
        },
        mustard: {
          300: '#f2d47e',
          400: '#e8c14d',
          500: '#e0b83c',
          600: '#a8800f',
        },
        steel: {
          100: '#eceef4',
          200: '#d9dce6',
          300: '#c3c7d6',
          400: '#9ba1b6',
          500: '#6e7591',
          600: '#4f5670',
        },
        ink: '#0a0a0a',
        // The five bands of the stripe motif
        stripe: {
          green: '#5ea53f',
          orange: '#f2922c',
          red: '#e4532f',
          purple: '#8a4fa3',
          blue: '#2e8fcf',
        },
      },
      fontFamily: {
        display: ['"Fraunces Variable"', 'Georgia', 'serif'],
        sans: ['"DM Sans Variable"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        retro: '4px 4px 0 0 #1e2d45',
        'retro-sm': '2px 2px 0 0 #1e2d45',
      },
      animation: {
        'fade-in': 'fadeIn 0.25s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(4px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
}
