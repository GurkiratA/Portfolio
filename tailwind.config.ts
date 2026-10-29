import type { Config } from 'tailwindcss'

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: { DEFAULT: '#0d0f12', 900: '#08090b', 800: '#111419', 700: '#161a21', 600: '#1e232c' },
        cyan: { glow: '#00f3ff' },
        violet: { glow: '#7000ff', soft: '#9d5cff' },
        code: { green: '#00ff66' },
        ink: { DEFAULT: '#e6edf3', muted: '#9aa7b4', dim: '#6b7785' },
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['var(--font-mono)', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
      },
      boxShadow: {
        'glow-cyan': '0 0 0 1px rgba(0,243,255,0.35), 0 0 24px -4px rgba(0,243,255,0.45)',
        'glow-violet': '0 0 0 1px rgba(157,92,255,0.4), 0 0 28px -4px rgba(112,0,255,0.55)',
        'glow-green': '0 0 0 1px rgba(0,255,102,0.35), 0 0 22px -6px rgba(0,255,102,0.5)',
      },
      keyframes: {
        blink: { '0%, 49%': { opacity: '1' }, '50%, 100%': { opacity: '0' } },
        'border-spin': { to: { '--angle': '360deg' } },
        scan: { '0%': { transform: 'translateY(-100%)' }, '100%': { transform: 'translateY(100%)' } },
      },
      animation: {
        blink: 'blink 1s steps(1) infinite',
        scan: 'scan 6s linear infinite',
      },
    },
  },
  plugins: [],
}

export default config
