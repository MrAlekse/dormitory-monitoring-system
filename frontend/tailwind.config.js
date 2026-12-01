/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: { sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'] },
      colors: {
        lagoon: { 50: '#eefaf9', 100: '#d3f2f0', 200: '#aae5e2', 400: '#2da8a4', 500: '#0e7c7b', 600: '#0a5f5e', 700: '#084b4b', 900: '#063234' },
        ink: { 900: '#10262e', 800: '#14303a', 600: '#4b6470', 400: '#7f939c' }
      }
    }
  },
  plugins: []
};
