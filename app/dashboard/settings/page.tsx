'use client'
import { useState, useEffect } from 'react'
import { createClient } from '@/lib/supabase'
import { Check } from 'lucide-react'

export default function SettingsPage() {
  const [fullName, setFullName] = useState('')
  const [creatorSlug, setCreatorSlug] = useState('')
  const [bio, setBio] = useState('')
  const [loading, setLoading] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')
  const [plan, setPlan] = useState('free')

  useEffect(() => {
    async function load() {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      const { data } = await supabase.from('profiles').select('*').eq('id', user.id).single()
      if (data) {
        setFullName(data.full_name || '')
        setCreatorSlug(data.creator_slug || '')
        setBio(data.bio || '')
        setPlan(data.plan || 'free')
      }
    }
    load()
  }, [])

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')
    setSaved(false)
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { error } = await supabase.from('profiles').upsert({
      id: user.id,
      email: user.email,
      full_name: fullName,
      creator_slug: creatorSlug.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, ''),
      bio,
    })
    if (error) { setError(error.message) }
    else { setSaved(true); setTimeout(() => setSaved(false), 3000) }
    setLoading(false)
  }

  async function handleBillingPortal() {
    const res = await fetch('/api/stripe/portal', { method: 'POST' })
    const data = await res.json()
    if (data.url) window.location.href = data.url
  }

  return (
    <div className="min-h-screen bg-gray-50 ml-64 p-8">
      <div className="max-w-2xl">
        <h1 className="text-2xl font-bold text-gray-900 mb-8">Settings</h1>

        <form onSubmit={handleSave} className="space-y-6">
          {error && <div className="bg-red-50 text-red-600 text-sm p-3 rounded-lg">{error}</div>}

          <div className="bg-white rounded-2xl border border-gray-200 p-8 space-y-6">
            <h2 className="font-semibold text-gray-900 text-lg">Creator Profile</h2>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
              <input type="text" value={fullName} onChange={e => setFullName(e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-400"
                placeholder="Your name" />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Creator Slug</label>
              <div className="flex rounded-lg overflow-hidden border border-gray-200 focus-within:ring-2 focus-within:ring-amber-400">
                <span className="bg-gray-50 px-3 py-2 text-gray-500 text-sm border-r border-gray-200">henry.so/m/</span>
                <input type="text" value={creatorSlug} onChange={e => setCreatorSlug(e.target.value)}
                  className="flex-1 px-3 py-2 text-sm focus:outline-none"
                  placeholder="yourname" />
              </div>
              <p className="text-xs text-gray-400 mt-1">This is your public membership page URL</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Bio</label>
              <textarea value={bio} onChange={e => setBio(e.target.value)} rows={3}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-400 resize-none text-sm"
                placeholder="Tell your members about yourself..." />
            </div>
          </div>

          <button type="submit" disabled={loading}
            className="flex items-center gap-2 bg-gradient-to-r from-amber-500 to-orange-500 text-white px-6 py-3 rounded-lg font-semibold hover:from-amber-600 hover:to-orange-600 disabled:opacity-50 transition-all">
            {saved ? <><Check className="w-4 h-4" /> Saved!</> : loading ? 'Saving...' : 'Save changes'}
          </button>
        </form>

        {/* Plan */}
        <div className="bg-white rounded-2xl border border-gray-200 p-8 mt-6">
          <h2 className="font-semibold text-gray-900 text-lg mb-4">Billing</h2>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-700 font-medium capitalize">{plan} plan</p>
              <p className="text-sm text-gray-500 mt-1">
                {plan === 'free' ? 'Free forever · 5% platform fee' :
                 plan === 'pro' ? '$9/mo · 5% platform fee' :
                 '$29/mo · 5% platform fee'}
              </p>
            </div>
            <button onClick={handleBillingPortal}
              className="border border-gray-200 text-gray-700 px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors">
              Manage billing
            </button>
          </div>
          <div className="mt-4 pt-4 border-t border-gray-100 flex gap-3">
            {[
              { label: 'Pro', price: '$9/mo', plan: 'pro', features: '5 tiers' },
              { label: 'Growth', price: '$29/mo', plan: 'growth', features: 'Unlimited tiers' },
            ].map((p) => (
              <div key={p.plan} className={`flex-1 p-4 rounded-xl border ${plan === p.plan ? 'border-amber-400 bg-amber-50' : 'border-gray-200'}`}>
                <div className="font-semibold text-gray-900">{p.label}</div>
                <div className="text-sm text-amber-600 font-medium">{p.price}</div>
                <div className="text-xs text-gray-500 mt-1">{p.features}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
