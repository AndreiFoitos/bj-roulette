import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import RouletteGame from '@/components/roulette/RouletteGame'
import Navbar from '@/components/layout/Navbar'

export default async function RoulettePage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login?redirectTo=/roulette')
  const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single()
  if (!profile) redirect('/login')
  return (
    <>
      <Navbar user={user} profile={profile} />
      <RouletteGame initialBalance={profile.balance} />
    </>
  )
}