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
          50: '#f0f7ff',
          100: '#e0effe',
          200: '#b9dffe',
          300: '#7cc3fd',
          400: '#36a2fa',
          500: '#0c85eb',
          600: '#026bc8',
          700: '#0355a2',
          800: '#074885',
          900: '#0b3d6f',
        },
      },
    },
  },
  plugins: [],
}
