import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'
import fs from 'fs'
import path from 'path'

const prisma = new PrismaClient()

async function main() {
  console.log('[seed] Iniciando semeadura do acervo...')

  // 1. Usuário master
  const hash = await bcrypt.hash('embraer170', 12)
  await prisma.user.upsert({
    where: { email: 'jvaa7476@gmail.com' },
    update: { role: 'master' },
    create: { name: 'Administrador', email: 'jvaa7476@gmail.com', passwordHash: hash, role: 'master' },
  })
  console.log('[seed] Redator-chefe registrado')

  // 2. Provas
  const provasJson = JSON.parse(fs.readFileSync(
    path.join(__dirname, '../../materiais/provas/provas.json'), 'utf-8'
  ))

  for (const prova of provasJson.provas) {
    await prisma.prova.upsert({
      where: { id: prova.id },
      update: { titulo: prova.titulo },
      create: {
        id: prova.id, titulo: prova.titulo, cargo: prova.cargo,
        ano: prova.ano, mes: prova.mes ?? null, turno: prova.turno ?? null,
        banca: prova.banca ?? null, empresa: prova.empresa ?? null,
        processo: prova.processo ?? null, numQuestoes: prova.num_questoes ?? null,
        distribuicao: prova.distribuicao ?? null,
      },
    })
  }
  console.log(`[seed] ${provasJson.provas.length} provas catalogadas`)

  // 3. Questões
  const questoesJson = JSON.parse(fs.readFileSync(
    path.join(__dirname, '../../materiais/questoes/questoes.json'), 'utf-8'
  ))

  let importadas = 0
  for (const q of questoesJson.questoes) {
    await prisma.questao.upsert({
      where: { id: q.id },
      update: {
        enunciado: q.enunciado,
        alternativas: q.alternativas,
        respostaCorreta: q.resposta_correta ?? null,
      },
      create: {
        id: q.id,
        provaId: q.prova_id ?? null,
        numero: q.numero,
        disciplina: q.disciplina,
        enunciado: q.enunciado,
        alternativas: q.alternativas,
        respostaCorreta: q.resposta_correta ?? null,
        fonte: q.fonte ?? null,
        ano: q.ano ?? null,
        cargo: q.cargo ?? null,
      },
    })
    importadas++
  }
  console.log(`[seed] ${importadas} questões compostas no acervo`)
  console.log('[seed] Edição concluída.')
}

main().catch(e => { console.error(e); process.exit(1) }).finally(() => prisma.$disconnect())
