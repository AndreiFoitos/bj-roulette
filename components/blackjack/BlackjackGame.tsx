'use client'
import { useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'
import HandDisplay from './HandDisplay'
import ChipSelector from '@/components/ui/ChipSelector'
import type { BlackjackState } from '@/types'
import { clsx } from 'clsx'

const ACTION_BUTTONS = [
  { action: 'hit',       label: 'Hit',       icon: '↓', color: 'bg-emerald-700 hover:bg-emerald-600' },
  { action: 'stand',     label: 'Stand',     icon: '✋', color: 'bg-red-800 hover:bg-red-700' },
  { action: 'double',    label: 'Double',    icon: '×2', color: 'bg-amber-700 hover:bg-amber-600' },
  { action: 'split',     label: 'Split',     icon: '⇒', color: 'bg-purple-800 hover:bg-purple-700' },
  { action: 'surrender', label: 'Surrender', icon: '⎋', color: 'bg-gray-700 hover:bg-gray-600' },
]

export default function BlackjackGame({ initialBalance }: { initialBalance: number }) {
  const router = useRouter()
  const [balance, setBalance]     = useState(initialBalance)
  const [sessionId, setSessionId] = useState<string | null>(null)
  const [state, setState]         = useState<BlackjackState | null>(null)
  const [bet, setBet]             = useState(0)
  const [chipValue, setChipValue] = useState(100)
  const [loading, setLoading]     = useState(false)
  const [settled, setSettled]     = useState(false)
  const [lastResult, setLastResult] = useState<{ netResult: number; outcome: string } | null>(null)

  const call = useCallback(async (body: Record<string, unknown>) => {
    const res  = await fetch('/api/games/blackjack', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
    const data = await res.json()
    if (data.error) throw new Error(data.error)
    return data
  }, [])

  const startSession = async () => {
    setLoading(true)
    try {
      const data = await call({ action: 'new-session' })
      setSessionId(data.session.id); setState(data.state); setBet(0); setSettled(false); setLastResult(null)
    } catch (e: unknown) { toast.error(e instanceof Error ? e.message : 'Error') }
    finally { setLoading(false) }
  }

  const placeDeal = async () => {
    if (bet < 10) { toast.error('Place a bet first!'); return }
    if (!sessionId) { toast.error('Start a session first'); return }
    setLoading(true)
    try {
      const data = await call({ action: 'deal', sessionId, bet })
      setState(data.state); setSettled(false); setLastResult(null)
      if (data.state.phase === 'done') await settle()
    } catch (e: unknown) { toast.error(e instanceof Error ? e.message : 'Error') }
    finally { setLoading(false) }
  }

  const doAction = async (action: string) => {
    if (!sessionId || !state) return
    setLoading(true)
    try {
      const data = await call({ action, sessionId })
      setState(data.state)
      if (data.state.phase === 'done') await settle()
    } catch (e: unknown) { toast.error(e instanceof Error ? e.message : 'Error') }
    finally { setLoading(false) }
  }

  const settle = async () => {
    if (!sessionId) return
    try {
      const data = await call({ action: 'settle', sessionId })
      setBalance(data.balance); setSettled(true); setLastResult({ netResult: data.netResult, outcome: data.outcome })
      if (data.netResult > 0)      toast.success(`+${data.netResult.toLocaleString()} chips! 🎉`)
      else if (data.netResult < 0) toast.error(`${data.netResult.toLocaleString()} chips`)
      else                          toast('Push — bet returned', { icon: '↔' })
      router.refresh()
    } catch (e: unknown) { toast.error(e instanceof Error ? e.message : 'Error') }
  }

  const addChipToBet = (value: number) => {
    if (bet + value > balance) { toast.error('Insufficient chips'); return }
    if (bet + value > 5000)    { toast.error('Max bet is 5,000'); return }
    setBet(b => b + value)
  }

  const phase         = state?.phase
  const activeHand    = state?.playerHands[state.activeHandIndex]
  const canSplitHand  = activeHand?.cards.length === 2 && activeHand.cards[0].rank === activeHand.cards[1].rank
  const canDoubleHand = activeHand?.cards.length === 2
  const pendingSession = !sessionId || settled
  const canBet         = !!sessionId && (phase === 'betting' || settled)
  const canAct         = phase === 'player-turn' && !loading

  return (
    <div className="min-h-screen felt-bg pt-16 flex flex-col">
      <div className="border-b border-white/10 bg-black/20 backdrop-blur-sm px-6 py-3 flex items-center justify-between">
        <h1 className="font-display text-xl text-gold-gradient font-bold">Blackjack</h1>
        <div className="flex items-center gap-4">
          {state && (
            <div className="hidden sm:flex items-center gap-2 text-xs font-mono text-white/40">
              <span>Shoe:</span>
              <div className="w-24 h-1.5 bg-white/10 rounded-full overflow-hidden">
                <div className="h-full bg-gold-500/60 rounded-full transition-all" style={{ width: `${Math.max(0, 100 - (state.discardPile / (6 * 52)) * 100)}%` }} />
              </div>
              <span>{state.shoe.length} left</span>
            </div>
          )}
          <div className="flex items-center gap-2 bg-black/30 border border-gold-500/20 rounded-lg px-3 py-1.5">
            <span className="text-gold-500 text-sm">●</span>
            <span className="font-mono text-white font-medium text-sm">{balance.toLocaleString()}</span>
          </div>
        </div>
      </div>

      <div className="flex-1 flex flex-col items-center justify-between gap-6 p-6 max-w-3xl mx-auto w-full">
        {lastResult && (
          <div className={clsx('w-full rounded-xl py-4 text-center font-display text-xl font-bold border',
            lastResult.netResult > 0 ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' :
            lastResult.netResult < 0 ? 'bg-red-500/10 border-red-500/30 text-red-400' : 'bg-white/5 border-white/10 text-white/60'
          )}>
            {lastResult.netResult > 0 ? `+${lastResult.netResult.toLocaleString()}` : lastResult.netResult.toLocaleString()} chips
          </div>
        )}

        <div className="w-full">
          <div className="text-center mb-2"><span className="text-xs font-mono text-white/30 tracking-widest uppercase">Dealer</span></div>
          {state?.dealerHand.length
            ? <HandDisplay cards={state.dealerHand} isDealer className="justify-center" />
            : <div className="h-28 flex items-center justify-center text-white/10 text-sm font-mono">Awaiting deal...</div>
          }
        </div>

        <div className="gold-divider w-full" />

        <div className="w-full">
          <div className="text-center mb-4"><span className="text-xs font-mono text-white/30 tracking-widest uppercase">Your Hand</span></div>
          {state?.playerHands.length ? (
            <div className="flex gap-8 justify-center flex-wrap">
              {state.playerHands.map((hand, i) => (
                <HandDisplay key={hand.id} cards={hand.cards}
                  isActive={i === state.activeHandIndex && phase === 'player-turn'}
                  hand={hand as typeof hand & { outcome?: string; multiplier?: number }}
                  label={state.playerHands.length > 1 ? `Hand ${i + 1}` : undefined}
                  className="justify-center" />
              ))}
            </div>
          ) : (
            <div className="h-36 flex items-center justify-center text-white/10 text-sm font-mono">Place your bet to begin</div>
          )}
        </div>

        <div className="w-full space-y-4">
          {pendingSession && (
            <button onClick={sessionId && settled ? placeDeal : startSession} disabled={loading}
              className="btn-gold w-full py-4 rounded-xl font-display text-lg font-semibold tracking-wide">
              {loading ? '...' : sessionId && settled ? 'Deal Again' : 'Start Session'}
            </button>
          )}

          {canBet && !settled && (
            <div className="glass-panel p-4 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-white/50 text-sm">Current Bet</span>
                <div className="flex items-center gap-3">
                  <span className="font-mono text-gold-400 text-xl font-bold">{bet.toLocaleString()}</span>
                  <button onClick={() => setBet(0)} className="text-white/30 hover:text-white/60 text-xs font-mono transition-colors">clear</button>
                </div>
              </div>
              <ChipSelector onSelect={addChipToBet} balance={balance} selectedValue={chipValue} />
              <button onClick={placeDeal} disabled={bet < 10 || loading} className="btn-gold w-full py-3.5 rounded-xl font-display font-semibold text-lg">
                {loading ? 'Dealing...' : `Deal — ${bet.toLocaleString()} chips`}
              </button>
            </div>
          )}

          {canAct && (
            <div className="grid grid-cols-5 gap-2">
              {ACTION_BUTTONS.map(({ action, label, icon, color }) => {
                const disabled = (action === 'split' && !canSplitHand) || (action === 'double' && !canDoubleHand) || loading
                return (
                  <button key={action} onClick={() => doAction(action)} disabled={disabled}
                    className={clsx('py-3 rounded-xl font-semibold text-white text-sm flex flex-col items-center gap-1 transition-all', color,
                      disabled ? 'opacity-30 cursor-not-allowed' : 'hover:scale-105 active:scale-95'
                    )}>
                    <span className="text-lg">{icon}</span>
                    <span className="text-xs">{label}</span>
                  </button>
                )
              })}
            </div>
          )}

          {phase === 'dealer-turn' && (
            <div className="text-center font-display text-gold-500 animate-pulse">Dealer&apos;s turn...</div>
          )}
        </div>
      </div>
    </div>
  )
}