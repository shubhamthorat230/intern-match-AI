/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}",
    "./lib/**/*.{js,jsx,ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          purple: "#764ba2",
          indigo: "#667eea"
        }
      },
      backgroundImage: {
        "hero-gradient": "linear-gradient(135deg, #667eea 0%, #764ba2 100%)"
      },
      boxShadow: {
        glass: "0 25px 65px rgba(15, 23, 42, 0.25)"
      }
    }
  },
  plugins: []
};

