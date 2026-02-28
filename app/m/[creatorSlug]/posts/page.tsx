import { createClient } from '@/lib/supabase'
import Link from 'next/link'

export default async function CreatorPostsPage({ params }: { params: Promise<{ creatorSlug: string }> }) {
  const { creatorSlug } = await params
  const supabase = createClient()

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('creator_slug', creatorSlug)
    .single()

  const { data: posts } = await supabase
    .from('posts')
    .select('*, membership_tiers(name, price_monthly)')
    .eq('user_id', profile?.id || '')
    .eq('is_published', true)
    .order('published_at', { ascending: false })

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-gradient-to-r from-amber-500 to-orange-500 text-white py-12 px-8">
        <div className="max-w-3xl mx-auto">
          <Link href={`/m/${creatorSlug}`} className="text-white/70 hover:text-white text-sm">← {profile?.full_name || creatorSlug}</Link>
          <h1 className="text-3xl font-bold mt-2">Posts</h1>
        </div>
      </div>
      <div className="max-w-3xl mx-auto px-8 py-12 space-y-6">
        {(!posts || posts.length === 0) ? (
          <div className="text-center text-gray-500 py-12">No posts yet.</div>
        ) : posts.map((post: any) => (
          <div key={post.id} className="bg-white rounded-xl border border-gray-200 p-6">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  {post.required_tier_id ? (
                    <span className="inline-flex items-center gap-1 bg-amber-100 text-amber-700 text-xs px-2 py-0.5 rounded-full">
                      🔒 {post.membership_tiers?.name}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 bg-green-100 text-green-700 text-xs px-2 py-0.5 rounded-full">
                      🌐 Free
                    </span>
                  )}
                  <span className="text-xs text-gray-400">{post.published_at ? new Date(post.published_at).toLocaleDateString() : ''}</span>
                </div>
                <h2 className="text-xl font-bold text-gray-900 mb-2">{post.title}</h2>
                {post.required_tier_id ? (
                  <p className="text-gray-500 text-sm line-clamp-2">{post.content?.slice(0, 120)}...</p>
                ) : (
                  <p className="text-gray-600 text-sm line-clamp-3">{post.content?.slice(0, 200)}</p>
                )}
              </div>
            </div>
            <div className="mt-4">
              {post.required_tier_id ? (
                <Link href={`/m/${creatorSlug}`} className="inline-block bg-amber-500 hover:bg-amber-600 text-white text-sm px-4 py-2 rounded-lg">
                  Join to read →
                </Link>
              ) : (
                <Link href={`/m/${creatorSlug}/posts/${post.slug}`} className="inline-block text-amber-600 hover:underline text-sm">
                  Read post →
                </Link>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
