import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import Navbar from '@/components/layout/Navbar'

export default async function HomePage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  let profile = null
  if (user) {
    const { data } = await supabase.from('profiles').select('*').eq('id', user.id).single()
    profile = data
  }

  return (
    <>
      <Navbar user={user} profile={profile} />
      <main className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_rgba(26,71,49,0.15)_0%,_transparent_70%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(212,175,55,0.05)_0%,_transparent_60%)]" />

        <div className="relative z-10 max-w-5xl mx-auto px-6 text-center">
          <div className="inline-flex items-center gap-3 mb-8">
            <div className="h-px w-12 bg-gradient-to-r from-transparent to-gold-500" />
            <span className="font-mono text-gold-500 tracking-[0.3em] text-xs uppercase">Est. 2024</span>
            <div className="h-px w-12 bg-gradient-to-l from-transparent to-gold-500" />
          </div>

          <h1 className="font-display text-7xl md:text-9xl font-bold leading-none mb-6">
            <span className="block text-white">Royal</span>
            <span className="block text-gold-gradient">Casino</span>
          </h1>

          <p className="font-body text-white/50 text-lg max-w-lg mx-auto mb-12 leading-relaxed">
            A premium virtual casino. Play Blackjack and Roulette with professional-grade rules.
          </p>

          {user ? (
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/blackjack" className="btn-gold px-10 py-4 rounded-lg text-lg font-display font-semibold">♠ Blackjack</Link>
              <Link href="/roulette" className="btn-outline-gold px-10 py-4 rounded-lg text-lg font-display font-semibold">◉ Roulette</Link>
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/register" className="btn-gold px-10 py-4 rounded-lg text-lg font-display font-semibold">Start Playing Free</Link>
              <Link href="/login"    className="btn-outline-gold px-10 py-4 rounded-lg text-lg font-display font-semibold">Sign In</Link>
            </div>
          )}

          <div className="mt-20 grid grid-cols-1 sm:grid-cols-3 gap-6">
            {[
              { icon: '♠', title: 'Professional Blackjack', desc: '6-deck shoe · 2/3 penetration · Split, Double, Surrender' },
              { icon: '◉', title: 'European Roulette',      desc: 'All standard bets · 35+ bet types · Animated wheel' },
              { icon: '◈', title: 'Live Leaderboards',      desc: 'Compete globally for the top chip balance' },
            ].map(f => (
              <div key={f.title} className="glass-panel p-6 text-left">
                <div className="text-3xl text-gold-500 mb-3">{f.icon}</div>
                <h3 className="font-display text-lg font-semibold text-white mb-2">{f.title}</h3>
                <p className="font-body text-white/40 text-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </main>
    </>
  )
}