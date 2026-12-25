import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        charcoal: {
          DEFAULT: '#171717',
          soft: '#1F1F1F',
          muted: '#2A2A2A',
          border: '#323232',
        },
        gold: {
          DEFAULT: '#C6A15B',
          light: '#D8BA7D',
          dark: '#9E7C3E',
          subtle: 'rgba(198, 161, 91, 0.14)',
        },
        cream: {
          DEFAULT: '#F5F0E8',
          deep: '#EAE2D5',
          light: '#FAF7F2',
        },
      },
      fontFamily: {
        serif: ['var(--font-cormorant)', 'Georgia', 'serif'],
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
      },
      letterSpacing: {
        editorial: '0.22em',
        refined: '0.12em',
      },
      transitionTimingFunction: {
        luxury: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
      boxShadow: {
        editorial: '0 24px 60px -20px rgba(23, 23, 23, 0.25)',
        gold: '0 10px 30px -12px rgba(198, 161, 91, 0.45)',
      },
    },
  },
  plugins: [],
};

export default config;
