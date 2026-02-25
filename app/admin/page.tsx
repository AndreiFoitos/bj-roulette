import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import Navbar from '@/components/layout/Navbar'

export default async function AdminPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')
  const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single()
  if (profile?.role !== 'admin') redirect('/')

  const [{ data: recentUsers }, { data: recentRounds }] = await Promise.all([
    supabase.from('profiles').select('id, username, role, balance, games_played, created_at')
      .order('created_at', { ascending: false }).limit(10),
    supabase.from('game_rounds')
      .select('id, game_type, bet_amount, net_result, outcome, created_at, profiles(username)')
      .order('created_at', { ascending: false }).limit(20),
  ])

  const totalWagered = recentRounds?.reduce((s, r) => s + r.bet_amount, 0) ?? 0
  const houseWins    = recentRounds?.filter(r => r.net_result < 0).length ?? 0

  return (
    <>
      <Navbar user={user} profile={profile} />
      <main className="min-h-screen pt-24 pb-12 px-6 bg-casino-black">
        <div className="max-w-7xl mx-auto space-y-8">
          <div>
            <h1 className="font-display text-3xl font-bold text-white">Admin Dashboard</h1>
            <p className="text-white/40 mt-1">Manage players and monitor casino performance.</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: 'Players',           value: recentUsers?.length ?? 0,     color: 'text-gold-400' },
              { label: 'Recent Rounds',     value: recentRounds?.length ?? 0,    color: 'text-blue-400' },
              { label: 'Total Wagered',     value: `${totalWagered.toLocaleString()} chips`, color: 'text-purple-400' },
              { label: 'House Win Rate',    value: recentRounds?.length ? `${((houseWins / recentRounds.length) * 100).toFixed(1)}%` : '0%', color: 'text-emerald-400' },
            ].map(s => (
              <div key={s.label} className="glass-panel p-5">
                <p className="text-white/40 text-xs uppercase tracking-widest mb-2">{s.label}</p>
                <p className={`font-mono text-2xl font-bold ${s.color}`}>{s.value}</p>
              </div>
            ))}
          </div>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="glass-panel">
              <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between">
                <h2 className="font-display text-white font-semibold">Recent Players</h2>
                <Link href="/admin/users" className="text-gold-500 text-xs font-mono hover:text-gold-400 transition-colors">View all →</Link>
              </div>
              {recentUsers?.map(u => (
                <div key={u.id} className="px-5 py-3 flex items-center justify-between border-b border-white/5 hover:bg-white/3 transition-colors">
                  <div className="flex items-center gap-3">
                    <div className="w-7 h-7 rounded-full bg-felt-light flex items-center justify-center text-white text-xs font-bold">
                      {u.username.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <p className="text-white text-sm">{u.username}</p>
                      <p className="font-mono text-white/30 text-xs">{u.games_played} games</p>
                    </div>
                  </div>
                  <p className="font-mono text-gold-400 text-sm">{u.balance.toLocaleString()}</p>
                </div>
              ))}
            </div>
            <div className="glass-panel">
              <div className="px-5 py-4 border-b border-white/10">
                <h2 className="font-display text-white font-semibold">Recent Rounds</h2>
              </div>
              <div className="overflow-y-auto max-h-96">
                {recentRounds?.map(r => {
                  const p = r.profiles as unknown as { username: string } | null
                  return (
                    <div key={r.id} className="px-5 py-3 flex items-center justify-between border-b border-white/5 hover:bg-white/3 transition-colors">
                      <div>
                        <div className="flex items-center gap-2 mb-0.5">
                          <span className="text-white/70 text-sm">{p?.username ?? '—'}</span>
                          <span className={`text-xs font-mono px-1.5 py-0.5 rounded ${r.game_type === 'blackjack' ? 'bg-blue-500/20 text-blue-400' : 'bg-purple-500/20 text-purple-400'}`}>{r.game_type}</span>
                        </div>
                        <p className="font-mono text-white/30 text-xs">bet: {r.bet_amount.toLocaleString()}</p>
                      </div>
                      <span className={`font-mono text-sm font-bold ${r.net_result > 0 ? 'text-emerald-400' : r.net_result < 0 ? 'text-red-400' : 'text-white/40'}`}>
                        {r.net_result > 0 ? '+' : ''}{r.net_result.toLocaleString()}
                      </span>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        </div>
      </main>
    </>
  )
}