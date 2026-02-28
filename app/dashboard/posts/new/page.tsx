'use client'
import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase'
import { ArrowLeft } from 'lucide-react'

export default function NewPostPage() {
  const router = useRouter()
  const [title, setTitle] = useState('')
  const [slug, setSlug] = useState('')
  const [content, setContent] = useState('')
  const [requiredTierId, setRequiredTierId] = useState('')
  const [publishNow, setPublishNow] = useState(true)
  const [tiers, setTiers] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    async function loadTiers() {
      const supabase = createClient()
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return
      const { data } = await supabase.from('membership_tiers').select('*').eq('user_id', user.id)
      setTiers(data || [])
    }
    loadTiers()
  }, [])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) { router.push('/login'); return }

    const { error } = await supabase.from('posts').insert({
      user_id: user.id,
      title,
      slug: slug || title.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, ''),
      content,
      required_tier_id: requiredTierId || null,
      is_published: publishNow,
      published_at: publishNow ? new Date().toISOString() : null,
    })
    if (error) { setError(error.message); setLoading(false) }
    else router.push('/dashboard/posts')
  }

  return (
    <div className="min-h-screen bg-gray-50 ml-64 p-8">
      <div className="max-w-3xl">
        <Link href="/dashboard/posts" className="flex items-center gap-2 text-gray-500 hover:text-gray-900 text-sm mb-6">
          <ArrowLeft className="w-4 h-4" /> Back to posts
        </Link>
        <h1 className="text-2xl font-bold text-gray-900 mb-8">Write Post</h1>

        <form onSubmit={handleSubmit} className="space-y-6">
          {error && <div className="bg-red-50 text-red-600 text-sm p-3 rounded-lg">{error}</div>}

          <div className="bg-white rounded-2xl border border-gray-200 p-8 space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Title *</label>
              <input type="text" value={title} onChange={e => { setTitle(e.target.value); setSlug(e.target.value.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')) }} required
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-lg font-medium focus:outline-none focus:ring-2 focus:ring-amber-400"
                placeholder="Your post title..." />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Slug</label>
              <input type="text" value={slug} onChange={e => setSlug(e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-amber-400"
                placeholder="your-post-title" />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Content *</label>
              <textarea value={content} onChange={e => setContent(e.target.value)} required rows={16}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-amber-400 resize-none font-mono text-sm"
                placeholder="Write your content here..." />
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-gray-200 p-6 space-y-4">
            <h3 className="font-semibold text-gray-900">Publishing options</h3>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Required membership tier</label>
              <select value={requiredTierId} onChange={e => setRequiredTierId(e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400">
                <option value="">Free (anyone can read)</option>
                {tiers.map((t: any) => (
                  <option key={t.id} value={t.id}>{t.name} (${t.price_monthly}/mo)</option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-3">
              <input type="checkbox" id="publishNow" checked={publishNow} onChange={e => setPublishNow(e.target.checked)}
                className="w-4 h-4 text-amber-500 rounded border-gray-300 focus:ring-amber-400" />
              <label htmlFor="publishNow" className="text-sm font-medium text-gray-700">Publish immediately</label>
            </div>
          </div>

          <div className="flex gap-3">
            <button type="submit" disabled={loading}
              className="flex-1 bg-gradient-to-r from-amber-500 to-orange-500 text-white py-3 rounded-lg font-semibold hover:from-amber-600 hover:to-orange-600 disabled:opacity-50 transition-all">
              {loading ? 'Saving...' : publishNow ? 'Publish Post' : 'Save as Draft'}
            </button>
            <Link href="/dashboard/posts"
              className="px-6 py-3 border border-gray-200 rounded-lg text-gray-700 font-medium hover:bg-gray-50 transition-colors">
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </div>
  )
}
