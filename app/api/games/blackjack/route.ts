import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import {
  createNewState, startRound, playerHit, playerStand,
  playerDouble, playerSplit, playerSurrender, calculateTotals,
} from '@/lib/blackjack/engine'
import type { BlackjackState } from '@/types'

export async function POST(request: NextRequest) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const body = await request.json()
  const { action, sessionId, bet } = body

  const { data: profile } = await supabase.from('profiles').select('balance').eq('id', user.id).single()
  if (!profile) return NextResponse.json({ error: 'Profile not found' }, { status: 404 })

  if (action === 'new-session') {
    const state = createNewState()
    const { data: session, error } = await supabase.from('game_sessions').insert({
      user_id: user.id, game_type: 'blackjack', status: 'active',
      initial_balance: profile.balance, state,
    }).select().single()
    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    return NextResponse.json({ session, state, balance: profile.balance })
  }

  if (!sessionId) return NextResponse.json({ error: 'sessionId required' }, { status: 400 })

  const { data: session } = await supabase.from('game_sessions')
    .select('*').eq('id', sessionId).eq('user_id', user.id).single()
  if (!session) return NextResponse.json({ error: 'Session not found' }, { status: 404 })

  let state = session.state as BlackjackState

  if (action === 'deal') {
    if (!bet || bet < 10)  return NextResponse.json({ error: 'Minimum bet is 10' }, { status: 400 })
    if (bet > profile.balance) return NextResponse.json({ error: 'Insufficient balance' }, { status: 400 })
    if (bet > 5000) return NextResponse.json({ error: 'Maximum bet is 5,000' }, { status: 400 })
    state = startRound(state, bet)
    await supabase.from('game_sessions').update({ state }).eq('id', sessionId)
    if (state.phase === 'done') {
      // fall through to settle
    } else {
      return NextResponse.json({ state, balance: profile.balance })
    }
  }

  if (action === 'hit')       state = playerHit(state)
  if (action === 'stand')     state = playerStand(state)
  if (action === 'double')    state = playerDouble(state)
  if (action === 'split')     state = playerSplit(state)
  if (action === 'surrender') state = playerSurrender(state)

  await supabase.from('game_sessions').update({ state }).eq('id', sessionId)

  if (action === 'settle' || state.phase === 'done') {
    const { totalBet, totalPayout } = calculateTotals(state)
    const netResult = totalPayout - totalBet
    const outcome = netResult > 0 ? 'win' : netResult < 0 ? 'loss' : 'push'
    const outcomes = state.playerHands.map(h => {
      const hand = h as typeof h & { outcome?: string }
      return { handId: h.id, outcome: hand.outcome ?? 'unknown', bet: h.bet }
    })
    const { data: settleData, error: settleError } = await supabase.rpc('settle_round', {
      p_user_id: user.id, p_session_id: sessionId, p_game_type: 'blackjack',
      p_bet: totalBet, p_payout: totalPayout, p_outcome: outcome,
      p_details: { hands: outcomes },
    })
    if (settleError) return NextResponse.json({ error: settleError.message }, { status: 500 })
    await supabase.from('game_sessions').update({
      state, status: 'completed',
      final_balance: settleData?.[0]?.new_balance, net_result: netResult,
    }).eq('id', sessionId)
    return NextResponse.json({ state, balance: settleData?.[0]?.new_balance, totalBet, totalPayout, netResult, outcome })
  }

  return NextResponse.json({ state, balance: profile.balance })
}