export interface Questao {
  id: string
  provaId?: string
  numero: number
  disciplina: string
  enunciado: string
  alternativas: Record<string, string>
  respostaCorreta?: string | null
  fonte?: string
  ano?: number
  cargo?: string
  ativa: boolean
}

export interface Prova {
  id: string
  titulo: string
  cargo: string
  ano?: number
  turno?: string
  banca: string
  empresa: string
  numQuestoes?: number
}

export interface RespostaUsuario {
  id: string
  userId: string
  questaoId: string
  resposta: string
  correta: boolean
  tempoMs?: number
  createdAt: string
}

export interface DesempenhoDisciplina {
  disciplina: string
  totalRespondidas: number
  totalAcertos: number
  percentualAcerto: number
}

export interface UserSession {
  id: string
  name: string
  email: string
  image?: string
  role: 'master' | 'student'
}
