/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ['class'],
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: {
          primary: '#0B0D10',
          secondary: '#111418',
          tertiary: '#161A20',
          overlay: '#0F1217',
        },
        background: {
          primary: '#0B0D10',
          secondary: '#111418',
          tertiary: '#161A20',
          overlay: '#0F1217',
        },
        border: {
          subtle: '#1F242C',
          strong: '#2A303B',
        },
        text: {
          primary: '#E5E7EB',
          secondary: '#A1A1AA',
          muted: '#8B8D98',
          disabled: '#52525B',
        },
        accent: {
          DEFAULT: '#4F7CFF',
          soft: 'rgba(79,124,255,0.12)',
          hover: '#6B91FF',
          2: '#00F5A0',
        },
        success: '#22C55E',
        danger: '#EF4444',
        warning: '#F59E0B',
        error: '#F43F5E',
        neutral: '#A1A1AA',
        rank: {
          up: '#22C55E',
          down: '#EF4444',
          neutral: '#A1A1AA',
        },
      },
      fontFamily: {
        sans: ['Outfit', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      fontSize: {
        h1: ['28px', { lineHeight: '1.2', fontWeight: '700', letterSpacing: '-0.02em' }],
        h2: ['20px', { lineHeight: '1.3', fontWeight: '600', letterSpacing: '-0.01em' }],
        h3: ['16px', { lineHeight: '1.4', fontWeight: '600', letterSpacing: '0' }],
        body: ['14px', { lineHeight: '1.6', fontWeight: '400' }],
        muted: ['13px', { lineHeight: '1.5', fontWeight: '400' }],
        label: ['12px', { lineHeight: '1.4', fontWeight: '500', letterSpacing: '0.04em' }],
      },
      spacing: {
        4.5: '18px',
        18: '72px',
      },
      borderRadius: {
        DEFAULT: '8px',
        lg: '12px',
        xl: '16px',
      },
      boxShadow: {
        'elevate-1': '0 2px 8px -2px rgba(0, 0, 0, 0.3)',
        'elevate-2': '0 4px 16px -4px rgba(0, 0, 0, 0.4)',
        'elevate-3': '0 8px 32px -8px rgba(0, 0, 0, 0.5)',
        'card': '0 2px 8px -2px rgba(0, 0, 0, 0.2), 0 0 0 1px rgba(255,255,255,0.03)',
        'card-hover': '0 8px 24px -8px rgba(0, 0, 0, 0.4), 0 0 0 1px rgba(79,124,255,0.15)',
        'modal': '0 25px 50px -12px rgba(0, 0, 0, 0.6)',
        'accent-glow': '0 0 20px rgba(79,124,255,0.3), 0 0 60px rgba(79,124,255,0.15)',
        'accent-glow-lg': '0 0 30px rgba(79,124,255,0.4), 0 0 80px rgba(79,124,255,0.2)',
      },
      keyframes: {
        'slide-in-right': {
          from: { transform: 'translateX(100%)', opacity: '0' },
          to: { transform: 'translateX(0)', opacity: '1' },
        },
        'toast-out': {
          from: { transform: 'translateX(0)', opacity: '1' },
          to: { transform: 'translateX(100%)', opacity: '0' },
        },
        'slide-up-fade': {
          'from': { transform: 'translateY(12px)', opacity: '0' },
          'to': { transform: 'translateY(0)', opacity: '1' },
        },
        'scale-in': {
          'from': { transform: 'scale(0.95)', opacity: '0' },
          'to': { transform: 'scale(1)', opacity: '1' },
        },
        'pulse-glow': {
          '0%, 100%': { boxShadow: '0 0 20px rgba(79,124,255,0.2)' },
          '50%': { boxShadow: '0 0 40px rgba(79,124,255,0.5)' },
        },
        'shimmer': {
          'from': { backgroundPosition: '-200% 0' },
          'to': { backgroundPosition: '200% 0' },
        },
      },
      animation: {
        'slide-in-right': 'slide-in-right 0.3s ease-out',
        'toast-out': 'toast-out 0.3s ease-in forwards',
        'slide-up-fade': 'slide-up-fade 0.4s ease-out',
        'scale-in': 'scale-in 0.3s ease-out',
        'pulse-glow': 'pulse-glow 3s ease-in-out infinite',
        'shimmer': 'shimmer 2s linear infinite',
      },
    },
  },
  plugins: [],
};
