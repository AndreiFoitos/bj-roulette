'use client'
import { useState, useEffect } from 'react'
import toast from 'react-hot-toast'
import type { Profile } from '@/types'

export default function AdminUsersPage() {
  const [users, setUsers]         = useState<Profile[]>([])
  const [search, setSearch]       = useState('')
  const [loading, setLoading]     = useState(false)
  const [editUser, setEditUser]   = useState<Profile | null>(null)
  const [editBalance, setEditBalance] = useState(0)
  const [editRole, setEditRole]   = useState<'user' | 'admin'>('user')

  const fetchUsers = async () => {
    setLoading(true)
    const res  = await fetch(`/api/admin/users?search=${search}`)
    const data = await res.json()
    if (data.error) { toast.error(data.error); setLoading(false); return }
    setUsers(data.users ?? [])
    setLoading(false)
  }

  useEffect(() => { fetchUsers() }, [search])

  const openEdit = (user: Profile) => { setEditUser(user); setEditBalance(user.balance); setEditRole(user.role) }

  const saveEdit = async () => {
    if (!editUser) return
    const res  = await fetch('/api/admin/users', {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId: editUser.id, updates: { balance: editBalance, role: editRole } }),
    })
    const data = await res.json()
    if (data.error) { toast.error(data.error); return }
    toast.success('User updated')
    setEditUser(null)
    fetchUsers()
  }

  return (
    <div className="min-h-screen bg-casino-black pt-24 pb-12 px-6">
      <div className="max-w-5xl mx-auto">
        <h1 className="font-display text-2xl text-white font-bold mb-6">User Management</h1>
        <input type="text" placeholder="Search by username..." value={search} onChange={e => setSearch(e.target.value)}
          className="w-full mb-6 bg-white/5 border border-white/10 rounded-lg px-4 py-3 text-white text-sm placeholder-white/20 focus:outline-none focus:border-gold-500/60 transition-all" />
        <div className="glass-panel overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/10">
                {['Username','Role','Balance','Games','Joined','Actions'].map(h => (
                  <th key={h} className="text-left px-5 py-3 font-mono text-white/30 text-xs uppercase tracking-widest">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={6} className="text-center py-12 text-white/20 font-mono text-sm">Loading...</td></tr>
              ) : users.map(user => (
                <tr key={user.id} className="border-b border-white/5 hover:bg-white/3 transition-colors">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-felt-light flex items-center justify-center text-white text-xs font-bold">{user.username.charAt(0).toUpperCase()}</div>
                      <span className="text-white text-sm">{user.username}</span>
                    </div>
                  </td>
                  <td className="px-5 py-3">
                    <span className={`text-xs font-mono px-2 py-0.5 rounded-full ${user.role === 'admin' ? 'bg-gold-500/20 text-gold-400 border border-gold-500/30' : 'bg-white/5 text-white/40'}`}>{user.role}</span>
                  </td>
                  <td className="px-5 py-3 font-mono text-gold-400 text-sm">{user.balance.toLocaleString()}</td>
                  <td className="px-5 py-3 font-mono text-white/40 text-sm">{user.games_played}</td>
                  <td className="px-5 py-3 font-mono text-white/30 text-xs">{new Date(user.created_at).toLocaleDateString()}</td>
                  <td className="px-5 py-3">
                    <button onClick={() => openEdit(user)} className="text-gold-500 hover:text-gold-400 text-xs font-mono transition-colors">Edit</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {editUser && (
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-6">
            <div className="glass-panel p-6 w-full max-w-sm space-y-5">
              <h2 className="font-display text-white text-xl font-bold">Edit: {editUser.username}</h2>
              <div>
                <label className="block text-white/50 text-sm mb-2">Balance</label>
                <input type="number" value={editBalance} onChange={e => setEditBalance(parseInt(e.target.value))}
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white font-mono focus:outline-none focus:border-gold-500/60 transition-all" />
              </div>
              <div>
                <label className="block text-white/50 text-sm mb-2">Role</label>
                <select value={editRole} onChange={e => setEditRole(e.target.value as 'user' | 'admin')}
                  className="w-full bg-white/5 border border-white/10 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:border-gold-500/60 transition-all">
                  <option value="user">User</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              <div className="flex gap-3 pt-2">
                <button onClick={saveEdit} className="btn-gold flex-1 py-2.5 rounded-lg font-semibold">Save</button>
                <button onClick={() => setEditUser(null)} className="btn-outline-gold flex-1 py-2.5 rounded-lg font-semibold">Cancel</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}