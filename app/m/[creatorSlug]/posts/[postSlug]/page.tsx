import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { Lock, ArrowLeft } from 'lucide-react'

export const dynamic = 'force-dynamic'

export default async function PostPage({ params }: { params: Promise<{ creatorSlug: string; postSlug: string }> }) {
  const { creatorSlug, postSlug } = await params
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

  const { data: post } = await supabase
    .from('posts')
    .select('*, membership_tiers(name, slug, price_monthly)')
    .eq('user_id', profile.id)
    .eq('slug', postSlug)
    .eq('is_published', true)
    .single()

  if (!post) notFound()

  const isGated = !!post.required_tier_id
  const previewText = post.content?.substring(0, 300)

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <div className="border-b border-gray-100 bg-white px-4 py-4">
        <div className="max-w-2xl mx-auto">
          <Link href={`/m/${creatorSlug}`} className="flex items-center gap-2 text-gray-500 hover:text-gray-900 text-sm">
            <ArrowLeft className="w-4 h-4" /> {profile.full_name || creatorSlug}
          </Link>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-12">
        {/* Post meta */}
        <div className="mb-8">
          {isGated && (
            <div className="flex items-center gap-2 mb-4">
              <Lock className="w-4 h-4 text-amber-500" />
              <span className="text-sm text-amber-700 font-medium">{post.membership_tiers?.name} members only</span>
            </div>
          )}
          <h1 className="text-3xl font-bold text-gray-900 mb-3">{post.title}</h1>
          <p className="text-sm text-gray-400">
            {post.published_at ? new Date(post.published_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : ''}
            {' · '}by {profile.full_name || creatorSlug}
          </p>
        </div>

        {/* Content */}
        {isGated ? (
          <div>
            {/* Preview */}
            <div className="text-gray-700 leading-relaxed mb-6 text-lg">
              {previewText}...
            </div>

            {/* Paywall */}
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-b from-transparent to-white pointer-events-none" style={{ top: '-60px' }} />
              <div className="bg-gradient-to-b from-amber-50 to-orange-50 border-2 border-amber-200 rounded-2xl p-8 text-center">
                <Lock className="w-10 h-10 text-amber-400 mx-auto mb-4" />
                <h2 className="text-xl font-bold text-gray-900 mb-2">This post is for members only</h2>
                <p className="text-gray-600 mb-6">
                  Subscribe to the <strong>{post.membership_tiers?.name}</strong> tier for ${post.membership_tiers?.price_monthly}/mo to read this and all gated content.
                </p>
                <form action="/api/stripe/checkout" method="POST">
                  <input type="hidden" name="tierSlug" value={post.membership_tiers?.slug} />
                  <input type="hidden" name="creatorSlug" value={creatorSlug} />
                  <button type="submit"
                    className="w-full bg-gradient-to-r from-amber-500 to-orange-500 text-white py-3 rounded-xl font-semibold hover:from-amber-600 hover:to-orange-600 transition-all">
                    Subscribe for ${post.membership_tiers?.price_monthly}/mo
                  </button>
                </form>
                <p className="text-xs text-gray-400 mt-3">Cancel anytime · Secure payment by Stripe</p>
              </div>
            </div>
          </div>
        ) : (
          <div className="prose prose-gray max-w-none text-lg leading-relaxed text-gray-700 whitespace-pre-wrap">
            {post.content}
          </div>
        )}
      </div>
    </div>
  )
}
