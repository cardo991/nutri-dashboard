/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        'med-bg': '#F8F9FB',
        'med-surface': '#FFFFFF',
        'med-border': '#E8EAED',
        'med-cyan': '#00B4D8',
        'med-cyan-light': '#E0F7FA',
        'med-cyan-dark': '#0077A8',
        'med-text': '#1A1D23',
        'med-muted': '#6B7280',
        'med-success': '#10B981',
        'med-warning': '#F59E0B',
        'med-danger': '#EF4444',
        'med-purple': '#7209B7',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 1px 3px 0 rgba(0,0,0,0.04), 0 1px 2px 0 rgba(0,0,0,0.06)',
        'card-hover': '0 4px 12px 0 rgba(0,180,216,0.12)',
      },
    },
  },
  plugins: [],
}
