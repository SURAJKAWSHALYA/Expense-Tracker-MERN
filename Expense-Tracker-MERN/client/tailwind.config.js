export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      boxShadow: {
        glow: '0 30px 80px rgba(67, 56, 202, 0.14)',
        glass: '0 8px 32px 0 rgba(0, 0, 0, 0.3)',
      },
      backgroundImage: {
        'hero-gradient': 'radial-gradient(circle at top left, rgba(99,102,241,0.18), transparent 22%), radial-gradient(circle at bottom right, rgba(139,92,246,0.14), transparent 18%)',
        'glass-gradient': 'linear-gradient(135deg, rgba(255, 255, 255, 0.05), rgba(255, 255, 255, 0.01))',
      },
      colors: {
        surface: '#eff6ff',
        fintech: {
          dark: '#0d0714',
          card: '#160d24',
          primary: '#8b5cf6',
          accent: '#b2ff05',
          text: '#ffffff',
          muted: '#8b8599'
        }
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'Helvetica Neue', 'Arial', 'sans-serif'],
      }
    },
  },
  plugins: [],
};
