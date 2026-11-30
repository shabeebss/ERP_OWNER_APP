import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      screens: {
        xs: '390px',
      },
      colors: {
        olive: {
          50: '#F5F7F2',
          100: '#E6ECE0',
          200: '#CCD8C2',
          300: '#ACC09F',
          400: '#7E9F6E',
          500: '#557F43',
          600: '#3D632C',
          700: '#315024',
          800: '#273F1D',
          900: '#1F3218',
          950: '#101B0C',
        },
      },
      fontFamily: {
        sans: [
          'Inter',
          'system-ui',
          '-apple-system',
          'BlinkMacSystemFont',
          '"Segoe UI"',
          'Roboto',
          'sans-serif',
        ],
      },
      borderRadius: {
        card: '14px',
        sheet: '20px',
      },
      boxShadow: {
        soft: '0 1px 3px 0 rgba(15, 23, 42, 0.05), 0 1px 2px -1px rgba(15, 23, 42, 0.05)',
        sheet: '0 -8px 32px rgba(15, 23, 42, 0.12)',
        nav: '0 -1px 8px rgba(15, 23, 42, 0.04)',
      },
    },
  },
  plugins: [],
};

export default config;
