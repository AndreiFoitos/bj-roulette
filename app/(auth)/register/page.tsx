'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import toast from 'react-hot-toast'

export default function RegisterPage() {
  const router = useRouter()
  const [username, setUsername] = useState('')
  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading]   = useState(false)

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    if (password.length < 6) { toast.error('Password must be at least 6 characters'); return }
    setLoading(true)
    const supabase = createClient()
    const { error } = await supabase.auth.signUp({
      email, password,
      options: { data: { username }, emailRedirectTo: `${window.location.origin}/auth/callback` },
    })
    if (error) { toast.error(error.message); setLoading(false); return }
    toast.success('Account created! You start with 1,000 chips 🎰')
    router.push('/')
    router.refresh()
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-6 bg-casino-black">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_rgba(26,71,49,0.1)_0%,_transparent_70%)]" />
      <div className="relative w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/" className="font-display text-2xl text-gold-gradient font-bold">♛ Royal Casino</Link>
          <h1 className="font-display text-3xl text-white font-bold mt-4 mb-2">Join the Table</h1>
          <p className="text-white/40 text-sm">Start with 1,000 complimentary chips</p>
        </div>
        <div className="glass-panel p-8">
          <form onSubmit={handleRegister} className="space-y-5">
            <div>
              <label className="block text-sm text-white/60 mb-2">Username</label>
              <input type="text" required minLength={3} maxLength={20} value={username} onChange={e => setUsername(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white text-sm placeholder-white/20 focus:outline-none focus:border-gold-500/60 transition-all"
                placeholder="HighRoller" />
            </div>
            <div>
              <label className="block text-sm text-white/60 mb-2">Email</label>
              <input type="email" required value={email} onChange={e => setEmail(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white text-sm placeholder-white/20 focus:outline-none focus:border-gold-500/60 transition-all"
                placeholder="you@example.com" />
            </div>
            <div>
              <label className="block text-sm text-white/60 mb-2">Password</label>
              <input type="password" required minLength={6} value={password} onChange={e => setPassword(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white text-sm placeholder-white/20 focus:outline-none focus:border-gold-500/60 transition-all"
                placeholder="Min. 6 characters" />
            </div>
            <button type="submit" disabled={loading} className="btn-gold w-full py-3.5 rounded-lg font-display font-semibold tracking-wide">
              {loading ? 'Creating account...' : "Create Account — It's Free"}
            </button>
          </form>
          <div className="gold-divider my-6" />
          <p className="text-center text-white/40 text-sm">
            Already have an account?{' '}
            <Link href="/login" className="text-gold-500 hover:text-gold-400 font-semibold transition-colors">Sign In</Link>
          </p>
        </div>
        <p className="text-center text-white/20 text-xs mt-4">Virtual chips only. No real money.</p>
      </div>
    </div>
  )
}