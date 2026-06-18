/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        primary: { DEFAULT: '#00d25b', dark: '#009a43', light: '#00f76c' }, // Corona Green
        secondary: { DEFAULT: '#8f5fe8', dark: '#6f3fc8', light: '#af7ff8' }, // Corona Purple
        info: { DEFAULT: '#0090e7', dark: '#0070c7', light: '#00b0ff' }, // Corona Blue
        success: { DEFAULT: '#00d25b', dark: '#009a43', light: '#00f76c' },
        warning: { DEFAULT: '#ffab00', dark: '#cc8900', light: '#ffc133' },
        danger: { DEFAULT: '#fc424a', dark: '#dc222a', light: '#ff626a' },
        bgMain: { light: '#f4f5f7', dark: '#000000' },
        card: { light: '#ffffff', dark: '#191c24' },
        sidebar: { DEFAULT: '#191c24', light: '#191c24', dark: '#191c24' },
      },
      animation: {
        'pulse-yellow': 'pulse 2s cubic-bezier(0.4,0,0.6,1) infinite',
        'slide-in': 'slideIn 0.3s ease-out',
        'fade-in': 'fadeIn 0.3s ease-out',
        'count-up': 'countUp 1s ease-out',
        'spin-slow': 'spin 3s linear infinite',
      }
    }
  },
  plugins: []
}
