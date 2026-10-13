/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Primary accent — coral/red-orange from the palette
        brand: {
          50: '#fef2ee',
          100: '#fde0d7',
          200: '#fbb9a7',
          300: '#f58d73',
          400: '#ed6f52',
          500: '#e05a3a',
          600: '#c94a2c',
          700: '#a83822',
          800: '#882e1d',
          900: '#6e261a',
          950: '#3d1108',
        },
        // Secondary accent — golden yellow from the palette
        accent: {
          400: '#e8c846',
          500: '#d4a82a',
          600: '#b88d1f',
          700: '#9a7318',
        },
        // Muted silver-blue from the palette
        muted: {
          300: '#c8d0dc',
          400: '#b0b8c8',
          500: '#8a94a6',
          600: '#6a7485',
        },
        // Dark surfaces — near-black and dark navy from the palette
        surface: {
          900: '#111318',
          800: '#1a1a1a',
          700: '#1e2535',
          600: '#1e2d4a',
          500: '#253555',
          400: '#2e4168',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      backgroundImage: {
        'gradient-brand':
          'linear-gradient(135deg, #c94a2c 0%, #e05a3a 50%, #ed6f52 100%)',
      },
      animation: {
        'fade-in': 'fadeIn 0.3s ease-in-out',
        'slide-up': 'slideUp 0.3s ease-out',
      },
      keyframes: {
        fadeIn: { '0%': { opacity: '0' }, '100%': { opacity: '1' } },
        slideUp: {
          '0%': { transform: 'translateY(10px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      },
    },
  },
  plugins: [],
}
