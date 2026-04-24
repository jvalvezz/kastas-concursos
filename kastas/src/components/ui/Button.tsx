'use client'
import { cn } from '@/lib/utils'
import { ButtonHTMLAttributes, forwardRef } from 'react'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger' | 'gilt'
  size?: 'sm' | 'md' | 'lg'
  loading?: boolean
}

/**
 * Botão editorial — sem gradiente, sem glow, sem radius exagerado.
 * Refere a uma tipografia de jornal/biblioteca: retângulos nítidos,
 * tipografia presente, hovers sóbrios, feedback por translação mínima.
 */
const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', loading, children, disabled, ...props }, ref) => {
    const base =
      'inline-flex items-center justify-center gap-2 font-sans font-medium tracking-tight ' +
      'transition-[background-color,color,border-color,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ' +
      'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest ' +
      'disabled:opacity-50 disabled:cursor-not-allowed rounded-[2px]'

    const variants = {
      primary:
        'bg-forest text-paper border border-forest hover:bg-forest-deep hover:border-forest-deep hover:-translate-y-[1px] active:translate-y-0',
      secondary:
        'bg-transparent text-ink border border-ink hover:bg-ink hover:text-paper',
      ghost:
        'bg-transparent text-ink border border-transparent hover:bg-paper-warm',
      danger:
        'bg-burgundy text-paper border border-burgundy hover:bg-burgundy-deep hover:border-burgundy-deep',
      gilt:
        'bg-gilt text-ink border border-gilt-dark hover:bg-gilt-bright',
    }
    const sizes = {
      sm: 'px-3 py-1.5 text-xs tracking-[0.02em]',
      md: 'px-5 py-2.5 text-[13.5px]',
      lg: 'px-7 py-3.5 text-[14px]',
    }

    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={cn(base, variants[variant], sizes[size], className)}
        {...props}
      >
        {loading && (
          <span className="w-3.5 h-3.5 border-[1.5px] border-current border-t-transparent rounded-full animate-spin" />
        )}
        {children}
      </button>
    )
  }
)

Button.displayName = 'Button'
export default Button
