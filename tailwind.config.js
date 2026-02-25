/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        gold: {
          50:  '#fefce8',
          100: '#fef9c3',
          200: '#fef08a',
          300: '#fde047',
          400: '#facc15',
          500: '#d4af37',
          600: '#b8960c',
          700: '#927301',
          800: '#713f12',
          900: '#422006',
        },
        felt: {
          DEFAULT: '#1a4731',
          light:   '#1e5438',
          dark:    '#122e20',
        },
        casino: {
          black:  '#0a0a0a',
          dark:   '#111111',
          card:   '#1a1a1a',
          border: '#2a2a2a',
          muted:  '#3a3a3a',
        },
      },
      fontFamily: {
        display: ['var(--font-playfair)', 'Georgia', 'serif'],
        body:    ['var(--font-dm-sans)', 'system-ui', 'sans-serif'],
        mono:    ['var(--font-dm-mono)', 'monospace'],
      },
      boxShadow: {
        'gold':      '0 0 20px rgba(212, 175, 55, 0.3)',
        'gold-lg':   '0 0 40px rgba(212, 175, 55, 0.5)',
        'card':      '0 4px 20px rgba(0,0,0,0.8)',
        'card-hover':'0 8px 40px rgba(0,0,0,0.9)',
      },
      animation: {
        'glow-pulse':  'glowPulse 2s ease-in-out infinite',
      },
      keyframes: {
        glowPulse: {
          '0%, 100%': { boxShadow: '0 0 10px rgba(212, 175, 55, 0.3)' },
          '50%':      { boxShadow: '0 0 30px rgba(212, 175, 55, 0.7)' },
        },
      },
    },
  },
  plugins: [],
}