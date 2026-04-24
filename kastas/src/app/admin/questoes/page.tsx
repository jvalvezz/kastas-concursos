'use client'
import { useSession } from 'next-auth/react'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Navbar from '@/components/Navbar'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'
import { DISC_LABELS, DISC_ABBR } from '@/lib/utils'
import { Edit2, Trash2, ChevronLeft, Save, X, Search, Check } from 'lucide-react'

interface Questao {
  id: string; provaId?: string; numero: number; disciplina: string
  enunciado: string; alternativas: Record<string, string>
  respostaCorreta?: string | null; fonte?: string; ano?: number; cargo?: string; ativa: boolean
}

const DISC_LIST = ['lingua_portuguesa', 'matematica', 'quimica', 'fisica', 'conhecimentos_especificos', 'informatica', 'atualidades']
const ALTS = ['A', 'B', 'C', 'D', 'E']

const emptyForm = (): Partial<Questao> => ({
  numero: 1, disciplina: 'quimica', enunciado: '',
  alternativas: { A: '', B: '', C: '', D: '', E: '' },
  respostaCorreta: null, fonte: '', ano: new Date().getFullYear(), cargo: '',
})

export default function AdminQuestoesPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [questoes, setQuestoes] = useState<Questao[]>([])
  const [total, setTotal] = useState(0)
  const [page] = useState(1)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState<string | null>(null)
  const [form, setForm] = useState<Partial<Questao>>(emptyForm())
  const [search, setSearch] = useState('')
  const [discFilter, setDiscFilter] = useState('')

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/login')
    if (status === 'authenticated' && (session?.user as any)?.role !== 'master') router.push('/dashboard')
  }, [status, session, router])

  const fetchQuestoes = async () => {
    setLoading(true)
    const params = new URLSearchParams({ page: String(page), limit: '20' })
    if (discFilter) params.set('disciplina', discFilter)
    await fetch(`/api/questoes?${params}`)
    const all = await fetch(`/api/questoes?limit=999`).then(r => r.json())
    setQuestoes(all.data ?? [])
    setTotal(all.total ?? 0)
    setLoading(false)
  }

  useEffect(() => { if (status === 'authenticated') fetchQuestoes() }, [status, page, discFilter])

  const setAlt = (alt: string, val: string) =>
    setForm(f => ({ ...f, alternativas: { ...f.alternativas, [alt]: val } }))

  async function handleSave() {
    setSaving(true)
    const res = await fetch('/api/questoes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })
    setSaving(false)
    if (res.ok) { setForm(emptyForm()); fetchQuestoes() }
    else alert('Erro ao salvar questão.')
  }

  async function handleDelete(id: string) {
    if (!confirm('Retirar esta questão do acervo?')) return
    setDeleting(id)
    await fetch(`/api/questoes?id=${id}`, { method: 'DELETE' })
    setDeleting(null); fetchQuestoes()
  }

  function startEdit(q: Questao) {
    setForm(q)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const filtered = questoes.filter(q => {
    if (discFilter && q.disciplina !== discFilter) return false
    if (search) return q.enunciado.toLowerCase().includes(search.toLowerCase())
    return true
  })

  return (
    <div className="min-h-screen bg-paper">
      <Navbar />
      <main className="max-w-[1200px] mx-auto px-5 sm:px-8 pt-32 pb-20">

        {/* Cabeçalho */}
        <header className="border-b border-ink pb-6 mb-10 flex items-end justify-between gap-6">
          <div>
            <button
              onClick={() => router.push('/admin')}
              className="btn-text text-ink text-[12px] mb-2 inline-flex items-center gap-1"
            >
              <ChevronLeft size={13} /> Voltar à redação
            </button>
            <span className="mono-label block">Banco de questões · Composição</span>
            <h1 className="display text-display-md mt-2">
              Acervo <span className="italic text-gilt-dark font-light">editorial</span>
            </h1>
          </div>
          <div className="text-right">
            <span className="mono-label block">Total no acervo</span>
            <span className="font-display text-3xl text-ink mt-1 block">{total}</span>
          </div>
        </header>

        {/* Composição / Formulário */}
        <section className="sheet p-7 mb-10">
          <div className="flex items-baseline justify-between mb-6">
            <div>
              <span className="mono-label">
                {form.id ? 'Seção I · Revisão' : 'Seção I · Composição'}
              </span>
              <h2 className="font-display text-2xl text-ink mt-1 italic font-light">
                {form.id ? 'Editando questão existente' : 'Nova composição'}
              </h2>
            </div>
            {form.id && (
              <button
                onClick={() => setForm(emptyForm())}
                className="p-2 text-ink-muted hover:text-burgundy transition-colors"
                aria-label="Cancelar edição"
              >
                <X size={18} />
              </button>
            )}
          </div>

          <div className="grid md:grid-cols-3 gap-5 mb-6">
            <div>
              <label className="mono-label">Disciplina</label>
              <select
                value={form.disciplina}
                onChange={e => setForm(f => ({ ...f, disciplina: e.target.value }))}
                className="w-full mt-1.5 bg-transparent border-0 border-b border-paper-edge text-ink py-2.5 text-[14px] focus:outline-none focus:border-forest font-sans"
              >
                {DISC_LIST.map(d => <option key={d} value={d}>{DISC_LABELS[d]}</option>)}
              </select>
            </div>
            <Input
              label="Número"
              type="number"
              value={form.numero ?? ''}
              onChange={e => setForm(f => ({ ...f, numero: +e.target.value }))}
            />
            <div>
              <label className="mono-label">Gabarito</label>
              <div className="flex gap-2 mt-2">
                {ALTS.map(a => (
                  <button
                    key={a}
                    type="button"
                    onClick={() => setForm(f => ({ ...f, respostaCorreta: f.respostaCorreta === a ? null : a }))}
                    className={`w-9 h-9 font-display text-lg border transition-colors rounded-[2px] ${
                      form.respostaCorreta === a
                        ? 'bg-forest text-paper border-forest'
                        : 'border-paper-edge text-ink hover:border-ink'
                    }`}
                  >
                    {a}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="mb-6">
            <label className="mono-label">Enunciado</label>
            <textarea
              value={form.enunciado}
              onChange={e => setForm(f => ({ ...f, enunciado: e.target.value }))}
              rows={4}
              className="w-full mt-1.5 bg-paper-warm border border-paper-edge text-ink rounded-[2px] px-4 py-3 text-[14px] focus:outline-none focus:border-forest focus:ring-0 resize-none font-sans leading-relaxed"
              placeholder="Redija o enunciado da questão…"
            />
          </div>

          <div className="grid md:grid-cols-2 gap-4 mb-6">
            {ALTS.map(alt => (
              <div key={alt} className="flex gap-3 items-start">
                <span className={`font-display text-xl w-10 h-10 flex items-center justify-center border shrink-0 mt-1 rounded-[2px] ${
                  form.respostaCorreta === alt
                    ? 'bg-forest text-paper border-forest'
                    : 'border-paper-edge text-ink'
                }`}>
                  {alt}
                </span>
                <textarea
                  value={form.alternativas?.[alt] ?? ''}
                  onChange={e => setAlt(alt, e.target.value)}
                  rows={2}
                  className="flex-1 bg-paper-warm border border-paper-edge text-ink rounded-[2px] px-3 py-2 text-[13px] focus:outline-none focus:border-forest resize-none font-sans"
                  placeholder={`Alternativa ${alt}`}
                />
              </div>
            ))}
          </div>

          <div className="grid md:grid-cols-3 gap-5 mb-7">
            <Input
              label="Fonte / Prova"
              type="text"
              value={form.fonte ?? ''}
              onChange={e => setForm(f => ({ ...f, fonte: e.target.value }))}
              placeholder="Ex: Prova 41"
            />
            <Input
              label="Ano"
              type="number"
              value={form.ano ?? ''}
              onChange={e => setForm(f => ({ ...f, ano: +e.target.value }))}
            />
            <Input
              label="Cargo"
              type="text"
              value={form.cargo ?? ''}
              onChange={e => setForm(f => ({ ...f, cargo: e.target.value }))}
              placeholder="Ex: Técnico de Operação"
            />
          </div>

          <Button onClick={handleSave} loading={saving} variant="primary" size="lg">
            <Save size={15} />
            {form.id ? 'Atualizar questão' : 'Compor no acervo'}
          </Button>
        </section>

        {/* Filtros */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Buscar no enunciado…"
              className="w-full bg-transparent border border-paper-edge text-ink rounded-[2px] pl-9 pr-4 py-2.5 text-[13.5px] focus:outline-none focus:border-forest font-sans placeholder:italic placeholder:font-display placeholder:text-[14px]"
            />
          </div>
          <select
            value={discFilter}
            onChange={e => setDiscFilter(e.target.value)}
            className="bg-transparent border border-paper-edge text-ink rounded-[2px] px-3 py-2.5 text-[13.5px] focus:outline-none focus:border-forest font-sans"
          >
            <option value="">Todas as disciplinas</option>
            {DISC_LIST.map(d => <option key={d} value={d}>{DISC_LABELS[d]}</option>)}
          </select>
        </div>

        {/* Tabela / Catálogo */}
        <section className="sheet overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-[13px]">
              <thead>
                <tr className="border-b border-ink">
                  <th className="text-left px-4 py-3 mono-label">#</th>
                  <th className="text-left px-4 py-3 mono-label">Cód.</th>
                  <th className="text-left px-4 py-3 mono-label">Enunciado</th>
                  <th className="text-left px-4 py-3 mono-label">Gab.</th>
                  <th className="text-left px-4 py-3 mono-label">Ano</th>
                  <th className="text-right px-4 py-3 mono-label">Ações</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={6} className="text-center py-12 italic font-display text-ink-muted">Carregando acervo…</td></tr>
                ) : filtered.length === 0 ? (
                  <tr><td colSpan={6} className="text-center py-12 italic font-display text-ink-muted">Nenhum registro encontrado.</td></tr>
                ) : filtered.slice(0, 50).map(q => (
                  <tr
                    key={q.id}
                    className={`border-b border-paper-edge hover:bg-paper-warm transition-colors ${!q.ativa ? 'opacity-40' : ''}`}
                  >
                    <td className="px-4 py-3 font-mono text-ink-muted">{String(q.numero).padStart(3, '0')}</td>
                    <td className="px-4 py-3">
                      <span className="tag">{DISC_ABBR[q.disciplina]}</span>
                    </td>
                    <td className="px-4 py-3 max-w-md">
                      <p className="text-ink truncate">{q.enunciado}</p>
                    </td>
                    <td className="px-4 py-3">
                      {q.respostaCorreta ? (
                        <span className="inline-flex items-center gap-1 font-display text-lg text-forest">
                          <Check size={12} /> {q.respostaCorreta}
                        </span>
                      ) : (
                        <span className="text-ink-faint">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3 font-mono text-ink-muted">{q.ano ?? '—'}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-3">
                        <button
                          onClick={() => startEdit(q)}
                          className="text-ink-muted hover:text-forest transition-colors"
                          aria-label="Editar"
                        >
                          <Edit2 size={14} />
                        </button>
                        <button
                          onClick={() => handleDelete(q.id)}
                          disabled={deleting === q.id}
                          className="text-ink-muted hover:text-burgundy transition-colors"
                          aria-label="Remover"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <footer className="hairline mt-10 pt-5 flex items-center justify-between">
          <span className="mono-label">Exibindo até 50 registros</span>
          <span className="folio">Kastas · Acervo editorial</span>
        </footer>
      </main>
    </div>
  )
}
