import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { Check, Lock, ArrowLeft } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default async function TierDetailPage({ params }: { params: Promise<{ creatorSlug: string; tierSlug: string }> }) {
  const { creatorSlug, tierSlug } = await params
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

  const { data: tier } = await supabase
    .from('membership_tiers')
    .select('*')
    .eq('user_id', profile.id)
    .eq('slug', tierSlug)
    .single()

  if (!tier) notFound()

  const { data: posts } = await supabase
    .from('posts')
    .select('id, title, slug, published_at, content')
    .eq('user_id', profile.id)
    .eq('required_tier_id', tier.id)
    .eq('is_published', true)
    .order('published_at', { ascending: false })
    .limit(10)

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-gradient-to-r from-amber-500 to-orange-600 text-white py-12 px-4">
        <div className="max-w-2xl mx-auto">
          <Link href={`/m/${creatorSlug}`} className="flex items-center gap-2 text-amber-100 hover:text-white text-sm mb-6">
            <ArrowLeft className="w-4 h-4" /> Back to {profile.full_name || creatorSlug}
          </Link>
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-3xl font-bold">{tier.name}</h1>
              {tier.description && <p className="text-amber-100 mt-2">{tier.description}</p>}
            </div>
            <div className="text-right">
              <div className="text-4xl font-bold">${tier.price_monthly}</div>
              <div className="text-amber-100 text-sm">per month</div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-12">
        {/* Perks */}
        {tier.perks && tier.perks.length > 0 && (
          <div className="bg-white rounded-2xl border border-gray-200 p-6 mb-8">
            <h2 className="font-semibold text-gray-900 mb-4">What you get</h2>
            <ul className="space-y-3">
              {tier.perks.map((perk: string, i: number) => (
                <li key={i} className="flex items-center gap-3 text-gray-700">
                  <Check className="w-5 h-5 text-amber-500 flex-shrink-0" />{perk}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* CTA */}
        <form action="/api/stripe/checkout" method="POST" className="mb-10">
          <input type="hidden" name="tierSlug" value={tierSlug} />
          <input type="hidden" name="creatorSlug" value={creatorSlug} />
          <button type="submit"
            className="w-full bg-gradient-to-r from-amber-500 to-orange-500 text-white py-4 rounded-xl font-semibold text-lg hover:from-amber-600 hover:to-orange-600 transition-all shadow-lg">
            Join {tier.name} for ${tier.price_monthly}/mo
          </button>
        </form>

        {/* Gated posts preview */}
        {posts && posts.length > 0 && (
          <div>
            <h2 className="text-xl font-bold text-gray-900 mb-4">Posts in this tier</h2>
            <div className="space-y-3">
              {posts.map((post: any) => (
                <div key={post.id} className="bg-white rounded-xl border border-gray-200 p-5 flex items-center gap-4">
                  <Lock className="w-5 h-5 text-amber-400 flex-shrink-0" />
                  <div className="flex-1">
                    <h3 className="font-medium text-gray-900">{post.title}</h3>
                    <p className="text-sm text-gray-400 mt-0.5">
                      {post.published_at ? new Date(post.published_at).toLocaleDateString() : ''}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
