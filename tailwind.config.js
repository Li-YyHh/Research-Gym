/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'Segoe UI', 'sans-serif'],
      },
      colors: {
        ink: '#1f2933',
        paper: '#f8faf7',
        moss: '#4f6f52',
        mint: '#d8eadf',
        coral: '#e9826d',
        gold: '#d6a642',
        steel: '#60758a',
      },
      boxShadow: {
        soft: '0 16px 50px rgba(31, 41, 51, 0.08)',
      },
    },
  },
  plugins: [],
};
