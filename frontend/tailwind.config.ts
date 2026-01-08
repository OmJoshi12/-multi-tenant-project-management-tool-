import type { Config } from 'tailwindcss'

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      boxShadow: {
        soft: '0 10px 30px rgba(16, 24, 40, 0.10)',
        bloom: '0 18px 70px rgba(15, 23, 42, 0.18)',
      },
      colors: {
        ink: {
          900: '#0B1220',
          800: '#101828',
          700: '#1D2939',
          600: '#344054',
        },
      },
      borderRadius: {
        xl2: '1.25rem',
      },
      keyframes: {
        shimmer: {
          '0%': { transform: 'translateX(-60%)' },
          '100%': { transform: 'translateX(120%)' },
        },
        gradientShift: {
          '0%, 100%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
        },
        floaty: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-6px)' },
        },
        glowPulse: {
          '0%, 100%': { opacity: '0.55' },
          '50%': { opacity: '0.9' },
        },
      },
      animation: {
        shimmer: 'shimmer 1.25s infinite',
        gradientShift: 'gradientShift 6s ease-in-out infinite',
        floaty: 'floaty 3.6s ease-in-out infinite',
        glowPulse: 'glowPulse 2.4s ease-in-out infinite',
      },
    },
  },
  plugins: [],
} satisfies Config
