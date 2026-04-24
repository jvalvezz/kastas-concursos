import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export const DISC_LABELS: Record<string, string> = {
  lingua_portuguesa: 'Língua Portuguesa',
  matematica: 'Matemática',
  quimica: 'Química',
  fisica: 'Física',
  conhecimentos_especificos: 'Conhec. Específicos',
  atualidades: 'Atualidades',
  informatica: 'Informática',
}

/** Cores de gráfico — paleta de biblioteca (verde, ouro, bordô, oxford, tinta). */
export const DISC_COLORS: Record<string, string> = {
  lingua_portuguesa: '#2B4B7A',          // oxford blue
  matematica: '#1E3A2E',                 // verde garrafa
  quimica: '#B08D3C',                    // ouro oxidado
  fisica: '#7B1E1F',                     // bordô
  conhecimentos_especificos: '#5C1616',  // bordô profundo
  atualidades: '#6B6358',                // tinta
  informatica: '#8A6E2E',                // ouro escuro
}

/** Códigos de cadastro no estilo biblioteca (ex-libris). */
export const DISC_CODES: Record<string, string> = {
  lingua_portuguesa: 'I',
  matematica: 'II',
  quimica: 'III',
  fisica: 'IV',
  conhecimentos_especificos: 'V',
  atualidades: 'VI',
  informatica: 'VII',
}

/** Abreviações curtas (3 letras) — estilo catálogo. */
export const DISC_ABBR: Record<string, string> = {
  lingua_portuguesa: 'LPT',
  matematica: 'MAT',
  quimica: 'QUI',
  fisica: 'FIS',
  conhecimentos_especificos: 'ESP',
  atualidades: 'ATU',
  informatica: 'INF',
}

export function formatPercent(value: number) {
  return `${Math.round(value)}%`
}

export function gradeLabel(pct: number) {
  if (pct >= 80) return { label: 'Exímio', color: 'text-forest' }
  if (pct >= 60) return { label: 'Sólido', color: 'text-oxford' }
  if (pct >= 40) return { label: 'Em marcha', color: 'text-gilt-dark' }
  return { label: 'Em formação', color: 'text-burgundy' }
}
