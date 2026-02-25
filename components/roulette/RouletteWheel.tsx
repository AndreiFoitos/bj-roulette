'use client'
import { useEffect, useRef } from 'react'
import { EUROPEAN_WHEEL, numberColor, formatNumber } from '@/lib/roulette/engine'

interface RouletteWheelProps { spinning: boolean; result?: number; onSpinEnd?: () => void; size?: number }

export default function RouletteWheel({ spinning, result, onSpinEnd, size = 280 }: RouletteWheelProps) {
  const wheelRef = useRef<SVGGElement>(null)
  const animRef  = useRef<Animation | null>(null)
  const numbers  = EUROPEAN_WHEEL
  const count    = numbers.length
  const cx = size / 2, cy = size / 2, r = size / 2 - 10
  const numberRadius = r * 0.78

  useEffect(() => {
    if (!spinning || !wheelRef.current) return
    animRef.current?.cancel()
    const degrees = (5 + Math.random() * 3) * 360
    animRef.current = wheelRef.current.animate(
      [{ transform: 'rotate(0deg)' }, { transform: `rotate(${degrees}deg)` }],
      { duration: 4000, easing: 'cubic-bezier(0.17, 0.67, 0.12, 1.0)', fill: 'forwards' }
    )
    animRef.current.onfinish = () => onSpinEnd?.()
  }, [spinning, onSpinEnd])

  return (
    <div className="relative select-none" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle cx={cx} cy={cy} r={r + 6} fill="#2a1a00" stroke="#d4af37" strokeWidth="3" />
        <circle cx={cx} cy={cy} r={r + 2} fill="#1a1000" />
        <g ref={wheelRef} style={{ transformOrigin: `${cx}px ${cy}px` }}>
          {numbers.map((num, i) => {
            const startAngle = (i / count) * 2 * Math.PI - Math.PI / 2
            const endAngle   = ((i + 1) / count) * 2 * Math.PI - Math.PI / 2
            const x1 = cx + r * Math.cos(startAngle), y1 = cy + r * Math.sin(startAngle)
            const x2 = cx + r * Math.cos(endAngle),   y2 = cy + r * Math.sin(endAngle)
            const largeArc = endAngle - startAngle > Math.PI ? 1 : 0
            const color = numberColor(num)
            const fill  = color === 'green' ? '#1a7a2a' : color === 'red' ? '#c0392b' : '#111'
            const midAngle = (startAngle + endAngle) / 2
            const tx = cx + numberRadius * Math.cos(midAngle)
            const ty = cy + numberRadius * Math.sin(midAngle)
            const rotation = (midAngle * 180) / Math.PI + 90
            return (
              <g key={num}>
                <path d={`M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} Z`}
                  fill={fill} stroke="#d4af3720" strokeWidth="0.5" />
                <text x={tx} y={ty} textAnchor="middle" dominantBaseline="central"
                  fill={num === result ? '#ffd700' : '#fff'} fontSize={9}
                  fontFamily="var(--font-dm-mono)" fontWeight={num === result ? 'bold' : 'normal'}
                  transform={`rotate(${rotation}, ${tx}, ${ty})`}>
                  {formatNumber(num)}
                </text>
              </g>
            )
          })}
        </g>
        <circle cx={cx} cy={cy} r={r * 0.2} fill="#d4af37" />
        <circle cx={cx} cy={cy} r={r * 0.06} fill="#111" />
        {result !== undefined && !spinning && (
          <polygon points={`${cx},${cy - r + 10} ${cx - 6},${cy - r - 2} ${cx + 6},${cy - r - 2}`} fill="#d4af37" />
        )}
      </svg>
      {result !== undefined && !spinning && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className={`font-display font-bold text-3xl rounded-full w-14 h-14 flex items-center justify-center shadow-lg border-2
            ${numberColor(result) === 'green' ? 'bg-emerald-700 border-emerald-400 text-white' :
              numberColor(result) === 'red'   ? 'bg-red-700 border-red-400 text-white' :
                                                'bg-gray-900 border-gray-500 text-white'}`}>
            {formatNumber(result)}
          </div>
        </div>
      )}
    </div>
  )
}