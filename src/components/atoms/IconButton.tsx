import type { ButtonHTMLAttributes, ReactNode } from 'react'
import styles from './IconButton.module.css'

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Pflicht: Vorlesetext für Screenreader */
  label: string
  children: ReactNode
  size?: 'md' | 'lg'
}

export function IconButton({ label, children, size = 'lg', className = '', type = 'button', ...rest }: Props) {
  return (
    <button type={type} aria-label={label} title={label} className={`${styles.icon} ${styles[size]} ${className}`} {...rest}>
      {children}
    </button>
  )
}
