'use client'
import { useSession } from 'next-auth/react'
import { useEffect, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import Navbar from '@/components/Navbar'
import { DISC_LABELS, DISC_ABBR, DISC_CODES } from '@/lib/utils'

interface Questao {
  id: string; numero: number; disciplina: string; enunciado: string
  alternativas: Record<string, string>; fonte?: string; ano?: number
}

const DISCIPLINES = ['', 'lingua_portuguesa', 'matematica', 'quimica', 'fisica', 'conhecimentos_especificos', 'informatica', 'atualidades']

export default function TreinarPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [questoes, setQuestoes] = useState<Questao[]>([])
  const [current, setCurrent] = useState(0)
  const [selected, setSelected] = useState<string | null>(null)
  const [resultado, setResultado] = useState<{ correta: boolean; respostaCorreta: string } | null>(null)
  const [disciplina, setDisciplina] = useState('')
  const [score, setScore] = useState({ acertos: 0, total: 0 })
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [startTime, setStartTime] = useState<number>(Date.now())

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/login')
  }, [status, router])

  const fetchQuestoes = useCallback(async () => {
    setLoading(true)
    const params = new URLSearchParams({ limit: '30' })
    if (disciplina) params.set('disciplina', disciplina)
    const res = await fetch(`/api/questoes?${params}`)
    const data = await res.json()
    const shuffled = [...(data.data ?? [])].sort(() => Math.random() - 0.5)
    setQuestoes(shuffled)
    setCurrent(0); setSelected(null); setResultado(null)
    setScore({ acertos: 0, total: 0 }); setLoading(false); setStartTime(Date.now())
  }, [disciplina])

  useEffect(() => { if (status === 'authenticated') fetchQuestoes() }, [fetchQuestoes, status])

  async function handleAnswer(alt: string) {
    if (selected || sending) return
    setSelected(alt)
    setSending(true)
    const tempoMs = Date.now() - startTime

    const res = await fetch('/api/progress', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ questaoId: questoes[current].id, resposta: alt, tempoMs }),
    })
    const data = await res.json()
    setSending(false)
    setResultado(data)
    setScore(s => ({ total: s.total + 1, acertos: s.acertos + (data.correta ? 1 : 0) }))
    setStartTime(Date.now())
  }

  function nextQuestion() {
    if (current + 1 >= questoes.length) { fetchQuestoes(); return }
    setCurrent(c => c + 1); setSelected(null); setResultado(null)
  }

  const q = questoes[current]

  function altClass(alt: string) {
    const base = 'group w-full text-left px-5 py-4 border transition-all duration-200 flex items-start gap-4 rounded-[2px]'
    if (!resultado) {
      return `${base} ${selected === alt
        ? 'border-forest bg-forest-tint'
        : 'border-paper-edge hover:border-ink hover:bg-paper-warm cursor-pointer'}`
    }
    if (alt === resultado.respostaCorreta) return `${base} border-forest bg-forest text-paper`
    if (alt === selected && !resultado.correta) return `${base} border-burgundy bg-burgundy/10 text-burgundy`
    return `${base} border-paper-edge opacity-40`
  }

  function altLetterClass(alt: string) {
    const base = 'font-display text-2xl w-10 h-10 flex items-center justify-center shrink-0 border transition-colors'
    if (!resultado) {
      return `${base} ${selected === alt
        ? 'bg-forest text-paper border-forest'
        : 'border-paper-edge text-ink group-hover:border-ink'}`
    }
    if (alt === resultado.respostaCorreta) return `${base} bg-paper text-forest border-paper`
    if (alt === selected && !resultado.correta) return `${base} bg-burgundy text-paper border-burgundy`
    return `${base} border-paper-edge text-ink-faint`
  }

  return (
    <div className="min-h-screen bg-paper">
      <Navbar />
      <main className="max-w-[860px] mx-auto px-5 sm:px-8 pt-32 pb-20">

        {/* ═════ Cabeçalho de sessão ═════ */}
        <header className="border-b border-ink pb-5 mb-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="mono-label">Sessão de estudo · Caderno de exercícios</span>
              <h1 className="display text-display-md mt-2">
                {disciplina
                  ? <>Estudando <span className="italic text-gilt-dark font-light">{DISC_LABELS[disciplina]}</span></>
                  : <>Estudo <span className="italic text-gilt-dark font-light">livre</span></>
                }
              </h1>
            </div>

            <div className="flex items-center gap-5">
              <div className="text-right hidden sm:block">
                <span className="mono-label block">Resultado parcial</span>
                <span className="font-display text-2xl text-ink mt-1 block">
                  {score.total > 0 ? `${score.acertos}/${score.total}` : '—'}
                </span>
              </div>
              <div className="relative">
                <span className="mono-label block mb-1.5">Disciplina</span>
                <select
                  value={disciplina}
                  onChange={e => setDisciplina(e.target.value)}
                  className="bg-transparent border border-paper-edge text-ink rounded-[2px] px-3 py-2 text-[13px] focus:outline-none focus:border-forest font-sans"
                >
                  {DISCIPLINES.map(d => (
                    <option key={d} value={d}>{d ? DISC_LABELS[d] : 'Todas'}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </header>

        {/* ═════ Barra de progresso da sessão ═════ */}
        {score.total > 0 && (
          <div className="mb-8">
            <div className="flex justify-between items-baseline mb-2">
              <span className="mono-label">Taxa atual de acerto</span>
              <span className="font-mono text-[13px] text-ink">
                {Math.round((score.acertos / score.total) * 100)}%
              </span>
            </div>
            <div className="h-[3px] bg-paper-deep overflow-hidden">
              <div
                className="h-full bg-forest transition-all duration-500"
                style={{ width: `${Math.round((score.acertos / score.total) * 100)}%` }}
              />
            </div>
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center py-32">
            <div className="w-8 h-8 border-[1.5px] border-forest border-t-transparent rounded-full animate-spin" />
          </div>
        ) : questoes.length === 0 ? (
          <div className="border border-paper-edge py-24 px-6 text-center">
            <span className="mono-label">Acervo vazio para este filtro</span>
            <p className="font-display text-2xl text-ink mt-4 italic">
              Não há questões cadastradas nesta disciplina.
            </p>
          </div>
        ) : (
          <article className="sheet relative">
            {/* Cabeçalho da questão — estilo ficha de prova */}
            <div className="px-7 py-5 border-b border-paper-edge flex items-center justify-between">
              <div className="flex items-center gap-4">
                <span className="capitular text-xl">
                  {DISC_CODES[q.disciplina]}
                </span>
                <div>
                  <span className="mono-label block leading-tight">
                    {DISC_ABBR[q.disciplina]} · Q. {String(q.numero).padStart(3, '0')}
                  </span>
                  <span className="text-[12.5px] text-ink-muted">
                    {DISC_LABELS[q.disciplina]}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-4 text-right">
                {q.fonte && (
                  <span className="text-[11px] text-ink-faint hidden sm:block max-w-[180px] truncate">
                    {q.fonte}{q.ano ? ` · ${q.ano}` : ''}
                  </span>
                )}
                <div>
                  <span className="mono-label block leading-tight">posição</span>
                  <span className="font-mono text-[13px] text-ink">
                    {String(current + 1).padStart(2, '0')} / {String(questoes.length).padStart(2, '0')}
                  </span>
                </div>
              </div>
            </div>

            {/* Progresso linear interno */}
            <div className="h-[2px] bg-paper-deep">
              <div
                className="h-full bg-gilt transition-all duration-300"
                style={{ width: `${((current + 1) / questoes.length) * 100}%` }}
              />
            </div>

            {/* Enunciado */}
            <div className="px-7 py-8 border-b border-paper-edge">
              <div className="mono-label mb-3">Enunciado</div>
              <p className="font-display text-[clamp(1.1rem,2vw,1.375rem)] leading-[1.55] text-ink">
                {q.enunciado}
              </p>
            </div>

            {/* Alternativas */}
            <div className="px-7 py-6">
              <div className="mono-label mb-4">Alternativas</div>
              <div className="space-y-3">
                {Object.entries(q.alternativas).map(([alt, texto]) => (
                  <button
                    key={alt}
                    onClick={() => handleAnswer(alt)}
                    disabled={!!selected}
                    className={altClass(alt)}
                  >
                    <span className={altLetterClass(alt)}>{alt}</span>
                    <span className="flex-1 text-[14.5px] leading-relaxed pt-2">
                      {texto}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Feedback / gabarito */}
            {resultado && (
              <div className={`mx-7 mb-7 border px-5 py-4 flex items-center justify-between gap-4 ${
                resultado.correta
                  ? 'border-forest bg-forest-tint'
                  : 'border-burgundy bg-burgundy/5'
              }`}>
                <div>
                  <span className={`mono-label block mb-1 ${resultado.correta ? '' : ''}`}
                    style={{ color: resultado.correta ? 'var(--forest)' : 'var(--burgundy)' }}>
                    {resultado.correta ? 'Resposta correta' : 'Resposta incorreta'}
                  </span>
                  {!resultado.correta && (
                    <p className="text-[13.5px] text-ink">
                      Gabarito oficial:{' '}
                      <span className="font-display text-xl italic text-forest ml-1">
                        {resultado.respostaCorreta}
                      </span>
                    </p>
                  )}
                  {resultado.correta && (
                    <p className="text-[13px] text-ink-soft italic font-display">
                      Prossiga.
                    </p>
                  )}
                </div>
                <button onClick={nextQuestion} className="btn btn-primary shrink-0">
                  {current + 1 >= questoes.length ? 'Novo pacote' : 'Próxima questão'}
                </button>
              </div>
            )}

            {/* Rodapé da ficha */}
            <div className="px-7 py-3 border-t border-paper-edge flex items-center justify-between">
              <span className="folio">Kastas · Caderno</span>
              <span className="folio">Pg. {String(current + 1).padStart(2, '0')}</span>
            </div>
          </article>
        )}
      </main>
    </div>
  )
}
