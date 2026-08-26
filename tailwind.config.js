/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Tema AZUL (staff) — a propósito muy distinto del tema NEGRO de
        // diamond-front (usuarios): que se note a simple vista, sin leer
        // nada, en qué app estás parado.
        diamond: {
          bg: '#071a34',
          surface: '#0d2b52',
          surface2: '#123a68',
          border: '#1e4d80',
          silver: '#a9d3f2',
          white: '#f2f8ff',
          accent: '#38bdf8',
          sky: '#38bdf8',
          skyDark: '#0ea5e9',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        glow: '0 0 40px -10px rgba(56, 189, 248, 0.45)',
      },
    },
  },
  plugins: [],
}
