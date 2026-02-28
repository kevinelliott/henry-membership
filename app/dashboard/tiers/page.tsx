export const dynamic = 'force-dynamic'
import { createClient } from '@/lib/supabase'
import Link from 'next/link'

export default async function TiersPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const { data: tiers } = await supabase
    .from('membership_tiers')
    .select('*')
    .eq('user_id', user?.id || '')
    .order('price_monthly')

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Membership Tiers</h1>
        <Link href="/dashboard/tiers/new" className="bg-amber-500 hover:bg-amber-600 text-white px-4 py-2 rounded-lg text-sm font-medium">
          + New Tier
        </Link>
      </div>
      {(!tiers || tiers.length === 0) ? (
        <div className="bg-white rounded-xl border border-dashed border-gray-300 p-16 text-center">
          <div className="text-5xl mb-4">🎯</div>
          <h2 className="text-xl font-semibold text-gray-700 mb-2">No tiers yet</h2>
          <p className="text-gray-400 mb-6">Create your first membership tier to start earning.</p>
          <Link href="/dashboard/tiers/new" className="bg-amber-500 hover:bg-amber-600 text-white px-6 py-2 rounded-lg">Create tier</Link>
        </div>
      ) : (
        <div className="grid gap-4">
          {tiers.map((tier: any) => (
            <div key={tier.id} className="bg-white rounded-xl border border-gray-200 p-6 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-gray-900 text-lg">{tier.name}</h3>
                <p className="text-gray-500 text-sm mt-1">{tier.description}</p>
                {tier.perks && <p className="text-xs text-gray-400 mt-1">{tier.perks.length} perks</p>}
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-amber-500">${tier.price_monthly}<span className="text-sm font-normal text-gray-400">/mo</span></div>
                <div className="text-sm text-gray-500 mt-1">{tier.member_count || 0} members</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
