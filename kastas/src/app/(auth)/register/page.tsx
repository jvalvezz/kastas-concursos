'use client'
import { signIn } from 'next-auth/react'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Button from '@/components/ui/Button'
import Input from '@/components/ui/Input'

export default function RegisterPage() {
  const router = useRouter()
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm(p => ({ ...p, [k]: e.target.value }))

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    if (form.password !== form.confirm) return setError('As senhas não coincidem.')
    if (form.password.length < 6) return setError('A senha deve ter pelo menos 6 caracteres.')

    setLoading(true)
    const res = await fetch('/api/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: form.name, email: form.email, password: form.password }),
    })
    const data = await res.json()
    if (!res.ok) {
      setLoading(false)
      return setError(
        data.error?.fieldErrors
          ? Object.values(data.error.fieldErrors).flat().join(', ')
          : (data.error || 'Erro ao cadastrar.')
      )
    }
    await signIn('credentials', { email: form.email, password: form.password, redirect: false })
    router.push('/dashboard')
  }

  const pwStrength = form.password.length === 0 ? 0 : form.password.length < 6 ? 1 : form.password.length < 10 ? 2 : 3
  const strengthLabels = ['', 'frágil', 'adequada', 'sólida']
  const strengthTone = ['', 'text-burgundy', 'text-gilt-dark', 'text-forest']

  return (
    <main className="min-h-screen bg-paper grid md:grid-cols-2">
      {/* ───── Formulário esquerda ───── */}
      <section className="flex items-center justify-center px-6 py-16 order-2 md:order-1">
        <div className="w-full max-w-md">
          <div className="md:hidden mb-10 text-center">
            <Link href="/">
              <img src="/logo.svg" alt="Kastas" className="h-10 mx-auto" />
            </Link>
          </div>

          <div className="mb-10">
            <span className="mono-label">Nova matrícula · Cadastro</span>
            <h1 className="display text-display-md mt-3">
              Abra sua<br />
              <span className="italic text-gilt-dark font-light">ficha de estudo.</span>
            </h1>
            <p className="text-[15px] text-ink-soft mt-3 leading-relaxed">
              Leva menos de um minuto. Não pedimos cartão, nem número de documento.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="border border-burgundy bg-burgundy/5 px-4 py-3 text-[13px] text-burgundy">
                <span className="mono-label block mb-1" style={{ color: 'var(--burgundy)' }}>
                  Revise os campos
                </span>
                {error}
              </div>
            )}

            <Input
              label="Nome completo"
              type="text"
              placeholder="como gostaria de ser chamado"
              value={form.name}
              onChange={set('name')}
              required
              autoFocus
            />
            <Input
              label="Correspondência (e-mail)"
              type="email"
              placeholder="nome@endereço"
              value={form.email}
              onChange={set('email')}
              required
            />
            <Input
              label="Senha"
              type="password"
              placeholder="mínimo 6 caracteres"
              value={form.password}
              onChange={set('password')}
              required
            />

            {form.password.length > 0 && (
              <div className="flex items-center gap-3 -mt-3">
                <div className="flex-1 flex gap-1">
                  {[1, 2, 3].map(i => (
                    <span
                      key={i}
                      className={`h-0.5 flex-1 transition-colors ${
                        i <= pwStrength
                          ? pwStrength === 1 ? 'bg-burgundy' : pwStrength === 2 ? 'bg-gilt' : 'bg-forest'
                          : 'bg-paper-edge'
                      }`}
                    />
                  ))}
                </div>
                <span className={`mono-label ${strengthTone[pwStrength]}`}>
                  {strengthLabels[pwStrength]}
                </span>
              </div>
            )}

            <Input
              label="Confirmar senha"
              type="password"
              placeholder="digite novamente"
              value={form.confirm}
              onChange={set('confirm')}
              required
              error={form.confirm.length > 0 && form.confirm !== form.password ? 'as senhas não coincidem' : ''}
            />

            <div className="pt-3">
              <Button type="submit" variant="primary" loading={loading} size="lg" className="w-full">
                Abrir matrícula
              </Button>
            </div>
          </form>

          <p className="text-[11.5px] text-ink-faint text-center mt-6 max-w-sm mx-auto leading-relaxed">
            Ao matricular-se, você concorda que a Kastas guarde seu progresso de estudo.
            Nada é compartilhado com terceiros.
          </p>

          <div className="ornament my-8">
            <span className="text-base font-display italic text-ink-faint">ou</span>
          </div>

          <button
            onClick={() => signIn('google', { callbackUrl: '/dashboard' })}
            className="w-full flex items-center justify-center gap-3 py-3 border border-ink text-ink font-sans text-[13.5px] hover:bg-ink hover:text-paper transition-colors rounded-[2px]"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24">
              <path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            Matricular com Google
          </button>

          <p className="text-center text-[13px] text-ink-muted mt-8">
            Já possui matrícula?{' '}
            <Link href="/login" className="link-editorial">Entrar no gabinete</Link>
          </p>
        </div>
      </section>

      {/* ───── Lâmina editorial direita ───── */}
      <aside className="relative hidden md:flex flex-col justify-between bg-paper-warm p-12 order-1 md:order-2 border-l border-paper-edge">
        <div className="flex items-center justify-between">
          <Link href="/">
            <img src="/logo.svg" alt="Kastas" className="h-10" />
          </Link>
          <span className="mono-label">Pg. 02 · Matrícula</span>
        </div>

        <div className="max-w-md">
          <p className="mono-label mb-5">Do que você leva ao se matricular</p>
          <ul className="divide-y divide-paper-edge">
            {[
              'Acervo completo de questões reais',
              'Boletim de desempenho atualizado',
              'Simulados cronometrados',
              'Histórico de revisão por disciplina',
              'Acesso permanente, sem mensalidade',
            ].map((item, i) => (
              <li key={i} className="flex items-baseline gap-5 py-4">
                <span className="capitular text-xl shrink-0 w-8">
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span className="text-[15px] text-ink leading-snug">{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex items-center justify-between">
          <span className="carimbo">Acesso livre</span>
          <span className="folio">Kastas · MMXXV</span>
        </div>
      </aside>
    </main>
  )
}
