import { NextRequest, NextResponse } from 'next/server'
import { stripe } from '@/lib/stripe'
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

export async function POST(req: NextRequest) {
  if (!stripe) {
    return NextResponse.json({ error: 'Stripe not configured' }, { status: 503 })
  }

  const body = await req.formData().catch(() => null)
  let tierSlug: string | null = null
  let creatorSlug: string | null = null

  if (body) {
    tierSlug = body.get('tierSlug') as string
    creatorSlug = body.get('creatorSlug') as string
  } else {
    const json = await req.json().catch(() => ({}))
    tierSlug = json.tierSlug
    creatorSlug = json.creatorSlug
  }

  if (!tierSlug || !creatorSlug) {
    return NextResponse.json({ error: 'Missing tierSlug or creatorSlug' }, { status: 400 })
  }

  const cookieStore = await cookies()
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co',
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder-key',
    { cookies: { getAll() { return cookieStore.getAll() }, setAll(s) { s.forEach(({ name, value, options }) => cookieStore.set(name, value, options)) } } }
  )

  const { data: profile } = await supabase
    .from('profiles').select('id').eq('creator_slug', creatorSlug).single()

  if (!profile) return NextResponse.json({ error: 'Creator not found' }, { status: 404 })

  const { data: tier } = await supabase
    .from('membership_tiers').select('*').eq('user_id', profile.id).eq('slug', tierSlug).single()

  if (!tier) return NextResponse.json({ error: 'Tier not found' }, { status: 404 })

  const origin = req.headers.get('origin') || 'http://localhost:3000'

  let priceId = tier.stripe_price_id
  if (!priceId) {
    const price = await stripe.prices.create({
      unit_amount: Math.round(tier.price_monthly * 100),
      currency: 'usd',
      recurring: { interval: 'month' },
      product_data: { name: `${tier.name} — ${creatorSlug}` },
    })
    priceId = price.id
    await supabase.from('membership_tiers').update({ stripe_price_id: priceId }).eq('id', tier.id)
  }

  const session = await stripe.checkout.sessions.create({
    mode: 'subscription',
    payment_method_types: ['card'],
    line_items: [{ price: priceId, quantity: 1 }],
    success_url: `${origin}/m/${creatorSlug}?success=1`,
    cancel_url: `${origin}/m/${creatorSlug}`,
    metadata: { tier_id: tier.id, creator_id: profile.id, creator_slug: creatorSlug },
  })

  return NextResponse.redirect(session.url!, 303)
}
