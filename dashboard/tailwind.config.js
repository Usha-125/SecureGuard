/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        dell: {
          blue: '#0076ce',
          dark: '#004c8c',
          light: '#00a3e0'
        }
      }
    },
  },
  plugins: [],
}
