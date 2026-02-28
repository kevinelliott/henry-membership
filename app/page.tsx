import Link from 'next/link'

export default function Home() {
  return (
    <div className="min-h-screen bg-white">
      {/* Nav */}
      <nav className="flex items-center justify-between px-8 py-5">
        <span className="text-2xl font-bold text-amber-600">henry</span>
        <div className="flex gap-4">
          <Link href="/login" className="text-gray-600 hover:text-gray-900 px-4 py-2">Log in</Link>
          <Link href="/signup" className="bg-amber-500 hover:bg-amber-600 text-white px-4 py-2 rounded-lg font-medium">Get started</Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="bg-gradient-to-br from-amber-50 via-orange-50 to-amber-100 px-8 py-24 text-center">
        <div className="max-w-4xl mx-auto">
          <div className="inline-block bg-amber-100 text-amber-700 text-sm font-medium px-4 py-1 rounded-full mb-6">vs Memberful $25/mo · vs Patreon 8%</div>
          <h1 className="text-6xl font-bold text-gray-900 mb-6 leading-tight">
            Charge for what you create.<br />
            <span className="text-amber-500">Keep 95%.</span>
          </h1>
          <p className="text-xl text-gray-600 mb-10 max-w-2xl mx-auto">
            The simplest way to offer paid memberships, gate your content, and build a sustainable creator business. Just 5% platform fee — nothing hidden.
          </p>
          <Link href="/signup" className="bg-amber-500 hover:bg-amber-600 text-white px-8 py-4 rounded-xl font-semibold text-lg inline-block">
            Start for free →
          </Link>
        </div>
      </section>

      {/* Social proof */}
      <section className="py-12 bg-white border-b">
        <div className="max-w-5xl mx-auto px-8 text-center">
          <p className="text-gray-500 text-sm mb-6">TRUSTED BY CREATORS EARNING REAL MONEY</p>
          <div className="flex justify-center gap-16 text-gray-700">
            <div><div className="text-3xl font-bold text-amber-500">$2.4M+</div><div className="text-sm text-gray-500">paid to creators</div></div>
            <div><div className="text-3xl font-bold text-amber-500">12K+</div><div className="text-sm text-gray-500">active members</div></div>
            <div><div className="text-3xl font-bold text-amber-500">95%</div><div className="text-sm text-gray-500">you keep</div></div>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="py-24 px-8 bg-gray-50">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-4xl font-bold text-center text-gray-900 mb-4">Simple pricing</h2>
          <p className="text-center text-gray-500 mb-16">No surprises. No hidden fees.</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Free */}
            <div className="bg-white rounded-2xl border border-gray-200 p-8">
              <div className="text-lg font-semibold text-gray-700 mb-1">Free</div>
              <div className="text-4xl font-bold text-gray-900 mb-1">$0</div>
              <div className="text-gray-500 text-sm mb-6">forever</div>
              <ul className="space-y-3 mb-8 text-sm text-gray-600">
                <li className="flex gap-2"><span className="text-amber-500">✓</span> 1 membership tier</li>
                <li className="flex gap-2"><span className="text-amber-500">✓</span> Unlimited posts</li>
                <li className="flex gap-2"><span className="text-amber-500">✓</span> Creator page</li>
                <li className="flex gap-2"><span className="text-amber-500">✓</span> 5% platform fee</li>
              </ul>
              <Link href="/signup" className="block w-full text-center border border-amber-500 text-amber-600 py-2 rounded-lg hover:bg-amber-50">Get started</Link>
            </div>
            {/* Pro */}
            <div className="bg-amber-500 rounded-2xl p-8 text-white shadow-xl scale-105">
              <div className="text-lg font-semibold mb-1 opacity-90">Pro</div>
              <div className="text-4xl font-bold mb-1">$9</div>
              <div className="text-sm opacity-75 mb-6">per month</div>
              <ul className="space-y-3 mb-8 text-sm opacity-90">
                <li className="flex gap-2"><span>✓</span> 5 membership tiers</li>
                <li className="flex gap-2"><span>✓</span> Unlimited posts</li>
                <li className="flex gap-2"><span>✓</span> Analytics dashboard</li>
                <li className="flex gap-2"><span>✓</span> 5% platform fee</li>
                <li className="flex gap-2"><span>✓</span> Priority support</li>
              </ul>
              <Link href="/signup" className="block w-full text-center bg-white text-amber-600 py-2 rounded-lg font-semibold hover:bg-amber-50">Start free trial</Link>
            </div>
            {/* Growth */}
            <div className="bg-white rounded-2xl border border-gray-200 p-8">
              <div className="text-lg font-semibold text-gray-700 mb-1">Growth</div>
              <div className="text-4xl font-bold text-gray-900 mb-1">$29</div>
              <div className="text-gray-500 text-sm mb-6">per month</div>
              <ul className="space-y-3 mb-8 text-sm text-gray-600">
                <li className="flex gap-2"><span className="text-amber-500">✓</span> Unlimited tiers</li>
                <li className="flex gap-2"><span className="text-amber-500">✓</span> Unlimited posts</li>
                <li className="flex gap-2"><span className="text-amber-500">✓</span> Advanced analytics</li>
                <li className="flex gap-2"><span className="text-amber-500">✓</span> 5% platform fee</li>
                <li className="flex gap-2"><span className="text-amber-500">✓</span> API access</li>
                <li className="flex gap-2"><span className="text-amber-500">✓</span> White-label pages</li>
              </ul>
              <Link href="/signup" className="block w-full text-center border border-amber-500 text-amber-600 py-2 rounded-lg hover:bg-amber-50">Get started</Link>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-24 px-8">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-4xl font-bold text-center text-gray-900 mb-16">Everything you need to monetize</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { icon: '🎯', title: 'Membership Tiers', desc: 'Create multiple pricing tiers with different perks and access levels.' },
              { icon: '🔒', title: 'Gated Content', desc: 'Lock posts behind membership tiers. Free previews keep visitors converting.' },
              { icon: '💳', title: 'Stripe Payments', desc: 'Battle-tested payment processing. Members subscribe, you get paid.' },
              { icon: '📊', title: 'Real-time Analytics', desc: 'Watch your MRR grow. Track members, churn, and revenue in one place.' },
              { icon: '🌐', title: 'Creator Pages', desc: 'Your own branded membership page at henry.so/m/yourname.' },
              { icon: '🤖', title: 'MCP API', desc: 'Integrate with AI agents via Model Context Protocol. Automate everything.' },
            ].map((f) => (
              <div key={f.title} className="p-6 rounded-xl border border-gray-100 hover:border-amber-200 transition-colors">
                <div className="text-3xl mb-3">{f.icon}</div>
                <div className="font-semibold text-gray-900 mb-2">{f.title}</div>
                <div className="text-sm text-gray-500">{f.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-gradient-to-r from-amber-500 to-orange-500 py-20 px-8 text-center text-white">
        <h2 className="text-4xl font-bold mb-4">Ready to monetize your audience?</h2>
        <p className="text-lg opacity-90 mb-8">Join thousands of creators keeping 95% of what they earn.</p>
        <Link href="/signup" className="bg-white text-amber-600 font-semibold px-8 py-4 rounded-xl text-lg inline-block hover:bg-amber-50">
          Start for free — no credit card needed
        </Link>
      </section>

      <footer className="py-8 px-8 text-center text-gray-400 text-sm">
        © 2026 Henry · <Link href="/login" className="hover:text-gray-600">Login</Link>
      </footer>
    </div>
  )
}
