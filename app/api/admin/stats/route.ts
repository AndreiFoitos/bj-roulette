import { NextResponse } from 'next/server'
import { createClient, createAdminClient } from '@/lib/supabase/server'

async function verifyAdmin() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null
  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
  return profile?.role === 'admin' ? user : null
}

export async function GET() {
  const admin = await verifyAdmin()
  if (!admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const supabase = createAdminClient()
  const [
    { count: totalUsers },
    { count: totalSessions },
    { data: recentRounds },
    { data: topWinners },
  ] = await Promise.all([
    supabase.from('profiles').select('id', { count: 'exact', head: true }),
    supabase.from('game_sessions').select('id', { count: 'exact', head: true }),
    supabase.from('game_rounds').select('net_result, game_type, outcome, created_at').order('created_at', { ascending: false }).limit(100),
    supabase.from('profiles').select('username, balance, total_won, games_played').order('total_won', { ascending: false }).limit(5),
  ])
  const houseWins = recentRounds?.filter(r => r.net_result < 0).length ?? 0
  const bjRounds  = recentRounds?.filter(r => r.game_type === 'blackjack').length ?? 0
  const rlRounds  = recentRounds?.filter(r => r.game_type === 'roulette').length ?? 0
  return NextResponse.json({
    totalUsers, totalSessions,
    recentRoundsCount: recentRounds?.length ?? 0,
    houseWinRate: recentRounds?.length ? ((houseWins / recentRounds.length) * 100).toFixed(1) : '0',
    gameBreakdown: { blackjack: bjRounds, roulette: rlRounds },
    topWinners,
  })
}