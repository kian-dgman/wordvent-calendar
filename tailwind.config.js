/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cream: {
          50: '#FDFCF9',
          100: '#FAF7F2',
          200: '#F5EFE6',
          300: '#EADFCF',
        },
        frosting: {
          pink: '#FB7185',
          rose: '#F43F5E',
          soft: '#FDE2E4',
        },
        cocoa: {
          light: '#78350F',
          dark: '#451A03',
          border: '#361502',
        },
        matcha: {
          light: '#BBF7D0',
          base: '#4ADE80',
          dark: '#16A34A',
        },
        honey: {
          light: '#FEF3C7',
          base: '#F59E0B',
          amber: '#D97706',
        },
        lavender: {
          light: '#F3E8FF',
          base: '#A855F7',
        },
        mint: {
          light: '#CCFBF1',
          base: '#14B8A6',
        }
      },
      fontFamily: {
        sans: [
          'system-ui',
          '-apple-system',
          'BlinkMacSystemFont',
          '"Segoe UI"',
          'Roboto',
          'sans-serif'
        ],
        display: [
          'ui-rounded',
          '"Fredoka"',
          '"Comfortaa"',
          'system-ui',
          '-apple-system',
          'sans-serif'
        ]
      },
      boxShadow: {
        'cute': '0 4px 14px 0 rgba(120, 53, 15, 0.12)',
        'cute-lg': '0 10px 25px -3px rgba(120, 53, 15, 0.18)',
        'door': '0 6px 0 0 #451A03, 0 12px 20px rgba(69, 26, 3, 0.25)',
        'door-pressed': '0 2px 0 0 #451A03, 0 4px 8px rgba(69, 26, 3, 0.25)',
      }
    },
  },
  plugins: [],
}
