/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'em-black': '#0A0A0F',
        'em-dark': '#1A1A2E',
        'em-darker': '#0D0D1A',
        'em-cyan': '#00D4FF',
        'em-purple': '#6C63FF',
        'em-green': '#00FF88',
        'em-red': '#FF6B6B',
        'em-yellow': '#FFD700',
        'em-card': '#16213E',
        'em-border': '#2A2A4A',
      },
      fontFamily: {
        'orbitron': ['Orbitron', 'sans-serif'],
        'rajdhani': ['Rajdhani', 'sans-serif'],
        'exo': ['Exo 2', 'sans-serif'],
      },
      animation: {
        'pulse-glow': 'pulseGlow 2s ease-in-out infinite',
        'float': 'float 3s ease-in-out infinite',
        'glitch': 'glitch 1s linear infinite',
        'scan': 'scan 2s linear infinite',
        'typewriter': 'typewriter 3s steps(40) forwards',
        'spin-slow': 'spin 8s linear infinite',
      },
      keyframes: {
        pulseGlow: {
          '0%, 100%': { boxShadow: '0 0 20px rgba(0, 212, 255, 0.4)' },
          '50%': { boxShadow: '0 0 60px rgba(0, 212, 255, 0.8)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        glitch: {
          '0%, 100%': { textShadow: '2px 0 #00D4FF, -2px 0 #FF6B6B' },
          '25%': { textShadow: '-2px 0 #00D4FF, 2px 0 #FF6B6B' },
          '50%': { textShadow: '2px 2px #6C63FF, -2px -2px #00FF88' },
          '75%': { textShadow: '-2px 2px #00D4FF, 2px -2px #FF6B6B' },
        },
        scan: {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(100vh)' },
        },
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'circuit-pattern': "url('/circuit-bg.svg')",
      }
    },
  },
  plugins: [],
}