'use client'
import { useState, useCallback, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'
import RouletteWheel from './RouletteWheel'
import RouletteBoard from './RouletteBoard'
import ChipSelector from '@/components/ui/ChipSelector'
import { createStraightBet, createColumnBet, createDozenBet, createOutsideBet, numberColor, formatNumber } from '@/lib/roulette/engine'
import type { RouletteBet, RouletteVariant } from '@/types'
import { clsx } from 'clsx'

export default function RouletteGame({ initialBalance }: { initialBalance: number }) {
  const router = useRouter()
  const [balance, setBalance]       = useState(initialBalance)
  const [sessionId, setSessionId]   = useState<string | null>(null)
  const [bets, setBets]             = useState<RouletteBet[]>([])
  const [chipValue, setChipValue]   = useState(100)
  const [spinning, setSpinning]     = useState(false)
  const [result, setResult]         = useState<number | undefined>(undefined)
  const [history, setHistory]       = useState<number[]>([])
  const [netResult, setNetResult]   = useState<number | null>(null)
  const [betResults, setBetResults] = useState<{ bet: RouletteBet; won: boolean; payout: number }[]>([])

  const totalBet = bets.reduce((s, b) => s + b.amount, 0)

  const startSession = useCallback(async () => {
    const res  = await fetch('/api/games/roulette', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'new-session', variant: 'european' }) })
    const data = await res.json()
    if (data.error) { toast.error(data.error); return }
    setSessionId(data.session.id)
    setHistory(data.state.history ?? [])
  }, [])

  useEffect(() => { startSession() }, [startSession])

  const handleNumberClick = (n: number) => {
    if (spinning) return
    let newBet: RouletteBet | null = null
    if (n >= 0)         newBet = createStraightBet(n, chipValue)
    else if (n >= -3)   newBet = createColumnBet((-n) as 1|2|3, chipValue)
    else if (n >= -13)  newBet = createDozenBet((-n - 10) as 1|2|3, chipValue)
    else {
      const typeMap: Record<number, 'low'|'even'|'red'|'black'|'odd'|'high'> = {
        [-20]: 'low', [-21]: 'even', [-22]: 'red', [-23]: 'black', [-24]: 'odd', [-25]: 'high',
      }
      const type = typeMap[n]
      if (type) newBet = createOutsideBet(type, chipValue)
    }
    if (!newBet) return
    if (totalBet + chipValue > balance) { toast.error('Insufficient chips'); return }
    setBets(prev => {
      const existingIdx = prev.findIndex(b => b.type === newBet!.type && JSON.stringify(b.numbers.sort()) === JSON.stringify(newBet!.numbers.sort()))
      if (existingIdx !== -1) return prev.map((b, i) => i === existingIdx ? { ...b, amount: b.amount + chipValue } : b)
      return [...prev, newBet!]
    })
  }

  const spinWheel = async () => {
    if (!sessionId) { toast.error('Session error'); return }
    if (bets.length === 0) { toast.error('Place at least one bet!'); return }
    if (totalBet > balance) { toast.error('Insufficient balance'); return }
    setSpinning(true); setNetResult(null); setBetResults([])
    const res  = await fetch('/api/games/roulette', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action: 'spin', sessionId, bets }) })
    const data = await res.json()
    if (data.error) { toast.error(data.error); setSpinning(false); return }
    setTimeout(() => {
      setResult(data.result); setHistory(data.state.history ?? []); setBalance(data.balance)
      setNetResult(data.netResult); setBetResults(data.settlement.betResults ?? []); setSpinning(false)
      if (data.netResult > 0)      toast.success(`+${data.netResult.toLocaleString()} chips! 🎉`)
      else if (data.netResult < 0) toast.error(`${data.netResult.toLocaleString()} chips`)
      else                          toast('Push!', { icon: '↔' })
      router.refresh()
    }, 4200)
  }

  return (
    <div className="min-h-screen felt-bg pt-16 flex flex-col">
      <div className="border-b border-white/10 bg-black/20 backdrop-blur-sm px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h1 className="font-display text-xl text-gold-gradient font-bold">Roulette</h1>
          <span className="text-white/30 text-xs font-mono">European</span>
        </div>
        <div className="flex items-center gap-4">
          <div className="hidden md:flex gap-1">
            {history.slice(0, 12).map((n, i) => {
              const color = numberColor(n)
              return (
                <div key={i} className={clsx('w-6 h-6 rounded-full flex items-center justify-center text-[9px] font-mono text-white font-bold',
                  color === 'green' ? 'bg-emerald-700' : color === 'red' ? 'bg-red-700' : 'bg-gray-900 border border-gray-700')}>
                  {formatNumber(n)}
                </div>
              )
            })}
          </div>
          <div className="flex items-center gap-2 bg-black/30 border border-gold-500/20 rounded-lg px-3 py-1.5">
            <span className="text-gold-500 text-sm">●</span>
            <span className="font-mono text-white font-medium text-sm">{balance.toLocaleString()}</span>
          </div>
        </div>
      </div>

      <div className="flex-1 flex flex-col lg:flex-row gap-6 p-6 max-w-7xl mx-auto w-full">
        <div className="flex flex-col items-center gap-6 lg:w-80 shrink-0">
          <RouletteWheel spinning={spinning} result={result} size={280} />

          {result !== undefined && !spinning && (
            <div className={clsx('px-6 py-3 rounded-xl border font-display text-2xl font-bold text-center',
              numberColor(result) === 'green' ? 'bg-emerald-800/30 border-emerald-600/40 text-emerald-400' :
              numberColor(result) === 'red'   ? 'bg-red-800/30 border-red-600/40 text-red-400' :
                                                'bg-gray-800/50 border-gray-600/30 text-white')}>
              {formatNumber(result)}
              <div className="text-sm font-body font-normal text-white/40 mt-1">
                {numberColor(result).charAt(0).toUpperCase() + numberColor(result).slice(1)}
              </div>
            </div>
          )}

          {netResult !== null && (
            <div className={clsx('w-full rounded-xl py-3 text-center font-display font-bold text-xl border',
              netResult > 0 ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' :
              netResult < 0 ? 'bg-red-500/10 border-red-500/30 text-red-400' : 'bg-white/5 border-white/10 text-white/60')}>
              {netResult > 0 ? `+${netResult.toLocaleString()}` : netResult.toLocaleString()} chips
            </div>
          )}

          <div className="glass-panel p-4 w-full">
            <p className="text-white/40 text-xs font-mono mb-3 uppercase tracking-widest">Select chip value</p>
            <ChipSelector onSelect={setChipValue} balance={balance} selectedValue={chipValue} />
          </div>
        </div>

        <div className="flex-1 flex flex-col gap-4">
          <div className="glass-panel p-4">
            <RouletteBoard onNumberClick={handleNumberClick} activeBets={bets} lastResult={result} disabled={spinning} />
          </div>

          {bets.length > 0 && (
            <div className="glass-panel p-4">
              <div className="flex items-center justify-between mb-3">
                <span className="text-white/50 text-sm">Your Bets ({bets.length})</span>
                <button onClick={() => setBets([])} className="text-red-400 hover:text-red-300 text-xs font-mono transition-colors">Clear all</button>
              </div>
              <div className="flex flex-wrap gap-2 max-h-28 overflow-y-auto">
                {bets.map(bet => (
                  <div key={bet.id} className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-sm">
                    <span className="text-white/70">{bet.label}</span>
                    <span className="font-mono text-gold-400">{bet.amount}</span>
                    <button onClick={() => setBets(prev => prev.filter(b => b.id !== bet.id))} className="text-white/20 hover:text-red-400 transition-colors text-xs">✕</button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {betResults.length > 0 && (
            <div className="glass-panel p-4">
              <p className="text-white/40 text-xs uppercase tracking-widest mb-3">Round Results</p>
              <div className="space-y-1 max-h-32 overflow-y-auto">
                {betResults.map((br, i) => (
                  <div key={i} className="flex items-center justify-between text-sm">
                    <span className="text-white/60">{br.bet.label} · {br.bet.amount}</span>
                    <span className={clsx('font-mono font-semibold', br.won ? 'text-emerald-400' : 'text-red-400/60')}>
                      {br.won ? `+${br.payout - br.bet.amount}` : `-${br.bet.amount}`}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <button onClick={spinWheel} disabled={spinning || bets.length === 0}
            className={clsx('btn-gold w-full py-5 rounded-xl font-display text-2xl font-bold tracking-wide', spinning && 'animate-pulse')}>
            {spinning ? 'Spinning...' : `Spin — ${totalBet.toLocaleString()} chips`}
          </button>
        </div>
      </div>
    </div>
  )
}