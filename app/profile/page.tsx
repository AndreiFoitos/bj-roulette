import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import Navbar from '@/components/layout/Navbar'

export default async function ProfilePage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login?redirectTo=/profile')
  const [{ data: profile }, { data: rounds }] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', user.id).single(),
    supabase.from('game_rounds').select('*').eq('user_id', user.id).order('created_at', { ascending: false }).limit(30),
  ])
  if (!profile) redirect('/login')
  const netProfit = (profile.total_won ?? 0) - (profile.total_wagered ?? 0)

  return (
    <>
      <Navbar user={user} profile={profile} />
      <main className="min-h-screen pt-24 pb-12 px-6 bg-casino-black">
        <div className="max-w-4xl mx-auto space-y-6">
          <div className="glass-panel p-6 flex flex-col sm:flex-row items-start sm:items-center gap-5">
            <div className="w-16 h-16 rounded-full bg-felt-light border-2 border-gold-500/40 flex items-center justify-center text-white font-display text-2xl font-bold">
              {profile.username.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1">
              <h1 className="font-display text-2xl text-white font-bold">{profile.username}</h1>
              <p className="text-white/40 font-mono text-sm mt-0.5">{profile.role} · Joined {new Date(profile.created_at).toLocaleDateString()}</p>
            </div>
            <div className="text-right">
              <p className="font-mono text-3xl font-bold text-gold-400">{profile.balance.toLocaleString()}</p>
              <p className="text-white/30 text-xs font-mono">chips</p>
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: 'Games Played',  value: profile.games_played?.toLocaleString() ?? '0', color: 'text-blue-400' },
              { label: 'Total Wagered', value: `${(profile.total_wagered ?? 0).toLocaleString()} chips`, color: 'text-purple-400' },
              { label: 'Total Won',     value: `${(profile.total_won ?? 0).toLocaleString()} chips`, color: 'text-gold-400' },
              { label: 'Net P&L',       value: `${netProfit > 0 ? '+' : ''}${netProfit.toLocaleString()} chips`, color: netProfit >= 0 ? 'text-emerald-400' : 'text-red-400' },
            ].map(s => (
              <div key={s.label} className="glass-panel p-4">
                <p className="text-white/30 text-xs uppercase tracking-widest mb-2">{s.label}</p>
                <p className={`font-mono text-lg font-bold ${s.color}`}>{s.value}</p>
              </div>
            ))}
          </div>

          <div className="glass-panel">
            <div className="px-5 py-4 border-b border-white/10">
              <h2 className="font-display text-white font-semibold">Game History</h2>
            </div>
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/5">
                  {['Game','Bet','Payout','Result','Outcome','Date'].map(h => (
                    <th key={h} className="text-left px-5 py-3 font-mono text-white/25 text-xs uppercase tracking-widest">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rounds?.map(r => (
                  <tr key={r.id} className="border-b border-white/5 hover:bg-white/3 transition-colors">
                    <td className="px-5 py-3">
                      <span className={`text-xs font-mono px-2 py-0.5 rounded ${r.game_type === 'blackjack' ? 'bg-blue-500/20 text-blue-400' : 'bg-purple-500/20 text-purple-400'}`}>{r.game_type}</span>
                    </td>
                    <td className="px-5 py-3 font-mono text-white/50 text-sm">{r.bet_amount.toLocaleString()}</td>
                    <td className="px-5 py-3 font-mono text-white/50 text-sm">{r.payout.toLocaleString()}</td>
                    <td className="px-5 py-3">
                      <span className={`font-mono text-sm font-bold ${r.net_result > 0 ? 'text-emerald-400' : r.net_result < 0 ? 'text-red-400' : 'text-white/40'}`}>
                        {r.net_result > 0 ? '+' : ''}{r.net_result.toLocaleString()}
                      </span>
                    </td>
                    <td className="px-5 py-3 font-mono text-xs capitalize text-white/40">{r.outcome}</td>
                    <td className="px-5 py-3 font-mono text-white/25 text-xs">{new Date(r.created_at).toLocaleDateString()}</td>
                  </tr>
                ))}
                {(!rounds || rounds.length === 0) && (
                  <tr><td colSpan={6} className="text-center py-12 text-white/20 text-sm">No rounds yet. Hit the tables!</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </>
  )
}