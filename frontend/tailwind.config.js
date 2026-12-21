/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Plus Jakarta Sans"', '"Inter"', 'system-ui', 'sans-serif'],
        sans: ['"Inter"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"Inter"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        paper: '#F8F6F1',
        cream: '#F1EDE4',
        ink: '#18181B',
        muted: '#64625B',
        vermilion: '#D94826',
        pine: '#1D6B4F',
        cobalt: '#2447B3',
        ochre: '#C98212',
      },
    },
  },
  plugins: [],
};
