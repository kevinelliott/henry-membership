import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { Check, Star, Users } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default async function CreatorPage({ params }: { params: Promise<{ creatorSlug: string }> }) {
  const { creatorSlug } = await params
  const cookieStore = await cookies()
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co',
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder-key',
    { cookies: { getAll() { return cookieStore.getAll() }, setAll(s) { s.forEach(({ name, value, options }) => cookieStore.set(name, value, options)) } } }
  )

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('creator_slug', creatorSlug)
    .single()

  if (!profile) notFound()

  const [tiersRes, postsRes] = await Promise.all([
    supabase.from('membership_tiers').select('*').eq('user_id', profile.id).order('price_monthly'),
    supabase.from('posts').select('id, title, slug, required_tier_id, published_at, content').eq('user_id', profile.id).eq('is_published', true).order('published_at', { ascending: false }).limit(5),
  ])

  const tiers = tiersRes.data || []
  const posts = postsRes.data || []

  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-50 to-white">
      {/* Header */}
      <div className="bg-gradient-to-r from-amber-500 to-orange-600 text-white py-20 px-4">
        <div className="max-w-3xl mx-auto text-center">
          <div className="w-24 h-24 rounded-full bg-white/20 backdrop-blur flex items-center justify-center mx-auto mb-6 text-4xl font-bold">
            {profile.full_name?.[0] || creatorSlug[0].toUpperCase()}
          </div>
          <h1 className="text-4xl font-bold mb-3">{profile.full_name || creatorSlug}</h1>
          {profile.bio && <p className="text-lg text-amber-100 max-w-xl mx-auto">{profile.bio}</p>}
          <div className="flex items-center justify-center gap-6 mt-6 text-amber-100 text-sm">
            <span className="flex items-center gap-1.5"><Users className="w-4 h-4" /> {tiers.reduce((s: number, t: any) => s + (t.member_count || 0), 0)} members</span>
            <span className="flex items-center gap-1.5"><Star className="w-4 h-4" /> {tiers.length} tiers</span>
          </div>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-16">
        {/* Tiers */}
        <h2 className="text-2xl font-bold text-gray-900 mb-8 text-center">Choose your membership</h2>
        <div className="grid md:grid-cols-2 gap-6 mb-16">
          {tiers.map((tier: any, i: number) => (
            <div key={tier.id}
              className={`rounded-2xl border-2 p-6 ${i === 0 ? 'border-amber-400 bg-gradient-to-b from-amber-50 to-orange-50' : 'border-gray-200 bg-white'}`}>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold text-gray-900">{tier.name}</h3>
                <div className="text-right">
                  <span className="text-2xl font-bold text-amber-600">${tier.price_monthly}</span>
                  <span className="text-gray-400 text-sm">/mo</span>
                </div>
              </div>
              {tier.description && <p className="text-gray-600 text-sm mb-4">{tier.description}</p>}
              {tier.perks && tier.perks.length > 0 && (
                <ul className="space-y-2 mb-6">
                  {tier.perks.map((perk: string, j: number) => (
                    <li key={j} className="flex items-center gap-2 text-sm text-gray-700">
                      <Check className="w-4 h-4 text-amber-500 flex-shrink-0" />{perk}
                    </li>
                  ))}
                </ul>
              )}
              <form action="/api/stripe/checkout" method="POST">
                <input type="hidden" name="tierSlug" value={tier.slug} />
                <input type="hidden" name="creatorSlug" value={creatorSlug} />
                <button type="submit"
                  className={`w-full py-3 rounded-xl font-semibold transition-all ${
                    i === 0
                      ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-white hover:from-amber-600 hover:to-orange-600'
                      : 'border-2 border-amber-400 text-amber-700 hover:bg-amber-50'
                  }`}>
                  Join for ${tier.price_monthly}/mo
                </button>
              </form>
            </div>
          ))}
        </div>

        {/* Recent posts preview */}
        {posts.length > 0 && (
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Recent posts</h2>
            <div className="space-y-4">
              {posts.map((post: any) => (
                <Link key={post.id} href={`/m/${creatorSlug}/posts/${post.slug}`}
                  className="block bg-white rounded-xl border border-gray-200 p-6 hover:border-amber-200 hover:shadow-sm transition-all">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900 mb-2">{post.title}</h3>
                      <p className="text-sm text-gray-500 line-clamp-2">
                        {post.required_tier_id
                          ? '🔒 Members only — subscribe to read'
                          : post.content?.substring(0, 150) + '...'}
                      </p>
                    </div>
                    <div className="text-xs text-gray-400 whitespace-nowrap mt-1">
                      {post.published_at ? new Date(post.published_at).toLocaleDateString() : ''}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
