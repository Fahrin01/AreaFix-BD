/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#eefdf3",
          100: "#d7f9e2",
          200: "#b2f0c8",
          300: "#7ee3a8",
          400: "#45cd82",
          500: "#1fb266",
          600: "#128f51",
          700: "#107242",
          800: "#125a37",
          900: "#104a2f",
        },
      },
    },
  },
  plugins: [],
};
