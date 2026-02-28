'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase'
import { Plus, X, ArrowLeft } from 'lucide-react'

export default function NewTierPage() {
  const router = useRouter()
  const [name, setName] = useState('')
  const [slug, setSlug] = useState('')
  const [price, setPrice] = useState('')
  const [description, setDescription] = useState('')
  const [perks, setPerks] = useState<string[]>([''])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  function addPerk() { setPerks([...perks, '']) }
  function removePerk(i: number) { setPerks(perks.filter((_, idx) => idx !== i)) }
  function updatePerk(i: number, val: string) { const p = [...perks]; p[i] = val; setPerks(p) }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { router.push('/login'); return }

    const { error } = await supabase.from('membership_tiers').insert({
      user_id: user.id,
      name,
      slug: slug || name.toLowerCase().replace(/\s+/g, '-'),
      price_monthly: parseFloat(price),
      description,
      perks: perks.filter(p => p.trim()),
    })
    if (error) { setError(error.message); setLoading(false) }
    else router.push('/dashboard/tiers')
  }

  return (
    <div className="min-h-screen bg-gray-50 ml-64 p-8">
      <div className="max-w-2xl">
        <Link href="/dashboard/tiers" className="flex items-center gap-2 text-gray-500 hover:text-gray-900 text-sm mb-6">
          <ArrowLeft className="w-4 h-4" /> Back to tiers
        </Link>
        <h1 className="text-2xl font-bold text-gray-900 mb-8">Create Membership Tier</h1>

        <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-gray-200 p-8 space-y-6">
          {error && <div className="bg-red-50 text-red-600 text-sm p-3 rounded-lg">{error}</div>}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Tier Name *</label>
              <input type="text" value={name} onChange={e => { setName(e.target.value); setSlug(e.target.value.toLowerCase().replace(/\s+/g, '-')) }} required
                className="w-full border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-400"
                placeholder="e.g. Premium, VIP" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Slug</label>
              <input type="text" value={slug} onChange={e => setSlug(e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-400"
                placeholder="premium" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Monthly Price (USD) *</label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">$</span>
              <input type="number" value={price} onChange={e => setPrice(e.target.value)} required min="1" step="0.01"
                className="w-full border border-gray-200 rounded-lg pl-7 pr-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-400"
                placeholder="9.00" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <textarea value={description} onChange={e => setDescription(e.target.value)} rows={3}
              className="w-full border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-400 resize-none"
              placeholder="What do members get at this tier?" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Perks</label>
            <div className="space-y-2">
              {perks.map((perk, i) => (
                <div key={i} className="flex gap-2">
                  <input type="text" value={perk} onChange={e => updatePerk(i, e.target.value)}
                    className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400"
                    placeholder={`Perk ${i + 1}...`} />
                  <button type="button" onClick={() => removePerk(i)} className="p-2 text-gray-400 hover:text-red-500 transition-colors">
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
              <button type="button" onClick={addPerk}
                className="flex items-center gap-2 text-sm text-amber-600 hover:text-amber-700 font-medium mt-1">
                <Plus className="w-4 h-4" /> Add perk
              </button>
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="submit" disabled={loading}
              className="flex-1 bg-gradient-to-r from-amber-500 to-orange-500 text-white py-3 rounded-lg font-semibold hover:from-amber-600 hover:to-orange-600 disabled:opacity-50 transition-all">
              {loading ? 'Creating...' : 'Create Tier'}
            </button>
            <Link href="/dashboard/tiers"
              className="px-6 py-3 border border-gray-200 rounded-lg text-gray-700 font-medium hover:bg-gray-50 transition-colors">
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </div>
  )
}
