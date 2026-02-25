'use client'
import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import type { Profile } from '@/types'
import type { User } from '@supabase/supabase-js'

interface NavbarProps { user: User | null; profile: Profile | null }

export default function Navbar({ user, profile }: NavbarProps) {
  const router = useRouter()
  const [menuOpen, setMenuOpen] = useState(false)

  const handleSignOut = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/')
    router.refresh()
  }

  return (
    <nav className="fixed top-0 inset-x-0 z-50 border-b border-white/5 bg-casino-black/80 backdrop-blur-lg">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link href="/" className="font-display text-xl font-bold text-gold-gradient">♛ Royal Casino</Link>
        <div className="hidden md:flex items-center gap-6">
          <Link href="/blackjack"   className="text-white/60 hover:text-white text-sm transition-colors">♠ Blackjack</Link>
          <Link href="/roulette"    className="text-white/60 hover:text-white text-sm transition-colors">◉ Roulette</Link>
          <Link href="/leaderboard" className="text-white/60 hover:text-white text-sm transition-colors">◈ Leaderboard</Link>
          {profile?.role === 'admin' && (
            <Link href="/admin" className="text-gold-500 hover:text-gold-400 text-sm transition-colors">⚙ Admin</Link>
          )}
        </div>
        <div className="flex items-center gap-4">
          {user && profile ? (
            <>
              <div className="hidden sm:flex items-center gap-2 bg-felt/30 border border-felt-light/40 rounded-lg px-3 py-1.5">
                <span className="text-gold-500 text-xs">●</span>
                <span className="font-mono text-white text-sm">{profile.balance.toLocaleString()} chips</span>
              </div>
              <div className="relative">
                <button onClick={() => setMenuOpen(v => !v)}
                  className="w-9 h-9 rounded-full bg-felt-light border border-gold-500/30 flex items-center justify-center text-white font-bold text-sm hover:border-gold-500 transition-colors">
                  {profile.username.charAt(0).toUpperCase()}
                </button>
                {menuOpen && (
                  <div className="absolute right-0 top-12 w-48 bg-casino-card border border-casino-border rounded-xl shadow-card py-1 z-50">
                    <div className="px-3 py-2 border-b border-casino-border">
                      <p className="text-white text-sm font-semibold">{profile.username}</p>
                      <p className="text-white/40 text-xs">{profile.role}</p>
                    </div>
                    <Link href="/profile" className="block px-3 py-2 text-sm text-white/70 hover:text-white hover:bg-white/5 transition-colors" onClick={() => setMenuOpen(false)}>
                      Profile &amp; History
                    </Link>
                    <button onClick={handleSignOut} className="w-full text-left px-3 py-2 text-sm text-red-400 hover:text-red-300 hover:bg-white/5 transition-colors">
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="flex items-center gap-3">
              <Link href="/login"    className="btn-outline-gold px-4 py-2 rounded-lg text-sm font-semibold">Sign In</Link>
              <Link href="/register" className="btn-gold px-4 py-2 rounded-lg text-sm font-semibold">Play Free</Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  )
}