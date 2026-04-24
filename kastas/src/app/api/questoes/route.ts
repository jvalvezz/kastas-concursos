import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const QuestaoSchema = z.object({
  id: z.string().optional(),
  provaId: z.string().optional(),
  numero: z.number().int().min(1),
  disciplina: z.string(),
  enunciado: z.string().min(10),
  alternativas: z.record(z.string()),
  respostaCorreta: z.string().max(1).nullable().optional(),
  fonte: z.string().optional(),
  ano: z.number().optional(),
  cargo: z.string().optional(),
})

// GET /api/questoes
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const disciplina = searchParams.get('disciplina')
  const provaId = searchParams.get('provaId')
  const page = parseInt(searchParams.get('page') ?? '1')
  const limit = parseInt(searchParams.get('limit') ?? '20')
  const skip = (page - 1) * limit

  const where: any = { ativa: true }
  if (disciplina) where.disciplina = disciplina
  if (provaId) where.provaId = provaId

  const [questoes, total] = await Promise.all([
    prisma.questao.findMany({ where, skip, take: limit, orderBy: { createdAt: 'desc' } }),
    prisma.questao.count({ where }),
  ])

  // Para usuários não-master, esconder respostaCorreta
  const session = await getServerSession(authOptions)
  const isMaster = (session?.user as any)?.role === 'master'

  const data = questoes.map((q) => ({
    ...q,
    respostaCorreta: isMaster ? q.respostaCorreta : undefined,
  }))

  return NextResponse.json({ data, total, page, limit })
}

// POST /api/questoes  (master only)
export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if ((session?.user as any)?.role !== 'master')
    return NextResponse.json({ error: 'Não autorizado' }, { status: 403 })

  const body = await req.json()
  const parsed = QuestaoSchema.safeParse(body)
  if (!parsed.success)
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })

  const data = parsed.data
  const id = data.id ?? `CUSTOM_${Date.now()}_q${data.numero}`

  const questao = await prisma.questao.upsert({
    where: { id },
    create: { ...data, id, criadaPorId: (session!.user as any).id },
    update: { ...data },
  })

  return NextResponse.json(questao, { status: 201 })
}

// DELETE /api/questoes?id=xxx  (master only)
export async function DELETE(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if ((session?.user as any)?.role !== 'master')
    return NextResponse.json({ error: 'Não autorizado' }, { status: 403 })

  const id = new URL(req.url).searchParams.get('id')
  if (!id) return NextResponse.json({ error: 'ID obrigatório' }, { status: 400 })

  await prisma.questao.update({ where: { id }, data: { ativa: false } })
  return NextResponse.json({ ok: true })
}
