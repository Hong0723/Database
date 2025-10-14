/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}"
  ],

  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        primary: "var(--primary)",
        secondary: "var(--secondary)",
        accent: "var(--accent)",
        destructive: "var(--destructive)",
      },

      ringColor: {
        skin: "var(--ring)",
      },

      borderColor: {
        DEFAULT: "var(--border)",
      },
      textColor: {
        skin: "var(--foreground)",
      },
      backgroundColor: {
        skin: "var(--background)",
      },
    },
  },

  plugins: [],
};
