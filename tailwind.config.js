/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        page: '#f7f3eb',
        charcoal: '#333333',
        charcoalDark: '#242421',
        gold: {
          DEFAULT: '#d97706',
          dark: '#b45309',
          light: '#f59e0b',
        },
      },
      fontFamily: {
        sans: ['Manrope', 'system-ui', 'sans-serif'],
        heading: ['Manrope', 'system-ui', 'sans-serif'],
        mono: ['"DM Mono"', 'monospace'],
      },
      backgroundImage: {
        'brand-gradient': 'linear-gradient(110deg, #b45309, #d97706, #f59e0b)',
        'brand-gradient-soft': 'linear-gradient(to right, rgba(197,160,89,0.15), rgba(184,134,11,0.15))',
      },
      boxShadow: {
        glow: '0 8px 30px -8px rgba(197, 160, 89, 0.35)',
        'glow-lg': '0 20px 45px -12px rgba(197, 160, 89, 0.3)',
      },
      animation: {
        'gradient-shift': 'gradient-shift 6s ease infinite',
        blink: 'blink 1s step-end infinite',
        'pulse-gold': 'pulse-gold 2s infinite',
      },
      keyframes: {
        'gradient-shift': {
          '0%, 100%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
        },
        blink: {
          '0%, 100%': { opacity: 1 },
          '50%': { opacity: 0 },
        },
        'pulse-gold': {
          '0%': { boxShadow: '0 0 0 0 rgba(197, 160, 89, 0.5)' },
          '70%': { boxShadow: '0 0 0 8px rgba(197, 160, 89, 0)' },
          '100%': { boxShadow: '0 0 0 0 rgba(197, 160, 89, 0)' },
        },
      },
    },
  },
  plugins: [],
}
