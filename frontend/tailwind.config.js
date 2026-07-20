/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Primary dark background
        bg: {
          primary:    '#0D0F14',
          secondary:  '#131620',
          card:       '#181C28',
          elevated:   '#1E2235',
          border:     '#252A3D',
          'border-light': '#2E3450',
        },
        // Brand purple (matches screenshots)
        brand: {
          DEFAULT:    '#7C5CFC',
          light:      '#9B80FF',
          dark:       '#5A3ED9',
          muted:      '#7C5CFC1A',
        },
        // Semantic colors
        success:  { DEFAULT: '#10D9A4', muted: '#10D9A41A', text: '#10D9A4' },
        warning:  { DEFAULT: '#F59E0B', muted: '#F59E0B1A', text: '#F59E0B' },
        danger:   { DEFAULT: '#EF4444', muted: '#EF44441A', text: '#EF4444' },
        info:     { DEFAULT: '#3B82F6', muted: '#3B82F61A', text: '#3B82F6' },
        // Text
        text: {
          primary:   '#F1F5F9',
          secondary: '#94A3B8',
          muted:     '#64748B',
          inverse:   '#0D0F14',
        },
        // Vital sign specific colors
        vital: {
          heart:    '#EF4444',
          spo2:     '#3B82F6',
          bp:       '#7C5CFC',
          temp:     '#F59E0B',
          resp:     '#10D9A4',
        },
      },
      fontFamily: {
        sans:  ['Inter', 'system-ui', 'sans-serif'],
        mono:  ['JetBrains Mono', 'Fira Code', 'monospace'],
        display: ['Cal Sans', 'Inter', 'sans-serif'],
      },
      fontSize: {
        '2xs': ['10px', { lineHeight: '14px' }],
      },
      borderRadius: {
        'xl':  '12px',
        '2xl': '16px',
        '3xl': '24px',
      },
      boxShadow: {
        'card':   '0 1px 3px rgba(0,0,0,0.4), 0 1px 2px rgba(0,0,0,0.3)',
        'brand':  '0 0 20px rgba(124, 92, 252, 0.25)',
        'danger': '0 0 20px rgba(239, 68, 68, 0.2)',
        'success':'0 0 20px rgba(16, 217, 164, 0.2)',
        'glow':   '0 0 40px rgba(124, 92, 252, 0.15)',
      },
      animation: {
        'pulse-slow':  'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'ping-slow':   'ping 2s cubic-bezier(0, 0, 0.2, 1) infinite',
        'fade-in':     'fadeIn 0.3s ease-in-out',
        'slide-in':    'slideIn 0.3s ease-out',
        'count-up':    'countUp 1s ease-out',
      },
      keyframes: {
        fadeIn:  { '0%': { opacity: '0' }, '100%': { opacity: '1' } },
        slideIn: { '0%': { transform: 'translateY(8px)', opacity: '0' }, '100%': { transform: 'translateY(0)', opacity: '1' } },
      },
      backgroundImage: {
        'grid-pattern': "url(\"data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.02'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E\")",
      },
    },
  },
  plugins: [],
}
