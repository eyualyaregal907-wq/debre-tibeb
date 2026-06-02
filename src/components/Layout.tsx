import { NavLink, Outlet } from 'react-router-dom'
import type { ReactNode } from 'react'
import {
  BookIcon,
  CalendarIcon,
  CheckCircleIcon,
  CrossIcon,
  HomeIcon,
  SettingsIcon,
} from './icons'
import { formatEthiopian, gregorianToEthiopian } from '@/lib/ethiopianCalendar'
import { formatLong } from '@/lib/date'

interface NavItem {
  to: string
  label: string
  icon: (props: { className?: string }) => ReactNode
}

const NAV: NavItem[] = [
  { to: '/', label: 'Dashboard', icon: HomeIcon },
  { to: '/tracking', label: 'Tracking', icon: CheckCircleIcon },
  { to: '/calendar', label: 'Calendar', icon: CalendarIcon },
  { to: '/journal', label: 'Journal', icon: BookIcon },
  { to: '/settings', label: 'Settings', icon: SettingsIcon },
]

export function Layout() {
  const now = new Date()
  const eth = gregorianToEthiopian(now)

  return (
    <div className="min-h-full md:flex">
      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col border-r border-cream-300 bg-qred-700 text-cream-100 md:flex">
        <div className="liturgical-band h-2 w-full" />
        <div className="flex items-center gap-3 px-5 py-6">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gold-400 text-qred-800 shadow">
            <CrossIcon className="h-6 w-6" />
          </div>
          <div>
            <p className="font-serif text-xl font-bold leading-tight">Qurban</p>
            <p className="text-xs text-gold-200">Holy Communion Tracker</p>
          </div>
        </div>
        <nav className="flex-1 space-y-1 px-3">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                  isActive
                    ? 'bg-gold-400 text-qred-800 shadow'
                    : 'text-cream-100/90 hover:bg-qred-600'
                }`
              }
            >
              <item.icon className="h-5 w-5" />
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="border-t border-qred-600 px-5 py-4 text-xs text-gold-200">
          <p className="font-serif text-sm text-cream-100">{formatEthiopian(eth)}</p>
          <p className="mt-1">{formatLong(now)}</p>
        </div>
      </aside>

      <div className="flex min-h-full flex-1 flex-col">
        {/* Mobile header */}
        <header className="sticky top-0 z-20 md:hidden">
          <div className="liturgical-band h-1.5 w-full" />
          <div className="flex items-center justify-between bg-qred-700 px-4 py-3 text-cream-100">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gold-400 text-qred-800">
                <CrossIcon className="h-5 w-5" />
              </div>
              <div>
                <p className="font-serif text-lg font-bold leading-none">Qurban</p>
                <p className="text-[11px] text-gold-200">{formatEthiopian(eth, false)}</p>
              </div>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-3xl flex-1 px-4 pb-28 pt-4 md:px-8 md:pb-10 md:pt-8">
          <Outlet />
        </main>
      </div>

      {/* Mobile bottom nav */}
      <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-cream-300 bg-white/95 backdrop-blur md:hidden">
        <div className="mx-auto flex max-w-3xl items-stretch justify-around">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) =>
                `flex flex-1 flex-col items-center gap-1 py-2.5 text-[11px] font-medium transition ${
                  isActive ? 'text-qred-700' : 'text-ink-soft'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span
                    className={`flex h-9 w-9 items-center justify-center rounded-full transition ${
                      isActive ? 'bg-qred-50 text-qred-700' : 'text-ink-soft'
                    }`}
                  >
                    <item.icon className="h-5 w-5" />
                  </span>
                  {item.label}
                </>
              )}
            </NavLink>
          ))}
        </div>
        <div className="h-[env(safe-area-inset-bottom)]" />
      </nav>
    </div>
  )
}
