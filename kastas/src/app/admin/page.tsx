'use client'
import { useSession } from 'next-auth/react'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Navbar from '@/components/Navbar'

interface Stats { totalUsers: number; totalQuestoes: number; totalRespostas: number }

export default function AdminPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [users, setUsers] = useState<any[]>([])
  const [stats, setStats] = useState<Stats>({ totalUsers: 0, totalQuestoes: 0, totalRespostas: 0 })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (status === 'unauthenticated') router.push('/login')
    if (status === 'authenticated' && (session?.user as any)?.role !== 'master') router.push('/dashboard')
  }, [status, session, router])

  useEffect(() => {
    if (status !== 'authenticated') return
    Promise.all([
      fetch('/api/users').then(r => r.json()),
      fetch('/api/questoes?limit=1').then(r => r.json()),
    ]).then(([u, q]) => {
      setUsers(Array.isArray(u) ? u : [])
      setStats({ totalUsers: Array.isArray(u) ? u.length : 0, totalQuestoes: q.total ?? 0, totalRespostas: 0 })
      setLoading(false)
    })
  }, [status])

  if (loading) return (
    <div className="min-h-screen bg-paper flex items-center justify-center">
      <div className="w-8 h-8 border-[1.5px] border-forest border-t-transparent rounded-full animate-spin" />
    </div>
  )

  return (
    <div className="min-h-screen bg-paper">
      <Navbar />
      <main className="max-w-[1200px] mx-auto px-5 sm:px-8 pt-32 pb-20">

        {/* Cabeçalho */}
        <header className="border-b border-ink pb-6 mb-10 flex flex-col sm:flex-row justify-between gap-5">
          <div>
            <span className="mono-label">Área restrita · Redação-chefe</span>
            <h1 className="display text-display-lg mt-3">
              Redação<br />
              <span className="italic text-gilt-dark font-light">editorial.</span>
            </h1>
            <p className="text-[15px] text-ink-soft mt-3 max-w-lg">
              Onde o acervo é composto, revisado e posto em circulação.
            </p>
          </div>
          <div className="flex items-end">
            <Link href="/admin/questoes" className="btn btn-primary">
              Compor nova questão
            </Link>
          </div>
        </header>

        {/* Síntese em 3 números */}
        <section className="grid grid-cols-1 sm:grid-cols-3 border-t border-b border-paper-edge mb-12">
          <KpiAdmin label="Matrículas ativas" valor={stats.totalUsers} />
          <KpiAdmin label="Questões em acervo" valor={stats.totalQuestoes} destaque />
          <KpiAdmin label="Respostas registradas" valor={stats.totalRespostas} />
        </section>

        {/* Ações e lista */}
        <div className="grid md:grid-cols-2 gap-8">
          <Link href="/admin/questoes" className="sheet p-7 group hover:border-ink transition-colors">
            <span className="mono-label">Seção I</span>
            <h3 className="font-display text-3xl text-ink mt-3 mb-3 italic font-light">
              Banco de questões
            </h3>
            <p className="text-[14px] text-ink-soft leading-relaxed max-w-sm">
              Compor, revisar, alterar gabarito, ativar ou retirar do acervo.
              A linha editorial passa por esta redação.
            </p>
            <span className="btn-text text-ink mt-5 text-[13px] inline-block group-hover:translate-x-1 transition-transform">
              Abrir redação →
            </span>
          </Link>

          <div className="sheet p-7">
            <div className="flex items-baseline justify-between mb-4">
              <div>
                <span className="mono-label">Seção II</span>
                <h3 className="font-display text-3xl text-ink mt-2 italic font-light">
                  Matriculados
                </h3>
              </div>
              <span className="font-mono text-[13px] text-ink-muted">
                {stats.totalUsers} registro{stats.totalUsers !== 1 ? 's' : ''}
              </span>
            </div>
            <div className="hairline mb-3" />
            <div className="space-y-0 max-h-72 overflow-y-auto -mr-2 pr-2">
              {users.slice(0, 12).map((u: any, i: number) => (
                <div
                  key={u.id}
                  className="flex items-center justify-between py-3 border-b border-paper-edge last:border-0"
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <span className="capitular text-sm w-6 shrink-0">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <div className="w-7 h-7 bg-forest text-paper flex items-center justify-center font-display text-xs rounded-full shrink-0">
                      {u.name?.[0]?.toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="text-[13px] text-ink truncate font-sans">{u.name}</p>
                      <p className="text-[11px] text-ink-muted truncate font-mono">{u.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    {u.role === 'master' && (
                      <span className="tag tag-gilt">Redator</span>
                    )}
                    <span className="font-mono text-[11px] text-ink-muted w-16 text-right">
                      {u._count?.respostas ?? 0} resp.
                    </span>
                  </div>
                </div>
              ))}
              {users.length === 0 && (
                <p className="text-[13px] italic text-ink-muted font-display py-8 text-center">
                  Sem matrículas registradas.
                </p>
              )}
            </div>
          </div>
        </div>

        <footer className="hairline mt-12 pt-5 flex items-center justify-between">
          <span className="mono-label">Redação · Acesso restrito</span>
          <span className="folio">Kastas · MMXXV</span>
        </footer>
      </main>
    </div>
  )
}

function KpiAdmin({ label, valor, destaque = false }: {
  label: string; valor: number; destaque?: boolean
}) {
  return (
    <div className="px-4 sm:px-6 py-8 border-r border-paper-edge last:border-r-0 sm:[&:nth-child(3)]:border-r-0">
      <p className="mono-label mb-4">{label}</p>
      <p className={`font-display text-[clamp(2.5rem,5vw,4rem)] font-light leading-none ${
        destaque ? 'text-forest' : 'text-ink'
      }`}>
        {valor}
      </p>
    </div>
  )
}
