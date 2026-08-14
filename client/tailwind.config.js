/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          primary: '#173F5F',
          secondary: '#20639B',
          accent: '#3CAEA3',
          bg: '#F7F9FC',
          success: '#2E7D32',
          warning: '#ED6C02',
          error: '#D32F2F',
        }
      },
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'Roboto', 'Oxygen', 'Ubuntu', 'sans-serif']
      }
    },
  },
  plugins: [],
}
