'use client'
import { cn } from '@/lib/utils'
import { InputHTMLAttributes, forwardRef } from 'react'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  icon?: React.ReactNode
  hint?: string
}

/**
 * Input editorial — sem caixa arredondada pesada.
 * Label em caixa-alta mono, campo em borda hairline + foco em verde garrafa.
 * Quando error, borda vira bordô.
 */
const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, icon, hint, ...props }, ref) => (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label className="mono-label">{label}</label>
      )}
      <div className="relative">
        {icon && (
          <span className="absolute left-0 top-1/2 -translate-y-1/2 text-ink-muted pointer-events-none">
            {icon}
          </span>
        )}
        <input
          ref={ref}
          className={cn(
            'w-full bg-transparent border-0 border-b border-paper-edge text-ink font-sans',
            'py-2.5 text-[15px] placeholder:text-ink-faint placeholder:font-display placeholder:italic placeholder:text-[16px]',
            'transition-colors duration-200 focus:outline-none focus:border-forest',
            icon && 'pl-7',
            error && 'border-burgundy focus:border-burgundy',
            className
          )}
          {...props}
        />
      </div>
      {hint && !error && (
        <p className="text-xs text-ink-faint mt-0.5 font-sans">{hint}</p>
      )}
      {error && (
        <p className="text-xs text-burgundy font-sans mt-0.5 tracking-wide">{error}</p>
      )}
    </div>
  )
)
Input.displayName = 'Input'
export default Input
