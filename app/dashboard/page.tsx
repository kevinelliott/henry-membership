export const dynamic = 'force-dynamic'
import { createClient } from '@/lib/supabase'
import Link from 'next/link'

export default async function DashboardPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user?.id || '')
    .single()

  const { data: memberships } = await supabase
    .from('memberships')
    .select('*, membership_tiers(price_monthly)')
    .eq('creator_id', user?.id || '')

  const activeMembers = memberships?.filter(m => m.status === 'active') || []
  const cancelledMembers = memberships?.filter(m => m.status === 'cancelled') || []
  const mrr = activeMembers.reduce((sum, m) => sum + (m.membership_tiers?.price_monthly || 0), 0)

  const { data: tiers } = await supabase
    .from('membership_tiers')
    .select('*')
    .eq('user_id', user?.id || '')

  const { data: posts } = await supabase
    .from('posts')
    .select('id')
    .eq('user_id', user?.id || '')

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Good day, {profile?.full_name || user?.email?.split('@')[0]} 👋</h1>
          <p className="text-gray-500 text-sm mt-1">Here's how your membership business is doing</p>
        </div>
        {profile?.creator_slug && (
          <Link href={`/m/${profile.creator_slug}`} target="_blank"
            className="text-sm text-amber-600 hover:underline border border-amber-300 px-3 py-1.5 rounded-lg">
            View your page →
          </Link>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="text-sm text-gray-500 mb-1">Monthly Revenue</div>
          <div className="text-3xl font-bold text-amber-500">${mrr.toFixed(0)}</div>
          <div className="text-xs text-gray-400 mt-1">MRR</div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="text-sm text-gray-500 mb-1">Active Members</div>
          <div className="text-3xl font-bold text-gray-900">{activeMembers.length}</div>
          <div className="text-xs text-green-500 mt-1">paying subscribers</div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="text-sm text-gray-500 mb-1">Churn</div>
          <div className="text-3xl font-bold text-gray-900">{cancelledMembers.length}</div>
          <div className="text-xs text-gray-400 mt-1">cancelled this month</div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="text-sm text-gray-500 mb-1">Content</div>
          <div className="text-3xl font-bold text-gray-900">{posts?.length || 0}</div>
          <div className="text-xs text-gray-400 mt-1">posts published</div>
        </div>
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="font-semibold text-gray-900 mb-4">Quick Actions</h2>
          <div className="space-y-3">
            <Link href="/dashboard/tiers/new" className="flex items-center gap-3 text-sm text-gray-700 hover:text-amber-600">
              <span className="w-8 h-8 bg-amber-100 rounded-lg flex items-center justify-center">🎯</span>
              Create membership tier
            </Link>
            <Link href="/dashboard/posts/new" className="flex items-center gap-3 text-sm text-gray-700 hover:text-amber-600">
              <span className="w-8 h-8 bg-amber-100 rounded-lg flex items-center justify-center">📝</span>
              Write a new post
            </Link>
            <Link href="/dashboard/settings" className="flex items-center gap-3 text-sm text-gray-700 hover:text-amber-600">
              <span className="w-8 h-8 bg-amber-100 rounded-lg flex items-center justify-center">⚙️</span>
              Update your profile
            </Link>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-gray-200 p-6 md:col-span-2">
          <h2 className="font-semibold text-gray-900 mb-4">Your Tiers ({tiers?.length || 0})</h2>
          {(!tiers || tiers.length === 0) ? (
            <div className="text-gray-400 text-sm">
              No tiers yet. <Link href="/dashboard/tiers/new" className="text-amber-600 hover:underline">Create your first tier →</Link>
            </div>
          ) : (
            <div className="space-y-3">
              {tiers.map((tier: any) => (
                <div key={tier.id} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                  <span className="font-medium text-gray-800">{tier.name}</span>
                  <div className="flex items-center gap-4">
                    <span className="text-sm text-gray-500">{tier.member_count || 0} members</span>
                    <span className="font-semibold text-amber-600">${tier.price_monthly}/mo</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
