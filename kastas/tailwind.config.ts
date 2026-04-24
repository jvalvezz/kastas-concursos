import type { Config } from 'tailwindcss'

/**
 * KASTAS — sistema de design
 * Inspiração: biblioteca universitária clássica × ferramenta moderna afiada.
 * Sem gradientes, sem glow, sem glassmorphism. Papel, tinta, ouro, verde garrafa.
 */
const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // Papel / marfim — background principal
        paper: {
          DEFAULT: '#F4EFE4',   // ivory base, papel levemente envelhecido
          warm: '#EBE4D3',      // tonalidade mais quente para fills sutis
          deep: '#E0D7C2',      // divisor pesado, borda selecionada
          edge: '#D9CFB9',      // hairline
        },
        // Tinta — tipografia e contraste alto
        ink: {
          DEFAULT: '#1A1714',   // nanquim quente
          soft: '#3D362E',      // corpo de texto
          muted: '#6B6358',     // texto secundário
          faint: '#938978',     // metadata, timestamps
        },
        // Verde garrafa — cor primária de marca (Oxford / biblioteca)
        forest: {
          DEFAULT: '#1E3A2E',
          deep: '#13261E',
          soft: '#2F5844',
          tint: '#E5EAE1',      // bg-tint
        },
        // Ouro oxidado — acento institucional (detalhe, selos, destaques)
        gilt: {
          DEFAULT: '#B08D3C',
          bright: '#D4A84A',
          dark: '#8A6E2E',
          tint: '#F2E8CC',
        },
        // Bordô — vermelho de selo/carimbo (erros, alertas, ênfase)
        burgundy: {
          DEFAULT: '#7B1E1F',
          deep: '#5C1616',
          soft: '#A03A3A',
          tint: '#F0DFDF',
        },
        // Oxford blue — informação / gráficos
        oxford: {
          DEFAULT: '#2B4B7A',
          deep: '#1C3556',
          soft: '#5577A8',
          tint: '#DFE6F0',
        },
      },
      fontFamily: {
        // Serif display: manchetes, títulos, citações.
        display: ['var(--font-cormorant)', 'Cormorant Garamond', 'Georgia', 'serif'],
        // Sans-serif UI: corpo, botões, navegação.
        sans: ['var(--font-inter)', 'Inter', 'system-ui', 'sans-serif'],
        // Mono: números, labels técnicas, índices.
        mono: ['var(--font-mono)', 'JetBrains Mono', 'ui-monospace', 'monospace'],
      },
      fontSize: {
        // escala editorial
        'display-2xl': ['clamp(4rem, 9vw, 7.5rem)', { lineHeight: '0.92', letterSpacing: '-0.035em' }],
        'display-xl':  ['clamp(3rem, 6vw, 5.5rem)',  { lineHeight: '0.95', letterSpacing: '-0.03em'  }],
        'display-lg':  ['clamp(2.25rem, 4.5vw, 3.75rem)', { lineHeight: '1.02', letterSpacing: '-0.02em' }],
        'display-md':  ['clamp(1.75rem, 3vw, 2.5rem)',    { lineHeight: '1.1',  letterSpacing: '-0.015em' }],
      },
      letterSpacing: {
        'widest-2': '0.28em',
      },
      borderRadius: {
        // mantém discreto — biblioteca não usa radius extremo
        'sm': '2px',
        'DEFAULT': '3px',
        'md': '4px',
        'lg': '6px',
      },
      boxShadow: {
        // sombras suaves tipo impressão/papel em mesa
        'paper': '0 1px 0 rgba(26,23,20,0.04), 0 2px 8px -2px rgba(26,23,20,0.08)',
        'paper-lg': '0 1px 0 rgba(26,23,20,0.06), 0 20px 40px -16px rgba(26,23,20,0.16)',
        'ink': '4px 4px 0 0 #1A1714',
        'forest': '4px 4px 0 0 #1E3A2E',
        'inset-hair': 'inset 0 -1px 0 0 #D9CFB9',
      },
      keyframes: {
        fadeIn: { '0%': { opacity: '0' }, '100%': { opacity: '1' } },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        'fade-in': 'fadeIn 400ms ease-out forwards',
        'slide-up': 'slideUp 500ms cubic-bezier(0.22, 1, 0.36, 1) forwards',
      },
    },
  },
  plugins: [],
}

export default config
