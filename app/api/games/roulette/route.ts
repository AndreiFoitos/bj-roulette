import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { spin, settleBets, createRouletteState } from '@/lib/roulette/engine'
import type { RouletteState, RouletteBet, RouletteVariant } from '@/types'

export async function POST(request: NextRequest) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await request.json()
  const { action, sessionId, bets, variant } = body as {
    action: 'new-session' | 'spin'; sessionId?: string
    bets?: RouletteBet[]; variant?: RouletteVariant
  }

  const { data: profile } = await supabase.from('profiles').select('balance').eq('id', user.id).single()
  if (!profile) return NextResponse.json({ error: 'Profile not found' }, { status: 404 })

  if (action === 'new-session') {
    const state = createRouletteState(variant ?? 'european')
    const { data: session, error } = await supabase.from('game_sessions').insert({
      user_id: user.id, game_type: 'roulette', status: 'active',
      initial_balance: profile.balance, state,
    }).select().single()
    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    return NextResponse.json({ session, state, balance: profile.balance })
  }

  if (action === 'spin') {
    if (!bets || bets.length === 0) return NextResponse.json({ error: 'No bets placed' }, { status: 400 })
    const totalBet = bets.reduce((s, b) => s + b.amount, 0)
    if (totalBet > profile.balance) return NextResponse.json({ error: 'Insufficient balance' }, { status: 400 })
    if (totalBet < 10)              return NextResponse.json({ error: 'Minimum bet is 10' }, { status: 400 })

    const { data: session } = await supabase.from('game_sessions')
      .select('*').eq('id', sessionId).eq('user_id', user.id).single()
    const currentState = (session?.state ?? createRouletteState()) as RouletteState

    const result = spin(currentState.variant)
    const settlement = settleBets(bets, result)
    const outcome = settlement.totalPayout > settlement.totalBet ? 'win' :
                    settlement.totalPayout < settlement.totalBet ? 'loss' : 'push'

    const newState: RouletteState = {
      ...currentState, phase: 'result', bets, lastResult: result,
      history: [result, ...(currentState.history ?? [])].slice(0, 20),
    }

    const { data: settleData, error: settleError } = await supabase.rpc('settle_round', {
      p_user_id: user.id, p_session_id: sessionId, p_game_type: 'roulette',
      p_bet: settlement.totalBet, p_payout: settlement.totalPayout, p_outcome: outcome,
      p_details: { result, bets: settlement.betResults.map(b => ({ type: b.bet.type, amount: b.bet.amount, won: b.won, payout: b.payout })) },
    })
    if (settleError) return NextResponse.json({ error: settleError.message }, { status: 500 })

    await supabase.from('game_sessions').update({ state: newState }).eq('id', sessionId)

    return NextResponse.json({
      result, state: newState, settlement,
      balance: settleData?.[0]?.new_balance,
      netResult: settlement.totalPayout - settlement.totalBet,
    })
  }

  return NextResponse.json({ error: 'Unknown action' }, { status: 400 })
}