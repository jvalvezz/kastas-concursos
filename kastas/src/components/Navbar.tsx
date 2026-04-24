'use client'
import { signOut, useSession } from 'next-auth/react'
import Link from 'next/link'
import Image from 'next/image'
import { useState, useEffect } from 'react'
import { Menu, X, ChevronDown } from 'lucide-react'

/**
 * Cabeçalho editorial — linha fina, mono-label pra data, logo à esquerda,
 * navegação discreta no centro, estado do usuário à direita.
 * Sem glassmorphism, sem backdrop blur — só papel.
 */
export default function Navbar() {
  const { data: session } = useSession()
  const [open, setOpen] = useState(false)
  const [userMenu, setUserMenu] = useState(false)
  const [today, setToday] = useState('')
  const isMaster = (session?.user as any)?.role === 'master'

  useEffect(() => {
    const d = new Date()
    setToday(
      d.toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long' })
        .toUpperCase()
    )
  }, [])

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-paper border-b border-paper-edge">
      {/* Faixa superior fina — tipo manchete de jornal */}
      <div className="border-b border-paper-edge">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8 h-7 flex items-center justify-between">
          <span className="mono-label">Edição diária · {today}</span>
          <span className="mono-label hidden sm:block">Nº {new Date().getFullYear()} · Ano I</span>
        </div>
      </div>

      <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center shrink-0">
            <img src="/logo.svg" alt="Kastas Concursos" className="h-9" />
          </Link>

          {/* Desktop Nav — links sem ícones, tipografia de corpo */}
          <div className="hidden md:flex items-center gap-8">
            <NavLink href="/dashboard">Gabinete</NavLink>
            <NavLink href="/treinar">Estudo</NavLink>
            {isMaster && (
              <NavLink href="/admin" tone="gilt">Redação</NavLink>
            )}
          </div>

          {/* User menu */}
          <div className="hidden md:flex items-center gap-4">
            {session ? (
              <div className="relative">
                <button
                  onClick={() => setUserMenu(!userMenu)}
                  className="flex items-center gap-2.5 py-2 pl-1 pr-2 border border-transparent hover:border-paper-edge transition-colors rounded-[2px]"
                >
                  {session.user?.image ? (
                    <Image src={session.user.image} alt="" width={28} height={28} className="rounded-full" />
                  ) : (
                    <div className="w-7 h-7 bg-forest text-paper flex items-center justify-center font-display text-sm font-medium rounded-full">
                      {session.user?.name?.[0]?.toUpperCase()}
                    </div>
                  )}
                  <span className="text-[13px] text-ink font-sans max-w-[140px] truncate">
                    {session.user?.name?.split(' ')[0]}
                  </span>
                  <ChevronDown size={13} className="text-ink-faint" />
                </button>

                {userMenu && (
                  <div className="absolute right-0 mt-2 w-60 sheet rounded-[2px] overflow-hidden">
                    <div className="px-4 py-3 border-b border-paper-edge">
                      <p className="mono-label mb-1">Autenticado como</p>
                      <p className="text-[13px] text-ink truncate font-sans">{session.user?.email}</p>
                      {isMaster && (
                        <span className="tag tag-gilt mt-2 inline-flex">Redator-chefe</span>
                      )}
                    </div>
                    <button
                      onClick={() => signOut({ callbackUrl: '/' })}
                      className="w-full flex items-center gap-2 px-4 py-3 text-[13px] text-ink-soft hover:bg-paper-warm hover:text-burgundy transition-colors font-sans text-left"
                    >
                      Encerrar sessão
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <>
                <Link href="/login" className="text-[13px] text-ink-soft hover:text-ink transition-colors font-sans">
                  Entrar
                </Link>
                <Link href="/register" className="btn btn-primary">
                  Matricular-se
                </Link>
              </>
            )}
          </div>

          {/* Mobile menu btn */}
          <button
            onClick={() => setOpen(!open)}
            className="md:hidden p-2 text-ink-soft hover:text-ink transition-colors"
            aria-label="Menu"
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="md:hidden border-t border-paper-edge bg-paper px-5 py-4 space-y-3">
          <MobileLink href="/dashboard" onClick={() => setOpen(false)}>Gabinete</MobileLink>
          <MobileLink href="/treinar" onClick={() => setOpen(false)}>Estudo</MobileLink>
          {isMaster && (
            <MobileLink href="/admin" tone="gilt" onClick={() => setOpen(false)}>Redação</MobileLink>
          )}
          <div className="hairline pt-3" />
          {session ? (
            <button
              onClick={() => signOut({ callbackUrl: '/' })}
              className="w-full py-3 text-left text-burgundy font-sans text-sm"
            >
              Encerrar sessão
            </button>
          ) : (
            <div className="flex gap-3 pt-1">
              <Link href="/login" className="flex-1 btn btn-ghost">Entrar</Link>
              <Link href="/register" className="flex-1 btn btn-primary">Matricular</Link>
            </div>
          )}
        </div>
      )}
    </nav>
  )
}

function NavLink({ href, children, tone = 'default' }: {
  href: string; children: React.ReactNode; tone?: 'default' | 'gilt'
}) {
  return (
    <Link
      href={href}
      className={`relative py-2 text-[13.5px] font-sans tracking-tight transition-colors ${
        tone === 'gilt' ? 'text-gilt-dark hover:text-ink' : 'text-ink-soft hover:text-ink'
      } group`}
    >
      {children}
      <span className="absolute left-0 right-0 -bottom-0 h-px bg-ink scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left" />
    </Link>
  )
}

function MobileLink({ href, children, tone = 'default', onClick }: {
  href: string; children: React.ReactNode; tone?: 'default' | 'gilt'; onClick?: () => void
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className={`block py-2.5 text-[15px] font-sans ${tone === 'gilt' ? 'text-gilt-dark' : 'text-ink'}`}
    >
      {children}
    </Link>
  )
}
