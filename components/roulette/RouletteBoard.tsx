'use client'
import { clsx } from 'clsx'
import { numberColor } from '@/lib/roulette/engine'
import type { RouletteBet } from '@/types'

interface RouletteBoardProps {
  onNumberClick: (n: number) => void
  activeBets: RouletteBet[]
  lastResult?: number
  disabled?: boolean
}

function getBetsOnNumber(bets: RouletteBet[], n: number): number {
  return bets.filter(b => b.numbers.includes(n)).reduce((s, b) => s + b.amount, 0)
}

export default function RouletteBoard({ onNumberClick, activeBets, lastResult, disabled }: RouletteBoardProps) {
  const rows: number[][] = []
  for (let row = 12; row >= 1; row--) {
    const base = (row - 1) * 3
    rows.push([base + 1, base + 2, base + 3])
  }

  return (
    <div className="overflow-x-auto">
      <div className="min-w-[480px]">
        <table className="w-full border-collapse">
          <tbody>
            <tr>
              <td onClick={() => !disabled && onNumberClick(0)} colSpan={3}
                className={clsx('roulette-cell roulette-green h-12 text-white font-mono font-bold text-lg border border-white/20 cursor-pointer',
                  lastResult === 0 && 'ring-2 ring-gold-400 ring-inset',
                  disabled && 'cursor-not-allowed opacity-60')}>
                0
                {getBetsOnNumber(activeBets, 0) > 0 && (
                  <span className="ml-2 text-xs bg-gold-500 text-black rounded-full px-1.5 py-0.5">{getBetsOnNumber(activeBets, 0)}</span>
                )}
              </td>
            </tr>
            {rows.map((row, ri) => (
              <tr key={ri}>
                {row.map(n => {
                  const color = numberColor(n)
                  const betAmount = getBetsOnNumber(activeBets, n)
                  const isLast = lastResult === n
                  return (
                    <td key={n} onClick={() => !disabled && onNumberClick(n)}
                      className={clsx('roulette-cell h-10 text-white border border-white/10 text-sm',
                        color === 'red' ? 'roulette-red' : 'roulette-black',
                        isLast && 'ring-2 ring-gold-400 ring-inset brightness-150',
                        disabled && 'cursor-not-allowed opacity-60')}>
                      {n}
                      {betAmount > 0 && (
                        <span className="absolute top-0 right-0 text-[9px] bg-gold-500 text-black rounded-bl-md px-1 leading-tight font-mono">
                          {betAmount >= 1000 ? `${Math.floor(betAmount / 1000)}K` : betAmount}
                        </span>
                      )}
                    </td>
                  )
                })}
              </tr>
            ))}
            <tr>
              {['2:1','2:1','2:1'].map((label, i) => (
                <td key={i} onClick={() => !disabled && onNumberClick(-(i + 1))}
                  className={clsx('roulette-cell h-8 bg-felt-dark border border-white/10 text-gold-400 text-xs font-mono',
                    disabled && 'cursor-not-allowed opacity-60')}>
                  {label}
                </td>
              ))}
            </tr>
          </tbody>
        </table>

        <div className="grid grid-cols-3 mt-1 gap-px">
          {['1st 12','2nd 12','3rd 12'].map((label, i) => (
            <button key={i} onClick={() => !disabled && onNumberClick(-(10 + i + 1))}
              className={clsx('roulette-cell h-9 bg-felt-dark border border-white/10 text-gold-400 text-xs font-mono rounded-sm',
                disabled && 'cursor-not-allowed opacity-60')}>
              {label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-6 mt-1 gap-px">
          {[
            { label: '1-18',    id: -20 },
            { label: 'Even',    id: -21 },
            { label: '◆ Red',   id: -22, red: true },
            { label: '■ Black', id: -23, black: true },
            { label: 'Odd',     id: -24 },
            { label: '19-36',   id: -25 },
          ].map(({ label, id, red, black }) => (
            <button key={id} onClick={() => !disabled && onNumberClick(id)}
              className={clsx('roulette-cell h-9 border border-white/10 text-white text-xs font-mono rounded-sm',
                red   ? 'bg-red-800 hover:bg-red-700' :
                black ? 'bg-gray-900 hover:bg-gray-800' : 'bg-felt-dark hover:bg-felt-light',
                disabled && 'cursor-not-allowed opacity-60')}>
              {label}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}