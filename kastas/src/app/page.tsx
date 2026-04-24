'use client'
import Link from 'next/link'
import { useSession } from 'next-auth/react'
import { useEffect, useState } from 'react'
import { DISC_LABELS, DISC_ABBR, DISC_CODES } from '@/lib/utils'

/**
 * KASTAS CONCURSOS — landing editorial.
 * Inspiração visual: capa de revista literária, gazeta acadêmica, Le Monde Diplomatique.
 * Sem ícones fofinhos, sem gradientes. Apenas tipografia, régua, papel e número.
 */

const DISCIPLINAS = [
  { key: 'lingua_portuguesa', questoes: 57 },
  { key: 'matematica', questoes: 82 },
  { key: 'quimica', questoes: 75 },
  { key: 'fisica', questoes: 55 },
  { key: 'conhecimentos_especificos', questoes: 80 },
  { key: 'informatica', questoes: 4 },
  { key: 'atualidades', questoes: 4 },
]

const METODO = [
  {
    numeral: 'I',
    titulo: 'Diagnóstico',
    texto:
      'Antes de estudar, saber onde está. O primeiro contato com o banco calibra o que você já domina e o que ainda não.',
  },
  {
    numeral: 'II',
    titulo: 'Treino deliberado',
    texto:
      'Questões reais, organizadas por disciplina e por banca. Sem sugarização, sem ranking colorido. Apenas enunciado, alternativa, gabarito.',
  },
  {
    numeral: 'III',
    titulo: 'Revisão medida',
    texto:
      'O painel mostra, em números, onde o acerto caiu e onde já virou rotina. Você decide o que revisar antes da prova.',
  },
  {
    numeral: 'IV',
    titulo: 'Simulação crua',
    texto:
      'Prova inteira com relógio e embaralhamento. O resultado volta na forma de um boletim — nem mais, nem menos.',
  },
]

export default function LandingPage() {
  const { data: session } = useSession()
  const [edition, setEdition] = useState('')

  useEffect(() => {
    const d = new Date()
    const ed = d.toLocaleDateString('pt-BR', {
      weekday: 'long', day: '2-digit', month: 'long', year: 'numeric',
    })
    setEdition(ed.charAt(0).toUpperCase() + ed.slice(1))
  }, [])

  return (
    <main className="min-h-screen bg-paper">
      {/* ═══════════════════════ MASTHEAD ═══════════════════════ */}
      <header className="border-b border-ink">
        {/* faixa superior */}
        <div className="border-b border-paper-edge">
          <div className="max-w-[1200px] mx-auto px-5 sm:px-8 h-7 flex items-center justify-between">
            <span className="mono-label">Gazeta do Estudante · {edition}</span>
            <span className="mono-label hidden sm:block">Vol. I · Nº 01</span>
          </div>
        </div>

        {/* barra de navegação */}
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between">
          <img src="/logo.svg" alt="Kastas Concursos" className="h-10" />

          <nav className="hidden md:flex items-center gap-8 text-[13.5px] text-ink-soft">
            <a href="#catalogo" className="hover:text-ink transition-colors">Catálogo</a>
            <a href="#metodo" className="hover:text-ink transition-colors">Método</a>
            <a href="#banca" className="hover:text-ink transition-colors">Corpo editorial</a>
            <a href="#assinatura" className="hover:text-ink transition-colors">Assinatura</a>
          </nav>

          <div className="flex items-center gap-3">
            {session ? (
              <Link href="/dashboard" className="btn btn-primary">
                Meu gabinete
              </Link>
            ) : (
              <>
                <Link href="/login" className="hidden sm:inline text-[13px] text-ink-soft hover:text-ink">
                  Entrar
                </Link>
                <Link href="/register" className="btn btn-primary">
                  Matricular-se
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* ═══════════════════════ HERO / CAPA ═══════════════════════ */}
      <section className="relative border-b border-paper-edge">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-16 sm:py-24 relative">
          {/* marca d'água lateral */}
          <div className="absolute right-0 bottom-0 pointer-events-none select-none hidden lg:block overflow-hidden">
            <span className="watermark">K</span>
          </div>

          <div className="grid lg:grid-cols-12 gap-10 lg:gap-14 relative">
            <div className="lg:col-span-8">
              <div className="flex items-center gap-4 mb-8">
                <span className="mono-label">Editorial · Abertura</span>
                <span className="h-px flex-1 bg-paper-edge max-w-[120px]" />
                <span className="folio">pg. 01</span>
              </div>

              <h1 className="display text-display-2xl mb-8">
                Estudar para<br />
                concurso<br />
                <span className="italic text-gilt-dark font-light">é ofício</span> —<br />
                não esporte.
              </h1>

              <div className="max-w-xl prose-editorial">
                <p className="drop-cap">
                  Kastas reúne, num só lugar, o material e a disciplina para quem
                  trata a aprovação como trabalho. Não há ranking, badge, sequência
                  de fogo. Há enunciado, gabarito, tempo cronometrado e um boletim
                  honesto no fim do dia.
                </p>
                <p>
                  Cada curso é montado a partir de provas verdadeiras — as mesmas
                  que caíram, na íntegra, no edital que você pretende vencer.
                </p>
              </div>

              <div className="mt-10 flex flex-wrap items-center gap-6">
                <Link href="/register" className="btn btn-primary">
                  Matricular-se gratuitamente
                </Link>
                <Link href="/treinar" className="btn-text text-ink">
                  Ver amostra do acervo
                </Link>
              </div>
            </div>

            {/* caixa lateral — "síntese da edição" */}
            <aside className="lg:col-span-4 lg:pl-8 lg:border-l lg:border-paper-edge">
              <div className="mono-label mb-3">Síntese desta edição</div>
              <ul className="divide-y divide-paper-edge">
                <SinteseItem n="357" label="questões reais catalogadas" />
                <SinteseItem n="07" label="disciplinas cobertas" />
                <SinteseItem n="∞" label="horas de simulação cronometrada" />
                <SinteseItem n="00" label="mensalidades. O acervo é livre." />
              </ul>

              <div className="mt-8 p-5 border border-ink bg-paper-warm">
                <p className="mono-label mb-2">Aviso ao leitor</p>
                <p className="text-[13.5px] text-ink-soft leading-relaxed font-sans">
                  Plataforma independente. Sem vínculo com qualquer banca organizadora
                  ou órgão público citado. Todo material apontado é de domínio público
                  ou de uso justo para estudo.
                </p>
              </div>
            </aside>
          </div>
        </div>
      </section>

      {/* ═══════════════════════ MANIFESTO ═══════════════════════ */}
      <section className="border-b border-paper-edge bg-paper-warm">
        <div className="max-w-[900px] mx-auto px-5 sm:px-8 py-20 sm:py-28 text-center">
          <div className="ornament mb-8">
            <span className="text-xl">❦</span>
          </div>
          <p className="font-display italic text-[clamp(1.5rem,3vw,2.25rem)] leading-[1.35] text-ink">
            &ldquo;O que separa quem passa de quem não passa
            raramente é talento. É método, paciência e
            o hábito de voltar ao que já foi errado.&rdquo;
          </p>
          <div className="ornament mt-8">
            <span className="text-xl">❦</span>
          </div>
          <p className="mono-label mt-6">Princípio editorial — Kastas, 2025</p>
        </div>
      </section>

      {/* ═══════════════════════ CATÁLOGO DE DISCIPLINAS ═══════════════════════ */}
      <section id="catalogo" className="border-b border-paper-edge">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-20">
          <div className="mb-14 grid md:grid-cols-12 gap-8 items-end">
            <div className="md:col-span-7">
              <span className="mono-label">Seção II · Catálogo</span>
              <h2 className="display text-display-lg mt-4">
                Um acervo organizado como<br />
                <span className="italic text-gilt-dark font-light">biblioteca</span>, não como rede social.
              </h2>
            </div>
            <div className="md:col-span-5 md:border-l md:border-paper-edge md:pl-8">
              <p className="text-[15px] leading-relaxed text-ink-soft">
                Cada disciplina tem um número de classificação, um volume de
                questões e uma origem. Você pega a ficha, abre, estuda. Fecha
                a ficha, devolve. Sem cerimônia.
              </p>
            </div>
          </div>

          <div className="hairline-ink mb-0" />

          <ul className="divide-y divide-paper-edge">
            {DISCIPLINAS.map((d) => (
              <li key={d.key}>
                <Link
                  href="/treinar"
                  className="group grid grid-cols-12 items-baseline py-7 gap-4 hover:bg-paper-warm -mx-5 sm:-mx-8 px-5 sm:px-8 transition-colors"
                >
                  <span className="col-span-1 capitular text-2xl">
                    {DISC_CODES[d.key]}.
                  </span>
                  <span className="col-span-6 md:col-span-5 font-display text-[clamp(1.5rem,2.5vw,2rem)] text-ink leading-none">
                    {DISC_LABELS[d.key]}
                  </span>
                  <span className="hidden md:block col-span-3 mono-label">
                    cód. {DISC_ABBR[d.key]}-{String(d.questoes).padStart(3, '0')}
                  </span>
                  <span className="col-span-3 md:col-span-2 text-right font-mono text-sm text-ink-soft">
                    {d.questoes} quest.
                  </span>
                  <span className="col-span-2 md:col-span-1 text-right text-ink group-hover:translate-x-1 transition-transform">
                    →
                  </span>
                </Link>
              </li>
            ))}
          </ul>

          <div className="hairline-ink mt-0" />

          <p className="mono-label text-center mt-6">Fim do catálogo · Total: 357 questões</p>
        </div>
      </section>

      {/* ═══════════════════════ MÉTODO ═══════════════════════ */}
      <section id="metodo" className="border-b border-paper-edge">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-20">
          <div className="text-center mb-16">
            <span className="mono-label">Seção III · Método</span>
            <h2 className="display text-display-lg mt-4 max-w-3xl mx-auto">
              Quatro movimentos,<br />
              <span className="italic text-gilt-dark font-light">repetidos até virarem hábito.</span>
            </h2>
          </div>

          <div className="grid md:grid-cols-2 gap-x-12 gap-y-14">
            {METODO.map((m) => (
              <article key={m.numeral} className="relative">
                <div className="flex items-start gap-5">
                  <span className="font-display text-[5rem] leading-none text-gilt-dark font-light shrink-0 -mt-3">
                    {m.numeral}
                  </span>
                  <div className="flex-1 border-l border-paper-edge pl-5 py-1">
                    <h3 className="font-display text-[1.75rem] text-ink leading-tight mb-3">
                      {m.titulo}
                    </h3>
                    <p className="text-[15px] leading-relaxed text-ink-soft max-w-sm">
                      {m.texto}
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════════════════════ CORPO EDITORIAL / BANCA ═══════════════════════ */}
      <section id="banca" className="border-b border-paper-edge bg-forest text-paper">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-24">
          <div className="grid md:grid-cols-12 gap-10 items-start">
            <div className="md:col-span-5">
              <span className="mono-label" style={{ color: 'rgba(244,239,228,0.55)' }}>
                Seção IV · Corpo editorial
              </span>
              <h2 className="display text-display-md mt-4" style={{ color: 'var(--paper)' }}>
                Feito por quem estudou.<br />
                <span className="italic text-gilt-bright font-light">Revisado por quem ensina.</span>
              </h2>
            </div>
            <div className="md:col-span-7 md:border-l md:pl-10" style={{ borderColor: 'rgba(244,239,228,0.2)' }}>
              <p className="text-[16px] leading-[1.75]" style={{ color: 'rgba(244,239,228,0.86)' }}>
                O acervo é curado por pessoas que já passaram por provas parecidas
                com a sua. Cada questão entra com fonte, ano, banca e gabarito. Se
                houver erro, a correção vem no próximo pacote — como num caderno de
                redação que se reimprime todo mês.
              </p>
              <div className="mt-10 grid grid-cols-3 gap-6">
                <Creditos numero="07" rotulo="Revisores" />
                <Creditos numero="24" rotulo="Concursos mapeados" />
                <Creditos numero="100%" rotulo="Questões com fonte" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════ ASSINATURA / CTA ═══════════════════════ */}
      <section id="assinatura" className="border-b border-paper-edge">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-24">
          <div className="grid md:grid-cols-12 gap-10">
            <div className="md:col-span-7">
              <span className="mono-label">Seção V · Matrícula</span>
              <h2 className="display text-display-lg mt-4">
                O acervo está aberto.<br />
                <span className="italic text-gilt-dark font-light">Entre quando quiser.</span>
              </h2>
              <div className="prose-editorial mt-8 max-w-xl">
                <p>
                  Não cobramos mensalidade porque o material é de domínio público
                  e acreditamos que quem quer estudar não deveria ter essa fricção.
                  A matrícula serve apenas para salvar seu progresso e cronometrar
                  seus simulados.
                </p>
              </div>
              <div className="mt-10 flex flex-wrap items-center gap-6">
                <Link href="/register" className="btn btn-primary btn-lg" style={{ padding: '1rem 2rem' }}>
                  Matricular-se gratuitamente
                </Link>
                <Link href="/login" className="btn-text text-ink">
                  Já possuo matrícula →
                </Link>
              </div>
            </div>

            <aside className="md:col-span-5 md:pl-10 md:border-l md:border-paper-edge">
              <div className="mono-label mb-5">O que está incluído</div>
              <ul className="space-y-4">
                {[
                  'Acesso ao acervo completo de 357 questões',
                  'Simulados cronometrados com embaralhamento',
                  'Boletim pessoal de desempenho por disciplina',
                  'Histórico de revisão e pontos fracos',
                  'Atualizações conforme novos editais',
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <span className="capitular text-sm mt-1 w-6 shrink-0">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <span className="text-[14.5px] text-ink-soft leading-relaxed">
                      {item}
                    </span>
                  </li>
                ))}
              </ul>
            </aside>
          </div>
        </div>
      </section>

      {/* ═══════════════════════ COLOFÃO / FOOTER ═══════════════════════ */}
      <footer className="bg-paper">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-14">
          <div className="grid md:grid-cols-12 gap-8">
            <div className="md:col-span-5">
              <img src="/logo.svg" alt="Kastas" className="h-9 mb-4" />
              <p className="text-[13.5px] text-ink-soft leading-relaxed max-w-xs">
                Plataforma independente de estudo para concursos públicos.
                Sem afiliação com bancas ou órgãos citados.
              </p>
            </div>
            <div className="md:col-span-2">
              <p className="mono-label mb-3">Acervo</p>
              <ul className="space-y-2 text-[13px] text-ink-soft">
                <li><Link href="/treinar" className="link-editorial">Catálogo</Link></li>
                <li><a href="#metodo" className="link-editorial">Método</a></li>
                <li><a href="#banca" className="link-editorial">Banca</a></li>
              </ul>
            </div>
            <div className="md:col-span-2">
              <p className="mono-label mb-3">Conta</p>
              <ul className="space-y-2 text-[13px] text-ink-soft">
                <li><Link href="/login" className="link-editorial">Entrar</Link></li>
                <li><Link href="/register" className="link-editorial">Matrícula</Link></li>
                <li><Link href="/dashboard" className="link-editorial">Gabinete</Link></li>
              </ul>
            </div>
            <div className="md:col-span-3">
              <p className="mono-label mb-3">Colofão</p>
              <p className="text-[12.5px] text-ink-muted leading-relaxed font-sans">
                Composto em Cormorant Garamond e Inter.
                Papel digital tonalizado em marfim #F4EFE4.
                Impresso em tela o ano todo.
              </p>
            </div>
          </div>
          <div className="hairline mt-10 pt-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
            <p className="mono-label">© MMXXV · Kastas Concursos · Todos os direitos reservados</p>
            <p className="mono-label">Edição permanente</p>
          </div>
        </div>
      </footer>
    </main>
  )
}

function SinteseItem({ n, label }: { n: string; label: string }) {
  return (
    <li className="flex items-baseline justify-between py-3">
      <span className="font-display text-3xl text-ink">{n}</span>
      <span className="text-[12px] text-ink-muted text-right max-w-[170px]">{label}</span>
    </li>
  )
}

function Creditos({ numero, rotulo }: { numero: string; rotulo: string }) {
  return (
    <div>
      <p className="font-display text-[2.5rem] leading-none font-light" style={{ color: 'var(--gilt-bright)' }}>
        {numero}
      </p>
      <p className="mono-label mt-2" style={{ color: 'rgba(244,239,228,0.6)' }}>
        {rotulo}
      </p>
    </div>
  )
}
