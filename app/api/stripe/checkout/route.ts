import { NextRequest, NextResponse } from 'next/server'
import { stripe } from '@/lib/stripe'

export async function POST(request: NextRequest) {
  if (!stripe) {
    return NextResponse.json({ error: 'Stripe not configured' }, { status: 503 })
  }

  try {
    const body = await request.json()
    const { tier_id, creator_id, member_email } = body

    // In production, fetch the stripe_price_id from DB
    // For now, create a simple checkout session
    const session = await stripe.checkout.sessions.create({
      mode: 'subscription',
      customer_email: member_email,
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: 'Membership',
              metadata: { tier_id, creator_id },
            },
            unit_amount: 999, // placeholder, should fetch from DB
            recurring: { interval: 'month' },
          },
          quantity: 1,
        },
      ],
      metadata: { tier_id, creator_id, member_email },
      success_url: `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/`,
    })

    return NextResponse.json({ url: session.url })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
