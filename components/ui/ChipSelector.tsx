'use client'
import { clsx } from 'clsx'

const CHIP_VALUES = [10, 25, 50, 100, 250, 500, 1000, 5000]
const CHIP_COLORS: Record<number, { bg: string; border: string; text: string }> = {
  10:   { bg: '#2563eb', border: '#60a5fa', text: '#fff' },
  25:   { bg: '#16a34a', border: '#4ade80', text: '#fff' },
  50:   { bg: '#7c3aed', border: '#a78bfa', text: '#fff' },
  100:  { bg: '#dc2626', border: '#f87171', text: '#fff' },
  250:  { bg: '#b45309', border: '#fcd34d', text: '#fff' },
  500:  { bg: '#0f766e', border: '#2dd4bf', text: '#fff' },
  1000: { bg: '#111827', border: '#d4af37', text: '#d4af37' },
  5000: { bg: '#1c0533', border: '#e879f9', text: '#e879f9' },
}

interface ChipSelectorProps {
  onSelect: (value: number) => void
  balance: number
  disabled?: boolean
  selectedValue?: number
}

export default function ChipSelector({ onSelect, balance, disabled, selectedValue }: ChipSelectorProps) {
  return (
    <div className="flex flex-wrap gap-3 justify-center">
      {CHIP_VALUES.map(value => {
        const colors    = CHIP_COLORS[value]
        const canAfford = balance >= value
        const isSelected = selectedValue === value
        return (
          <button key={value} onClick={() => canAfford && !disabled && onSelect(value)}
            disabled={!canAfford || disabled}
            className={clsx('chip w-14 h-14 text-xs transition-all',
              !canAfford || disabled ? 'opacity-30 cursor-not-allowed' : 'cursor-pointer',
              isSelected && 'ring-2 ring-white ring-offset-2 ring-offset-black'
            )}
            style={{ backgroundColor: colors.bg, borderColor: colors.border, color: colors.text, border: `3px solid ${colors.border}` }}>
            {value >= 1000 ? `${value / 1000}K` : value}
          </button>
        )
      })}
    </div>
  )
}