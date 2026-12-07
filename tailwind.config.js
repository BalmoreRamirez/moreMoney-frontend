/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{vue,js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Montserrat', 'sans-serif'],
        mono: ['Montserrat', 'sans-serif'],
      },
      colors: {
        // Tokens de marca y estados financieros
        navy: {
          DEFAULT: 'var(--color-brand)',
          50:  '#F4F1FA',
          100: '#EAE6F6',
          200: '#D4CDEB',
          300: '#B8ACD8',
          400: '#9688C2',
          500: '#8275B6',
          600: '#695B9A',
          700: '#5D508E',
          800: '#474258',
          900: '#302B53',
        },
        // Accent lavanda
        gold: {
          DEFAULT: 'var(--color-accent)',
          light:   'var(--color-accent-bg)',
          dark:    'var(--color-accent-hover)',
        },
        // Éxito / Disponible / Pagado
        success: {
          DEFAULT: 'var(--color-success)',
          light:   'var(--color-success-bg)',
          dark:    'var(--color-success-text)',
        },
        // Alerta / Gastado / Pendiente
        alert: {
          DEFAULT: 'var(--color-alert)',
          light:   'var(--color-alert-bg)',
          dark:    'var(--color-alert-text)',
        },
        // Peligro / Límite crítico
        danger: {
          DEFAULT: 'var(--color-danger)',
          light:   'var(--color-danger-bg)',
          dark:    'var(--color-danger-text)',
        },
      },
      borderRadius: {
        card: '1.375rem',
        xl: '1.125rem',
        '2xl': '1.375rem',
      },
      boxShadow: {
        glow:    'var(--shadow-float)',
        card:    'var(--shadow-soft)',
        success: '0 4px 16px rgba(39, 133, 101, 0.12)',
        danger:  '0 4px 16px rgba(163, 77, 96, 0.12)',
      },
    },
  },
  plugins: [],
}
