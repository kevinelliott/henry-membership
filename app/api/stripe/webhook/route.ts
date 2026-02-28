import { NextRequest, NextResponse } from 'next/server'
import { stripe } from '@/lib/stripe'
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

export async function POST(req: NextRequest) {
  if (!stripe) return NextResponse.json({ error: 'Stripe not configured' }, { status: 503 })

  const body = await req.text()
  const sig = req.headers.get('stripe-signature')
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET

  let event: any
  try {
    if (webhookSecret && sig) {
      event = stripe.webhooks.constructEvent(body, sig, webhookSecret)
    } else {
      event = JSON.parse(body)
    }
  } catch (err: any) {
    return NextResponse.json({ error: `Webhook error: ${err.message}` }, { status: 400 })
  }

  const cookieStore = await cookies()
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co',
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder-key',
    { cookies: { getAll() { return cookieStore.getAll() }, setAll(s) { s.forEach(({ name, value, options }) => cookieStore.set(name, value, options)) } } }
  )

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object
    const { tier_id, creator_id } = session.metadata || {}
    const customerEmail = session.customer_details?.email

    if (tier_id && creator_id && customerEmail) {
      await supabase.from('memberships').insert({
        creator_id,
        member_email: customerEmail,
        tier_id,
        stripe_subscription_id: session.subscription,
        status: 'active',
        started_at: new Date().toISOString(),
      })
      await supabase.rpc('increment_member_count', { tier_id_arg: tier_id }).catch(() => {})
    }
  }

  if (event.type === 'customer.subscription.deleted' || event.type === 'customer.subscription.canceled') {
    const sub = event.data.object
    await supabase.from('memberships')
      .update({ status: 'cancelled', cancelled_at: new Date().toISOString() })
      .eq('stripe_subscription_id', sub.id)
  }

  if (event.type === 'customer.subscription.updated') {
    const sub = event.data.object
    const status = sub.status === 'active' ? 'active' : 'cancelled'
    await supabase.from('memberships')
      .update({ status })
      .eq('stripe_subscription_id', sub.id)
  }

  return NextResponse.json({ received: true })
}
