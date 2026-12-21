/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Fraunces"', 'Georgia', 'serif'],
        serif: ['"Fraunces"', 'Georgia', 'serif'],
        sans: ['"DM Sans"', 'system-ui', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'monospace'],
      },
      colors: {
        paper: '#F6F3EC',
        cream: '#EFECE3',
        ink: '#161614',
        muted: '#5D5A53',
        vermilion: '#D94826',
        pine: '#1D6B4F',
        cobalt: '#2447B3',
        ochre: '#D18612',
      },
    },
  },
  plugins: [],
};
