/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        brand: {
          dark: '#0B132B',      // Rich dark space cadet blue
          navy: '#1C2541',      // Slate blue
          blue: '#3A86C8',      // Corporate primary blue
          cyan: '#06B6D4',      // Accent neon cyan
          teal: '#0D9488',      // Mid accent teal
          light: '#F8FAFC',     // Background white/slate-50
          cardDark: '#1E293B',  // Slate 800 for dark mode cards
          cardLight: '#FFFFFF', // White for light mode cards
        }
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-conic': 'conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))',
      },
    },
  },
  plugins: [],
}
