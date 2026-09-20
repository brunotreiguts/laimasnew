import type { Config } from 'tailwindcss'

export default {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        pine: {
          50: '#f2f6f3',
          100: '#e1ece3',
          200: '#c5dacb',
          600: '#2f693f',
          700: '#245230',
          800: '#1b3d22',
          900: '#15311b',
        },
        linen: {
          50: '#FAF8F5',
          100: '#F3EFE9',
          200: '#E8E1D5',
          300: '#DACDBB',
        },
        terracotta: {
          500: '#D97736',
          600: '#C86D51',
          700: '#A9543B',
        },
        sage: '#7A8F78',
        charcoal: '#2D312E',
      },
      fontFamily: {
        serif: ['EB Garamond Macron Fix', 'var(--font-eb-garamond)', 'Georgia', 'serif'],
        sans: ['var(--font-plus-jakarta-sans)', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 8px 30px rgba(27, 61, 34, 0.05)',
        hover: '0 14px 40px rgba(27, 61, 34, 0.10)',
      },
      borderRadius: {
        DEFAULT: '0.5rem',
        lg: '1rem',
        xl: '1.5rem',
      },
    },
  },
  plugins: [],
} satisfies Config
