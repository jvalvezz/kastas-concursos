'use client'
import { useSession } from 'next-auth/react'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis,
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  LineChart, Line, CartesianGrid,
} from 'recharts'
import Navbar from '@/components/Navbar'
import { DISC_LABELS, DISC_COLORS, DISC_ABBR, gradeLabel } from '@/lib/utils'

interface Progress {
  totalRespondidas: number
  totalAcertos: number
  percentualGeral: number
  sessoesEstudo: number
  porDisciplina: Array<{ disciplina: string; totalRespondidas: number; totalAcertos: number; percentualAcerto: number }>
  ultimas30: Array<{ index: number; correta: number; disciplina: string }>
}

const EditorialTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null
  return (
    <div className="sheet-flat px-3 py-2 text-xs">
      <p className="mono-label mb-1">{label}</p>
      <p className="font-display text-lg text-ink">{payload[0].value}%</p>
    </div>
  )
}

export default function DashboardPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [progress, setProgress] = useState<Progress | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/login')
  }, [status, router])

  useEffect(() => {
    if (status !== 'authenticated') return
    fetch('/api/progress').then(r => r.json()).then(d => { setProgress(d); setLoading(false) })
  }, [status])

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen bg-paper flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-8 h-8 border-[1.5px] border-forest border-t-transparent rounded-full animate-spin" />
          <p className="mono-label">Carregando boletim…</p>
        </div>
      </div>
    )
  }

  const userName = session?.user?.name?.split(' ')[0] ?? 'estudante'
  const totalRespondidas = progress?.totalRespondidas ?? 0
  const percentualGeral = progress?.percentualGeral ?? 0
  const porDisc = progress?.porDisciplina ?? []
  const ultimas30 = progress?.ultimas30 ?? []

  const radarData = ['lingua_portuguesa', 'matematica', 'quimica', 'fisica', 'conhecimentos_especificos'].map(d => {
    const found = porDisc.find(x => x.disciplina === d)
    return { subject: DISC_ABBR[d] ?? d, pct: found?.percentualAcerto ?? 0, fullMark: 100 }
  })

  const barData = porDisc.map(d => ({
    name: DISC_ABBR[d.disciplina] ?? d.disciplina,
    acerto: d.percentualAcerto,
    fill: DISC_COLORS[d.disciplina] ?? '#1E3A2E',
  }))

  const fraquezas = porDisc.filter(d => d.percentualAcerto < 50).sort((a, b) => a.percentualAcerto - b.percentualAcerto)
  const forcas = porDisc.filter(d => d.percentualAcerto >= 70).sort((a, b) => b.percentualAcerto - a.percentualAcerto)
  const grade = gradeLabel(percentualGeral)

  const hoje = new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' })

  return (
    <div className="min-h-screen bg-paper">
      <Navbar />

      <main className="max-w-[1200px] mx-auto px-5 sm:px-8 pt-32 pb-20">

        {/* ═════ Cabeçalho de boletim ═════ */}
        <header className="border-b border-ink pb-6 mb-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="mono-label">Gabinete pessoal · Boletim parcial</span>
              <h1 className="display text-display-lg mt-3">
                Bom dia,<br />
                <span className="italic text-gilt-dark font-light">{userName}.</span>
              </h1>
              <p className="text-[15px] text-ink-soft mt-3 max-w-lg">
                {totalRespondidas === 0
                  ? 'Seu boletim ainda está em branco. Comece pela primeira questão e ele se preenche sozinho.'
                  : `Você já respondeu ${totalRespondidas} questões. Este é o seu resumo atual.`}
              </p>
            </div>
            <div className="flex items-center gap-6">
              <div className="text-right">
                <span className="mono-label block">Referência</span>
                <span className="font-mono text-[13px] text-ink mt-1 block">{hoje}</span>
              </div>
              <Link href="/treinar" className="btn btn-primary">
                Estudar agora
              </Link>
            </div>
          </div>
        </header>

        {/* ═════ Síntese editorial — 4 números em colunas ═════ */}
        <section className="grid grid-cols-2 lg:grid-cols-4 border-t border-b border-paper-edge mb-12">
          <Kpi label="Questões respondidas" valor={totalRespondidas.toString()} />
          <Kpi label="Taxa de acerto" valor={`${percentualGeral}%`} destaque />
          <Kpi label="Conceito atual" valor={grade.label} serif />
          <Kpi label="Sessões de estudo" valor={(progress?.sessoesEstudo ?? 0).toString()} />
        </section>

        {totalRespondidas === 0 ? (
          <section className="border border-paper-edge p-16 text-center">
            <span className="mono-label">Sem registros · Boletim vazio</span>
            <h2 className="display text-display-md mt-4 mb-4">
              Seu boletim <span className="italic text-gilt-dark font-light">aguarda.</span>
            </h2>
            <p className="text-ink-soft max-w-md mx-auto mb-8 text-[15px]">
              Abra o estudo, escolha uma disciplina e responda. O gráfico do seu
              desempenho aparece aqui assim que a primeira questão for enviada.
            </p>
            <Link href="/treinar" className="btn btn-primary">
              Começar pela primeira questão
            </Link>
          </section>
        ) : (
          <div className="space-y-10">
            {/* ═════ Gráficos — 2 colunas principais ═════ */}
            <section className="grid lg:grid-cols-3 gap-6">
              {/* Radar */}
              <article className="sheet p-6 lg:col-span-1">
                <div className="flex items-baseline justify-between mb-1">
                  <h3 className="font-display text-xl text-ink">Panorama</h3>
                  <span className="mono-label">Fig. 01</span>
                </div>
                <p className="text-[12.5px] text-ink-muted mb-4">Acerto por área de conhecimento</p>
                <ResponsiveContainer width="100%" height={260}>
                  <RadarChart data={radarData}>
                    <PolarGrid stroke="#D9CFB9" />
                    <PolarAngleAxis dataKey="subject" tick={{ fill: '#3D362E', fontSize: 11, fontFamily: 'var(--font-mono)' }} />
                    <Radar name="Acerto" dataKey="pct" stroke="#1E3A2E" fill="#1E3A2E" fillOpacity={0.12} strokeWidth={1.5} />
                  </RadarChart>
                </ResponsiveContainer>
              </article>

              {/* Bar chart */}
              <article className="sheet p-6 lg:col-span-2">
                <div className="flex items-baseline justify-between mb-1">
                  <h3 className="font-display text-xl text-ink">Boletim por disciplina</h3>
                  <span className="mono-label">Fig. 02</span>
                </div>
                <p className="text-[12.5px] text-ink-muted mb-4">Percentual de respostas corretas</p>
                <ResponsiveContainer width="100%" height={260}>
                  <BarChart data={barData} barSize={38}>
                    <CartesianGrid strokeDasharray="0" stroke="#E0D7C2" vertical={false} />
                    <XAxis
                      dataKey="name"
                      tick={{ fill: '#3D362E', fontSize: 10, fontFamily: 'var(--font-mono)', letterSpacing: 1 }}
                      axisLine={{ stroke: '#1A1714' }}
                      tickLine={false}
                    />
                    <YAxis
                      domain={[0, 100]}
                      tick={{ fill: '#6B6358', fontSize: 10, fontFamily: 'var(--font-mono)' }}
                      axisLine={false}
                      tickLine={false}
                      tickFormatter={v => `${v}`}
                    />
                    <Tooltip content={<EditorialTooltip />} cursor={{ fill: 'rgba(30,58,46,0.04)' }} />
                    <Bar dataKey="acerto">
                      {barData.map((entry, i) => <rect key={i} fill={entry.fill} />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </article>

              {/* Evolução linha */}
              {ultimas30.length > 0 && (
                <article className="sheet p-6 lg:col-span-2">
                  <div className="flex items-baseline justify-between mb-1">
                    <h3 className="font-display text-xl text-ink">Evolução recente</h3>
                    <span className="mono-label">Fig. 03</span>
                  </div>
                  <p className="text-[12.5px] text-ink-muted mb-4">
                    Últimas {ultimas30.length} respostas — 1 indica acerto, 0 erro
                  </p>
                  <ResponsiveContainer width="100%" height={180}>
                    <LineChart data={ultimas30}>
                      <CartesianGrid strokeDasharray="0" stroke="#E0D7C2" />
                      <XAxis
                        dataKey="index"
                        tick={{ fill: '#6B6358', fontSize: 10, fontFamily: 'var(--font-mono)' }}
                        axisLine={{ stroke: '#1A1714' }}
                        tickLine={false}
                      />
                      <YAxis
                        domain={[0, 1]}
                        ticks={[0, 1]}
                        tick={{ fill: '#6B6358', fontSize: 10, fontFamily: 'var(--font-mono)' }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip content={<EditorialTooltip />} />
                      <Line
                        type="monotone"
                        dataKey="correta"
                        stroke="#B08D3C"
                        strokeWidth={1.75}
                        dot={{ fill: '#1E3A2E', r: 2.5 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </article>
              )}

              {/* Diagnóstico */}
              <article className="sheet p-6">
                <div className="flex items-baseline justify-between mb-1">
                  <h3 className="font-display text-xl text-ink">Diagnóstico</h3>
                  <span className="mono-label">Parecer</span>
                </div>
                <p className="text-[12.5px] text-ink-muted mb-5">Onde seu esforço rende mais</p>

                {fraquezas.length > 0 && (
                  <div className="mb-6">
                    <p className="mono-label mb-3" style={{ color: 'var(--burgundy)' }}>
                      Atenção requerida
                    </p>
                    <div className="space-y-2.5">
                      {fraquezas.slice(0, 3).map((d, i) => (
                        <DiagnosticoLinha key={i} d={d} tone="burgundy" />
                      ))}
                    </div>
                  </div>
                )}

                {forcas.length > 0 && (
                  <div>
                    <p className="mono-label mb-3" style={{ color: 'var(--forest)' }}>
                      Já dominado
                    </p>
                    <div className="space-y-2.5">
                      {forcas.slice(0, 3).map((d, i) => (
                        <DiagnosticoLinha key={i} d={d} tone="forest" />
                      ))}
                    </div>
                  </div>
                )}

                {fraquezas.length === 0 && forcas.length === 0 && (
                  <p className="text-[13px] text-ink-muted italic font-display">
                    Ainda não há dados suficientes para um parecer.
                  </p>
                )}

                <Link href="/treinar" className="btn-text text-ink mt-6 text-[13px]">
                  Revisar pontos fracos →
                </Link>
              </article>
            </section>

            {/* ═════ Rodapé editorial ═════ */}
            <footer className="hairline pt-5 flex items-center justify-between">
              <span className="mono-label">Fim do boletim parcial</span>
              <span className="folio">atualizado em tempo real</span>
            </footer>
          </div>
        )}
      </main>
    </div>
  )
}

function Kpi({ label, valor, destaque = false, serif = false }: {
  label: string; valor: string; destaque?: boolean; serif?: boolean
}) {
  return (
    <div className="px-4 sm:px-6 py-8 border-r border-paper-edge last:border-r-0 [&:nth-child(3)]:border-r-0 lg:[&:nth-child(3)]:border-r">
      <p className="mono-label mb-4">{label}</p>
      <p className={`${
        serif
          ? 'font-display text-[clamp(1.5rem,3vw,2.25rem)] italic font-light'
          : 'font-display text-[clamp(2.5rem,5vw,4rem)] font-light'
        } leading-none ${destaque ? 'text-forest' : 'text-ink'}`}
      >
        {valor}
      </p>
    </div>
  )
}

function DiagnosticoLinha({ d, tone }: {
  d: { disciplina: string; percentualAcerto: number };
  tone: 'burgundy' | 'forest'
}) {
  const cor = tone === 'burgundy' ? 'var(--burgundy)' : 'var(--forest)'
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-[12.5px] text-ink-soft truncate flex-1">
        {DISC_LABELS[d.disciplina]}
      </span>
      <div className="flex items-center gap-2 shrink-0">
        <div className="w-20 h-[3px] bg-paper-deep overflow-hidden">
          <div className="h-full" style={{ width: `${d.percentualAcerto}%`, background: cor }} />
        </div>
        <span className="font-mono text-[11.5px] w-9 text-right" style={{ color: cor }}>
          {d.percentualAcerto}%
        </span>
      </div>
    </div>
  )
}
