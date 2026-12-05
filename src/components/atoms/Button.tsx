import type { ButtonHTMLAttributes, CSSProperties, ReactNode } from 'react'
import styles from './Button.module.css'

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode
  /** Akzentfarbe (Hex); Standard ist die Primärfarbe */
  color?: string
  size?: 'sm' | 'md' | 'lg'
  variant?: 'solid' | 'soft' | 'ghost'
  block?: boolean
}

export function Button({ children, color, size = 'md', variant = 'solid', block = false, className = '', style, type = 'button', ...rest }: ButtonProps) {
  const css = { ...(color ? { '--btn': color } : {}), ...style } as CSSProperties
  return (
    <button
      type={type}
      className={[styles.button, styles[size], styles[variant], block ? styles.block : '', className].join(' ')}
      style={css}
      {...rest}
    >
      {children}
    </button>
  )
}
