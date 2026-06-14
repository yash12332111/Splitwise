import React from 'react'
import { cn } from '@/phase1/lib/utils'

interface GlassCardProps {
  children: React.ReactNode
  className?: string
  hover?: boolean
  glow?: 'brand' | 'teal' | 'rose' | 'emerald' | 'none'
  onClick?: () => void
  style?: React.CSSProperties
}

const glowStyles: Record<string, string> = {
  brand:   'hover:shadow-[0_0_30px_rgba(99,102,241,0.15)]',
  teal:    'hover:shadow-[0_0_30px_rgba(45,212,191,0.12)]',
  rose:    'hover:shadow-[0_0_30px_rgba(244,114,182,0.12)]',
  emerald: 'hover:shadow-[0_0_30px_rgba(16,185,129,0.12)]',
}

export function GlassCard({
  children,
  className,
  hover = false,
  glow = 'none',
  onClick,
  style,
}: GlassCardProps) {
  return (
    <div
      onClick={onClick}
      style={style}
      className={cn(
        hover ? 'glass-card-hover' : 'glass-card',
        'p-6',
        onClick && 'cursor-pointer',
        glow !== 'none' && glowStyles[glow],
        className
      )}
    >
      {children}
    </div>
  )
}
