/** @type {import('tailwindcss').Config} */
// Màu primary/accent đọc từ CSS variables do ThemeProvider set lúc chạy
// (admin cấu hình). Giá trị dự phòng là theme mặc định #145237 / #E07A1F
// để trang vẫn đúng màu trước khi cấu hình được tải.
const withVar = (name, fallback) =>
  `rgb(var(${name}, ${fallback}) / <alpha-value>)`;

export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: withVar('--primary-700', '20 82 55'),
          light: withVar('--primary-600', '27 101 68'),
          dark: withVar('--primary-900', '12 53 35'),
          50: withVar('--primary-50', '234 244 238'),
          100: withVar('--primary-100', '205 229 214'),
          200: withVar('--primary-200', '163 207 180'),
          300: withVar('--primary-300', '116 180 144'),
          400: withVar('--primary-400', '71 151 110'),
          500: withVar('--primary-500', '40 122 82'),
          600: withVar('--primary-600', '27 101 68'),
          700: withVar('--primary-700', '20 82 55'),
          800: withVar('--primary-800', '15 66 48'),
          900: withVar('--primary-900', '12 53 35'),
          950: withVar('--primary-950', '6 30 20'),
        },
        accent: {
          DEFAULT: withVar('--accent-500', '224 122 31'),
          light: withVar('--accent-300', '240 165 90'),
          dark: withVar('--accent-700', '160 82 18'),
          50: withVar('--accent-50', '253 244 231'),
          100: withVar('--accent-100', '250 227 194'),
          200: withVar('--accent-200', '245 198 132'),
          300: withVar('--accent-300', '240 165 90'),
          400: withVar('--accent-400', '232 148 58'),
          500: withVar('--accent-500', '224 122 31'),
          600: withVar('--accent-600', '194 102 23'),
          700: withVar('--accent-700', '160 82 18'),
          800: withVar('--accent-800', '126 63 14'),
          900: withVar('--accent-900', '92 45 10'),
        }
      },
      fontFamily: {
        sans: ['var(--font-sans)', 'Inter', 'system-ui', 'sans-serif'],
        display: ['var(--font-sans)', 'Inter', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        'display-sm': ['1.875rem', { lineHeight: '2.25rem', letterSpacing: '-0.01em', fontWeight: '700' }],
        'display': ['2.25rem', { lineHeight: '2.75rem', letterSpacing: '-0.02em', fontWeight: '700' }],
        'display-lg': ['3rem', { lineHeight: '3.5rem', letterSpacing: '-0.025em', fontWeight: '700' }],
      },
      // Semantic aspect ratios used across listing/detail pages so every
      // card crops media the same way.
      aspectRatio: {
        tile: '1 / 1',
        card: '4 / 3',
        banner: '21 / 9',
      },
      spacing: {
        '18': '4.5rem',
        '22': '5.5rem',
        '30': '7.5rem',
        '34': '8.5rem',
      },
      maxWidth: {
        '8xl': '88rem',
      },
      borderRadius: {
        '4xl': '2rem',
      },
      boxShadow: {
        'soft': '0 1px 2px 0 rgba(15, 23, 42, 0.04), 0 1px 3px 0 rgba(15, 23, 42, 0.06)',
        'card': '0 1px 3px 0 rgba(15, 23, 42, 0.04), 0 4px 12px -2px rgba(15, 23, 42, 0.06)',
        'card-hover': '0 4px 8px -2px rgba(15, 23, 42, 0.06), 0 12px 24px -4px rgba(15, 23, 42, 0.10)',
        'card-soft': '0 1px 2px 0 rgba(15, 23, 42, 0.03), 0 8px 24px -8px rgba(15, 23, 42, 0.08)',
        'ring-primary': '0 0 0 4px rgba(27, 94, 32, 0.12)',
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-in-out',
        'slide-up': 'slideUp 0.5s ease-out',
        'slide-down': 'slideDown 0.5s ease-out',
        'shimmer': 'shimmer 1.6s linear infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideDown: {
          '0%': { opacity: '0', transform: 'translateY(-20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-1000px 0' },
          '100%': { backgroundPosition: '1000px 0' },
        },
      },
    },
  },
  plugins: [],
};
