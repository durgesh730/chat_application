/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}", "./node_modules/flowbite/**/*.js"
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(14px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'pop-in': {
          '0%': { opacity: '0', transform: 'scale(0.94) translateY(8px)' },
          '100%': { opacity: '1', transform: 'scale(1) translateY(0)' },
        },
        'slide-up': {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'msg-right': {
          '0%': { opacity: '0', transform: 'translateX(12px) translateY(6px) scale(0.97)' },
          '100%': { opacity: '1', transform: 'translateX(0) translateY(0) scale(1)' },
        },
        'msg-left': {
          '0%': { opacity: '0', transform: 'translateX(-12px) translateY(6px) scale(0.97)' },
          '100%': { opacity: '1', transform: 'translateX(0) translateY(0) scale(1)' },
        },
        'float-slow': {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        'blob-drift': {
          '0%, 100%': { transform: 'translate(0px, 0px) scale(1)' },
          '33%': { transform: 'translate(22px, -18px) scale(1.06)' },
          '66%': { transform: 'translate(-16px, 14px) scale(0.96)' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.45s cubic-bezier(0.16, 1, 0.3, 1) both',
        'fade-in': 'fade-in 0.3s ease-out both',
        'pop-in': 'pop-in 0.22s cubic-bezier(0.16, 1, 0.3, 1) both',
        'slide-up': 'slide-up 0.25s cubic-bezier(0.16, 1, 0.3, 1) both',
        'msg-right': 'msg-right 0.28s cubic-bezier(0.16, 1, 0.3, 1) both',
        'msg-left': 'msg-left 0.28s cubic-bezier(0.16, 1, 0.3, 1) both',
        'float-slow': 'float-slow 5.5s ease-in-out infinite',
        'float-delayed': 'float-slow 6.5s ease-in-out 1.5s infinite',
        'blob-drift': 'blob-drift 14s ease-in-out infinite',
      },
    },
  },
  plugins: [require('flowbite/plugin'),
  function ({ addUtilities }) {
    addUtilities({
      '.hide-scrollbar': {
        /* Hide the scrollbar */
        '::-webkit-scrollbar': { display: 'none' },
        '-ms-overflow-style': 'none',  /* Internet Explorer 10+ */
        'scrollbar-width': 'none',    /* Firefox */
      }
    })
  }],
}