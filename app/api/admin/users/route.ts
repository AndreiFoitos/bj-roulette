import { NextRequest, NextResponse } from 'next/server'
import { createClient, createAdminClient } from '@/lib/supabase/server'

async function verifyAdmin() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null
  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
  return profile?.role === 'admin' ? user : null
}

export async function GET(request: NextRequest) {
  const admin = await verifyAdmin()
  if (!admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const { searchParams } = new URL(request.url)
  const page   = parseInt(searchParams.get('page')  ?? '1')
  const limit  = parseInt(searchParams.get('limit') ?? '20')
  const search = searchParams.get('search') ?? ''
  const from = (page - 1) * limit, to = from + limit - 1
  const supabase = createAdminClient()
  let query = supabase.from('profiles').select('*', { count: 'exact' }).range(from, to).order('created_at', { ascending: false })
  if (search) query = query.ilike('username', `%${search}%`)
  const { data: users, count, error } = await query
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ users, count, page, limit })
}

export async function PATCH(request: NextRequest) {
  const admin = await verifyAdmin()
  if (!admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const { userId, updates } = await request.json()
  if (!userId) return NextResponse.json({ error: 'userId required' }, { status: 400 })
  const allowed: Record<string, unknown> = {}
  if ('role' in updates && ['user','admin'].includes(updates.role)) allowed.role = updates.role
  if ('balance' in updates && typeof updates.balance === 'number') allowed.balance = updates.balance
  const supabase = createAdminClient()
  const { data, error } = await supabase.from('profiles')
    .update({ ...allowed, updated_at: new Date().toISOString() }).eq('id', userId).select().single()
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json({ user: data })
}