import { createClient } from '@/lib/supabase'
import Link from 'next/link'

export default async function PostPage({ params }: { params: Promise<{ creatorSlug: string; postSlug: string }> }) {
  const { creatorSlug, postSlug } = await params
  const supabase = createClient()

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('creator_slug', creatorSlug)
    .single()

  const { data: post } = await supabase
    .from('posts')
    .select('*, membership_tiers(name, price_monthly)')
    .eq('user_id', profile?.id || '')
    .eq('slug', postSlug)
    .eq('is_published', true)
    .single()

  if (!post) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4">📄</div>
          <h1 className="text-2xl font-bold text-gray-900">Post not found</h1>
          <Link href={`/m/${creatorSlug}/posts`} className="text-amber-600 hover:underline mt-4 inline-block">← Back to posts</Link>
        </div>
      </div>
    )
  }

  const isGated = !!post.required_tier_id

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b px-8 py-4">
        <div className="max-w-3xl mx-auto flex items-center gap-4">
          <Link href={`/m/${creatorSlug}/posts`} className="text-gray-500 hover:text-gray-700 text-sm">← Posts</Link>
          {isGated && (
            <span className="bg-amber-100 text-amber-700 text-xs px-2 py-0.5 rounded-full">
              🔒 {post.membership_tiers?.name}
            </span>
          )}
        </div>
      </div>
      <div className="max-w-3xl mx-auto px-8 py-12">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">{post.title}</h1>
        <div className="text-gray-400 text-sm mb-8">{post.published_at ? new Date(post.published_at).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }) : ''}</div>
        {isGated ? (
          <div>
            <div className="prose max-w-none text-gray-700 mb-8">{post.content?.slice(0, 300)}...</div>
            <div className="bg-gradient-to-br from-amber-50 to-orange-50 border border-amber-200 rounded-2xl p-8 text-center">
              <div className="text-4xl mb-4">🔒</div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Members only</h2>
              <p className="text-gray-600 mb-6">This post is exclusive to <strong>{post.membership_tiers?.name}</strong> members (${post.membership_tiers?.price_monthly}/mo)</p>
              <Link href={`/m/${creatorSlug}`} className="bg-amber-500 hover:bg-amber-600 text-white px-6 py-3 rounded-xl font-semibold inline-block">
                Join to read →
              </Link>
            </div>
          </div>
        ) : (
          <div className="prose max-w-none text-gray-700 whitespace-pre-wrap">{post.content}</div>
        )}
      </div>
    </div>
  )
}
