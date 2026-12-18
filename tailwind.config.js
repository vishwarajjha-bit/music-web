/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx,js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        sans: [
          '-apple-system',
          'BlinkMacSystemFont',
          '"SF Pro Display"',
          '"SF Pro Text"',
          '"Inter"',
          '"Plus Jakarta Sans"',
          'system-ui',
          'sans-serif'
        ]
      },
      colors: {
        ios: {
          blue: '#0A84FF',
          green: '#34C759',
          red: '#FF3B30',
          pink: '#FF2D55',
          purple: '#BF5AF2',
          orange: '#FF9F0A',
          gray: '#8E8E93',
          surface: '#141416'
        }
      },
      borderRadius: {
        glass: '22px',
        'glass-lg': '28px'
      },
      transitionTimingFunction: {
        spring: 'cubic-bezier(0.22, 1, 0.36, 1)'
      }
    }
  },
  plugins: []
};
