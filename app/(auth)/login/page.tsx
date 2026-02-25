'use client'
import { useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import toast from 'react-hot-toast'

export default function LoginPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const redirectTo = searchParams.get('redirectTo') ?? '/'
  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading]   = useState(false)

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    const supabase = createClient()
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) { toast.error(error.message); setLoading(false); return }
    toast.success('Welcome back!')
    router.push(redirectTo)
    router.refresh()
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-6 bg-casino-black">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_rgba(26,71,49,0.1)_0%,_transparent_70%)]" />
      <div className="relative w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/" className="font-display text-2xl text-gold-gradient font-bold">♛ Royal Casino</Link>
          <h1 className="font-display text-3xl text-white font-bold mt-4 mb-2">Welcome Back</h1>
          <p className="text-white/40 text-sm">Sign in to your account</p>
        </div>
        <div className="glass-panel p-8">
          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="block text-sm text-white/60 mb-2">Email</label>
              <input type="email" required value={email} onChange={e => setEmail(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white text-sm placeholder-white/20 focus:outline-none focus:border-gold-500/60 transition-all"
                placeholder="you@example.com" />
            </div>
            <div>
              <label className="block text-sm text-white/60 mb-2">Password</label>
              <input type="password" required value={password} onChange={e => setPassword(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white text-sm placeholder-white/20 focus:outline-none focus:border-gold-500/60 transition-all"
                placeholder="••••••••" />
            </div>
            <button type="submit" disabled={loading} className="btn-gold w-full py-3.5 rounded-lg font-display font-semibold tracking-wide">
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>
          <div className="gold-divider my-6" />
          <p className="text-center text-white/40 text-sm">
            No account?{' '}
            <Link href="/register" className="text-gold-500 hover:text-gold-400 font-semibold transition-colors">Create one free</Link>
          </p>
        </div>
      </div>
    </div>
  )
}