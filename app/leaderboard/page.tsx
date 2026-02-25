import { createClient } from '@/lib/supabase/server'
import Navbar from '@/components/layout/Navbar'
import type { LeaderboardEntry } from '@/types'

export const revalidate = 60

export default async function LeaderboardPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  let profile = null
  if (user) {
    const { data } = await supabase.from('profiles').select('*').eq('id', user.id).single()
    profile = data
  }
  const { data: leaders } = await supabase.from('leaderboard').select('*').limit(50)
  const medals = ['🥇', '🥈', '🥉']

  return (
    <>
      <Navbar user={user} profile={profile} />
      <main className="min-h-screen pt-24 pb-12 px-6 bg-casino-black">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-3 mb-4">
              <div className="h-px w-12 bg-gradient-to-r from-transparent to-gold-500" />
              <span className="font-mono text-gold-500 tracking-[0.3em] text-xs uppercase">Hall of Fame</span>
              <div className="h-px w-12 bg-gradient-to-l from-transparent to-gold-500" />
            </div>
            <h1 className="font-display text-4xl font-bold text-white">Leaderboard</h1>
          </div>
          <div className="glass-panel overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/10">
                  {['Rank','Player','Balance','Total Won','Games','Win %'].map(h => (
                    <th key={h} className="text-left px-5 py-3 font-mono text-white/30 text-xs tracking-widest uppercase">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {(leaders as LeaderboardEntry[])?.map((entry, i) => {
                  const isCurrentUser = user?.id === entry.id
                  const rank = i + 1
                  return (
                    <tr key={entry.id} className={`border-b border-white/5 transition-colors ${isCurrentUser ? 'bg-gold-500/10' : 'hover:bg-white/3'}`}>
                      <td className="px-5 py-4 font-mono text-sm">
                        {rank <= 3 ? medals[rank - 1] : <span className="text-white/30">#{rank}</span>}
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-felt-light border border-gold-500/20 flex items-center justify-center text-white font-bold text-sm">
                            {entry.username.charAt(0).toUpperCase()}
                          </div>
                          <span className={`font-semibold text-sm ${isCurrentUser ? 'text-gold-400' : 'text-white'}`}>
                            {entry.username}{isCurrentUser && <span className="ml-2 text-xs text-gold-500/60">(you)</span>}
                          </span>
                        </div>
                      </td>
                      <td className="px-5 py-4 text-right font-mono font-bold text-gold-400 text-sm">{entry.balance.toLocaleString()}</td>
                      <td className="px-5 py-4 text-right font-mono text-emerald-400 text-sm">{entry.total_won.toLocaleString()}</td>
                      <td className="px-5 py-4 text-right font-mono text-white/40 text-sm">{entry.games_played}</td>
                      <td className="px-5 py-4 text-right font-mono text-sm text-white/60">{entry.win_rate}%</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
            {(!leaders || leaders.length === 0) && (
              <div className="text-center py-16 text-white/20 font-body">No players yet. Be the first!</div>
            )}
          </div>
        </div>
      </main>
    </>
  )
}