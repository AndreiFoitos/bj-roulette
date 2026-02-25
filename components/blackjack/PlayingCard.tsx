'use client'
import { useEffect, useState } from 'react'
import type { Card } from '@/types'

interface PlayingCardProps { card: Card; delay?: number; size?: 'sm' | 'md' | 'lg'; className?: string }

const SUIT_SYMBOLS: Record<string, string> = { hearts: '♥', diamonds: '♦', clubs: '♣', spades: '♠' }
const sizeStyles = {
  sm: { width: '48px', height: '72px', fontSize: '11px' },
  md: { width: '64px', height: '96px', fontSize: '13px' },
  lg: { width: '80px', height: '120px', fontSize: '15px' },
}

export default function PlayingCard({ card, delay = 0, size = 'md', className = '' }: PlayingCardProps) {
  const [visible, setVisible] = useState(false)
  useEffect(() => { const t = setTimeout(() => setVisible(true), delay); return () => clearTimeout(t) }, [delay])

  const isRed  = card.suit === 'hearts' || card.suit === 'diamonds'
  const symbol = SUIT_SYMBOLS[card.suit]
  const styles = sizeStyles[size]

  if (!visible) return <div style={{ width: styles.width, height: styles.height, background: '#3a3a3a', borderRadius: '8px' }} className={className} />

  if (card.faceDown) {
    return (
      <div className={`playing-card playing-card-back animate-deal-card flex items-center justify-center ${className}`}
        style={{ ...styles, borderRadius: '8px', animationDelay: `${delay}ms` }}>
        <span style={{ color: 'rgba(212,175,55,0.6)', fontSize: '24px' }}>◈</span>
      </div>
    )
  }

  return (
    <div className={`playing-card animate-deal-card flex flex-col justify-between p-1.5 ${className}`}
      style={{ ...styles, borderRadius: '8px', animationDelay: `${delay}ms`, color: isRed ? '#c0392b' : '#1a1a1a' }}>
      <div style={{ fontSize: styles.fontSize, fontFamily: 'var(--font-dm-mono)', fontWeight: 700, lineHeight: 1 }}>
        <div>{card.rank}</div>
        <div>{symbol}</div>
      </div>
      <div style={{ fontSize: '20px', textAlign: 'center' }}>{symbol}</div>
      <div style={{ fontSize: styles.fontSize, fontFamily: 'var(--font-dm-mono)', fontWeight: 700, lineHeight: 1, transform: 'rotate(180deg)', textAlign: 'right' }}>
        <div>{card.rank}</div>
        <div>{symbol}</div>
      </div>
    </div>
  )
}