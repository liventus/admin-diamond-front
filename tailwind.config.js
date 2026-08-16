/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        diamond: {
          bg: '#050506',
          surface: '#111113',
          surface2: '#1a1a1d',
          border: '#2a2a2e',
          silver: '#d7d9dc',
          white: '#f5f5f6',
          accent: '#7dd3fc',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        glow: '0 0 40px -10px rgba(215, 217, 220, 0.25)',
      },
    },
  },
  plugins: [],
}
