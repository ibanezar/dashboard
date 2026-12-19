import type { Config } from 'tailwindcss';
const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: '#0B0F14', surface: '#151B23', elevated: '#222C38', line: '#263140',
        accent: '#35A7E8', success: '#28B985', warning: '#E5A33B', critical: '#E05252',
        fg: '#E8EDF3', mute: '#98A5B5', dim: '#6B7889',
      },
      fontFamily: { sans: ['"Inter Variable"', 'Inter', 'system-ui', 'sans-serif'] },
      fontSize: { '2xs': ['10.5px', '14px'], xs: ['11.5px', '16px'], sm: ['12.5px', '18px'], base: ['13.5px', '20px'] },
      keyframes: {
        slidein: { from: { transform: 'translateX(24px)', opacity: '0' }, to: { transform: 'none', opacity: '1' } },
        slideup: { from: { transform: 'translateY(16px)', opacity: '0' }, to: { transform: 'none', opacity: '1' } },
        fade: { from: { opacity: '0' }, to: { opacity: '1' } },
        pulse2: { '0%,100%': { opacity: '.5' }, '50%': { opacity: '1' } },
      },
      animation: { slidein: 'slidein .18s ease-out', slideup: 'slideup .18s ease-out', fade: 'fade .15s ease-out', pulse2: 'pulse2 1.4s ease-in-out infinite' },
    },
  },
  plugins: [],
};
export default config;
