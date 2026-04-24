import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const RespostaSchema = z.object({
  questaoId: z.string(),
  resposta: z.string().max(1),
  tempoMs: z.number().optional(),
  sessaoId: z.string().optional(),
})

// POST /api/progress – registra uma resposta
export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user) return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })

  const body = await req.json()
  const parsed = RespostaSchema.safeParse(body)
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })

  const { questaoId, resposta, tempoMs, sessaoId } = parsed.data
  const userId = (session.user as any).id as string

  const questao = await prisma.questao.findUnique({ where: { id: questaoId } })
  if (!questao) return NextResponse.json({ error: 'Questão não encontrada' }, { status: 404 })

  const correta = questao.respostaCorreta === resposta

  const registro = await prisma.respostaUsuario.create({
    data: { userId, questaoId, resposta, correta, tempoMs, sessaoId },
  })

  return NextResponse.json({ correta, respostaCorreta: questao.respostaCorreta, id: registro.id })
}

// GET /api/progress – desempenho do usuário logado
export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session?.user) return NextResponse.json({ error: 'Não autenticado' }, { status: 401 })

  const userId = (session.user as any).id as string

  const respostas = await prisma.respostaUsuario.findMany({
    where: { userId },
    include: { questao: { select: { disciplina: true } } },
    orderBy: { createdAt: 'desc' },
  })

  // Agrupar por disciplina
  const discMap: Record<string, { total: number; acertos: number }> = {}
  for (const r of respostas) {
    const d = r.questao.disciplina
    if (!discMap[d]) discMap[d] = { total: 0, acertos: 0 }
    discMap[d].total++
    if (r.correta) discMap[d].acertos++
  }

  const porDisciplina = Object.entries(discMap).map(([disciplina, { total, acertos }]) => ({
    disciplina,
    totalRespondidas: total,
    totalAcertos: acertos,
    percentualAcerto: total > 0 ? Math.round((acertos / total) * 100) : 0,
  }))

  // Últimas 30 respostas para gráfico de evolução
  const ultimas30 = respostas.slice(0, 30).reverse().map((r, i) => ({
    index: i + 1,
    correta: r.correta ? 1 : 0,
    disciplina: r.questao.disciplina,
    data: r.createdAt,
  }))

  const totalRespondidas = respostas.length
  const totalAcertos = respostas.filter((r) => r.correta).length
  const percentualGeral = totalRespondidas > 0 ? Math.round((totalAcertos / totalRespondidas) * 100) : 0

  // Sessões de estudo
  const sessoes = await prisma.sessaoEstudo.count({ where: { userId } })

  return NextResponse.json({
    totalRespondidas,
    totalAcertos,
    percentualGeral,
    sessoesEstudo: sessoes,
    porDisciplina,
    ultimas30,
  })
}
