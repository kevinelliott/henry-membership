import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

async function getSupabase() {
  const cookieStore = await cookies()
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co',
    process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder',
    { cookies: { getAll: () => cookieStore.getAll(), setAll: () => {} } }
  )
}

export async function GET() {
  return NextResponse.json({
    name: 'henry-membership-mcp',
    version: '1.0.0',
    tools: [
      { name: 'list_members', description: 'List all members for a creator', inputSchema: { type: 'object', properties: { creator_id: { type: 'string' } }, required: ['creator_id'] } },
      { name: 'get_stats', description: 'Get MRR and membership stats', inputSchema: { type: 'object', properties: { creator_id: { type: 'string' } }, required: ['creator_id'] } },
      { name: 'list_tiers', description: 'List membership tiers', inputSchema: { type: 'object', properties: { creator_id: { type: 'string' } }, required: ['creator_id'] } },
      { name: 'create_post', description: 'Create a new post', inputSchema: { type: 'object', properties: { user_id: { type: 'string' }, title: { type: 'string' }, content: { type: 'string' }, slug: { type: 'string' }, required_tier_id: { type: 'string' } }, required: ['user_id', 'title', 'content', 'slug'] } },
    ],
  })
}

export async function POST(request: NextRequest) {
  const body = await request.json()
  const { tool, params } = body
  const supabase = await getSupabase()

  switch (tool) {
    case 'list_members': {
      const { data } = await supabase.from('memberships')
        .select('*, membership_tiers(name, price_monthly)')
        .eq('creator_id', params.creator_id)
      return NextResponse.json({ result: data })
    }
    case 'get_stats': {
      const { data: memberships } = await supabase.from('memberships')
        .select('*, membership_tiers(price_monthly)')
        .eq('creator_id', params.creator_id)
      const active = memberships?.filter(m => m.status === 'active') || []
      const cancelled = memberships?.filter(m => m.status === 'cancelled') || []
      const mrr = active.reduce((sum: number, m: any) => sum + (m.membership_tiers?.price_monthly || 0), 0)
      return NextResponse.json({ result: { active_members: active.length, churn: cancelled.length, mrr } })
    }
    case 'list_tiers': {
      const { data } = await supabase.from('membership_tiers')
        .select('*')
        .eq('user_id', params.creator_id)
      return NextResponse.json({ result: data })
    }
    case 'create_post': {
      const { data, error } = await supabase.from('posts').insert({
        user_id: params.user_id,
        title: params.title,
        content: params.content,
        slug: params.slug,
        required_tier_id: params.required_tier_id || null,
        is_published: true,
        published_at: new Date().toISOString(),
      }).select().single()
      if (error) return NextResponse.json({ error: error.message }, { status: 400 })
      return NextResponse.json({ result: data })
    }
    default:
      return NextResponse.json({ error: 'Unknown tool' }, { status: 400 })
  }
}
