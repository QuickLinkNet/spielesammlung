import type { ButtonHTMLAttributes, ReactNode } from 'react'
import './atoms.css'

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode
  color?: string
  size?: 'md' | 'lg'
  variant?: 'solid' | 'soft'
}

export function BigButton({ children, color = '#5b3cc4', size = 'md', variant = 'solid', className = '', style, ...rest }: Props) {
  return (
    <button
      className={`big-btn big-btn--${size} big-btn--${variant} ${className}`}
      style={{ ['--btn' as string]: color, ...style }}
      {...rest}
    >
      {children}
    </button>
  )
}
