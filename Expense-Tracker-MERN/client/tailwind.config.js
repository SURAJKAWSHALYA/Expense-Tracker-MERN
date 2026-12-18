export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      boxShadow: {
        glow: '0 24px 60px rgba(109, 74, 255, 0.12)',
        glass: '0 8px 32px 0 rgba(0, 0, 0, 0.3)',
        card: '0 8px 28px rgba(23, 19, 38, 0.045)',
      },
      backgroundImage: {
        'hero-gradient': 'radial-gradient(circle at top left, rgba(109,74,255,0.09), transparent 28%), radial-gradient(circle at bottom right, rgba(250,204,21,0.06), transparent 24%)',
        'glass-gradient': 'linear-gradient(135deg, rgba(255, 255, 255, 0.05), rgba(255, 255, 255, 0.01))',
      },
      colors: {
        surface: '#F5F6FA',
        ck: {
          app: '#F5F6FA',
          sidebar: '#FFFFFF',
          header: '#FFFFFF',
          card: '#FFFFFF',
          lavender: '#F8F7FF',
          border: '#E8E5F0',
          primary: '#6D4AFF',
          secondary: '#8B5CF6',
          soft: '#F0EBFF',
          yellow: '#FACC15',
          lime: '#84CC16',
          text: '#171326',
          sub: '#6B667A',
          muted: '#9691A3',
          disabled: '#B8B4C2',
          success: '#16A34A',
          warning: '#D97706',
          danger: '#DC2626',
          info: '#2563EB',
        },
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
