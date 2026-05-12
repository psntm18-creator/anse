module.exports = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        forest: {
          50: '#f2fbf6',
          100: '#d4f3e1',
          200: '#aae6c6',
          300: '#75d3a3',
          400: '#3fb97a',
          500: '#1f9a5e',
          600: '#137a49',
          700: '#115f3b',
          800: '#104c31',
          900: '#0d3e29',
          950: '#062216',
        },
      },
      boxShadow: {
        soft: '0 20px 50px rgba(0,0,0,0.25)',
      },
    },
  },
  plugins: [],
}
