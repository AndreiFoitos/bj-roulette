import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import BlackjackGame from '@/components/blackjack/BlackjackGame'
import Navbar from '@/components/layout/Navbar'

export default async function BlackjackPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login?redirectTo=/blackjack')
  const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single()
  if (!profile) redirect('/login')
  return (
    <>
      <Navbar user={user} profile={profile} />
      <BlackjackGame initialBalance={profile.balance} />
    </>
  )
}