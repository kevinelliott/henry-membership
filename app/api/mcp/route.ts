import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

const TOOLS = [
  {
    name: 'list_members',
    description: 'List all members for the authenticated creator',
    inputSchema: {
      type: 'object',
      properties: {
        status: { type: 'string', enum: ['active', 'cancelled', 'all'], description: 'Filter by status' },
      },
    },
  },
  {
    name: 'get_stats',
    description: 'Get MRR, active member count, and churn rate for the creator',
    inputSchema: { type: 'object', properties: {} },
  },
  {
    name: 'list_tiers',
    description: 'List all membership tiers for the creator',
    inputSchema: { type: 'object', properties: {} },
  },
  {
    name: 'create_post',
    description: 'Create a new post (optionally gated behind a tier)',
    inputSchema: {
      type: 'object',
      required: ['title', 'content'],
      properties: {
        title: { type: 'string', description: 'Post title' },
        content: { type: 'string', description: 'Post content' },
        required_tier_id: { type: 'string', description: 'Tier ID required to view (optional)' },
        publish: { type: 'boolean', description: 'Publish immediately (default true)' },
      },
    },
  },
]

async function getSupabase() {
  const cookieStore = await cookies()
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co',
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder-key',
    { cookies: { getAll() { return cookieStore.getAll() }, setAll(s) { s.forEach(({ name, value, options }) => cookieStore.set(name, value, options)) } } }
  )
}

export async function GET() {
  return NextResponse.json({
    schema: '2024-11-05',
    name: 'henry-membership',
    version: '1.0.0',
    tools: TOOLS,
  })
}

export async function POST(req: NextRequest) {
  const body = await req.json()
  const { tool, input = {} } = body

  const supabase = await getSupabase()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 })

  if (tool === 'list_members') {
    let query = supabase
      .from('memberships')
      .select('*, membership_tiers(name, price_monthly)')
      .eq('creator_id', user.id)

    if (input.status && input.status !== 'all') {
      query = query.eq('status', input.status)
    }

    const { data, error } = await query.order('started_at', { ascending: false })
    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    return NextResponse.json({ result: data })
  }

  if (tool === 'get_stats') {
    const [membersRes, cancelledRes, tiersRes] = await Promise.all([
      supabase.from('memberships').select('*, membership_tiers(price_monthly)').eq('creator_id', user.id).eq('status', 'active'),
      supabase.from('memberships').select('id').eq('creator_id', user.id).eq('status', 'cancelled'),
      supabase.from('membership_tiers').select('*').eq('user_id', user.id),
    ])

    const members = membersRes.data || []
    const cancelled = (cancelledRes.data || []).length
    const total = members.length + cancelled
    const mrr = members.reduce((s: number, m: any) => s + (m.membership_tiers?.price_monthly || 0), 0)
    const churn = total > 0 ? Math.round((cancelled / total) * 100) : 0

    return NextResponse.json({
      result: {
        mrr,
        active_members: members.length,
        churn_rate: churn,
        tier_count: (tiersRes.data || []).length,
      },
    })
  }

  if (tool === 'list_tiers') {
    const { data, error } = await supabase
      .from('membership_tiers')
      .select('*')
      .eq('user_id', user.id)
      .order('price_monthly')
    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    return NextResponse.json({ result: data })
  }

  if (tool === 'create_post') {
    const { title, content, required_tier_id, publish = true } = input
    if (!title || !content) return NextResponse.json({ error: 'title and content required' }, { status: 400 })

    const slug = title.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '') + '-' + Date.now()
    const { data, error } = await supabase.from('posts').insert({
      user_id: user.id,
      title,
      slug,
      content,
      required_tier_id: required_tier_id || null,
      is_published: publish,
      published_at: publish ? new Date().toISOString() : null,
    }).select().single()

    if (error) return NextResponse.json({ error: error.message }, { status: 500 })
    return NextResponse.json({ result: data })
  }

  return NextResponse.json({ error: `Unknown tool: ${tool}` }, { status: 400 })
}
