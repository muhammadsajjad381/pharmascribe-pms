/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        medical: {
          50: '#f0fdf4',
          100: '#dcfce7',
          200: '#bbf7d0',
          300: '#86efac',
          400: '#4ade80',
          500: '#2ecc71', // Standard Medical Green
          600: '#008B4B', // Pakistani Standard Green (D-Vago style)
          700: '#006B3E', // Deep Medical Green
          800: '#065f46',
          900: '#064e3b',
          950: '#022c22',
        },
        premium: {
          50: '#fffcf2',
          100: '#fdf7e3',
          200: '#f9f0c2',
          300: '#f4e391',
          400: '#e0c058',
          500: '#c5a037', // Gold-Bronze
          600: '#a6822b',
          700: '#856524',
          800: '#6b5121',
          900: '#59441f',
          950: '#33250f',
        },
        ivory: {
          50: '#ffffff',
          100: '#fefefe',
          200: '#fcfcf4',
          300: '#fafae0',
          400: '#f7f7c4',
          500: '#f3f4f6', // Soft Light Gray
          600: '#e5e7eb',
          700: '#d1d5db',
          800: '#9ca3af',
          900: '#4b5563',
          950: '#1f2937',
        },
        dark: {
          bg: '#0f172a', // Slate 900
          card: '#1e293b', // Slate 800
          border: '#334155', // Slate 700
          text: '#f8fafc', // Slate 50
        }
      },
      fontFamily: {
        sans: ['Inter', 'Plus Jakarta Sans', 'sans-serif'],
      },
      boxShadow: {
        'premium': '0 4px 20px -2px rgba(0, 0, 0, 0.05), 0 2px 10px -2px rgba(0, 0, 0, 0.03)',
        'premium-hover': '0 10px 30px -4px rgba(0, 0, 0, 0.1), 0 4px 15px -4px rgba(0, 0, 0, 0.05)',
      }
    },
  },
  plugins: [],
}
