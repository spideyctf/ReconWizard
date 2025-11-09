/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/**/*.{js,jsx,ts,tsx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        'primary': '#00ff41', // Neon green
        'primary-dark': '#00cc33', // Darker neon green
        'background-light': '#0a0a0a', // Very dark for light mode
        'background-dark': '#000000', // Pure black
        'dark-bg': '#000000', // Pure black background
        'dark-card': '#111111', // Very dark gray for cards
        'dark-border': '#00ff41', // Neon green borders
        'accent': '#00ff41', // Neon green accent
        'accent-hover': '#00cc33', // Darker neon green on hover
        'success': '#00ff41', // Neon green for success
        'warning': '#ffff00', // Neon yellow for warnings
        'danger': '#ff0040', // Neon red for danger
        'info': '#00ffff', // Neon cyan for info
        'text-primary': '#00ff41', // Neon green text
        'text-secondary': '#ffffff', // White text
        'text-muted': '#888888' // Gray text
      },
      fontFamily: {
        'display': ['Space Grotesk', 'sans-serif'],
        'mono': ['JetBrains Mono', 'monospace'],
        'sans': ['Inter', 'sans-serif']
      },
      animation: {
        'fade-in-up': 'fade-in-up 0.8s ease-out forwards',
        'fade-in-down': 'fade-in-down 0.8s ease-out forwards',
      },
      keyframes: {
        'fade-in-up': {
          'from': { opacity: '0', transform: 'translateY(20px)' },
          'to': { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in-down': {
          'from': { opacity: '0', transform: 'translateY(-20px)' },
          'to': { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
}
