import Link from 'next/link'

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <aside className="w-56 bg-white border-r border-gray-200 flex flex-col">
        <div className="p-6 border-b">
          <Link href="/" className="text-xl font-bold text-amber-600">henry</Link>
          <div className="text-xs text-gray-400 mt-1">Creator Dashboard</div>
        </div>
        <nav className="flex-1 p-4 space-y-1">
          {[
            { href: '/dashboard', label: '📊 Overview' },
            { href: '/dashboard/tiers', label: '🎯 Tiers' },
            { href: '/dashboard/members', label: '👥 Members' },
            { href: '/dashboard/posts', label: '📝 Posts' },
            { href: '/dashboard/settings', label: '⚙️ Settings' },
          ].map(item => (
            <Link key={item.href} href={item.href}
              className="block px-3 py-2 text-sm text-gray-700 hover:bg-amber-50 hover:text-amber-700 rounded-lg transition-colors">
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="p-4 border-t">
          <Link href="/api/auth/signout" className="block text-xs text-gray-400 hover:text-gray-600">Sign out</Link>
        </div>
      </aside>
      <main className="flex-1 overflow-auto">{children}</main>
    </div>
  )
}
